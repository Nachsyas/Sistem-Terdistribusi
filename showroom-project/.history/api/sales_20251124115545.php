<?php
// FILE: api/sales.php

// 1. Bersihkan Output Error (Agar tidak merusak JSON/CORS)
ini_set('display_errors', 0);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';

try {
    $database = new Database();
    $db = $database->getConnection();
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "DB Error"]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

// --- GET DATA (TAMPILKAN RIWAYAT) ---
if ($method == 'GET') {
    try {
        // JOIN tabel agar yang muncul Nama (bukan angka ID)
        $query = "SELECT 
                    sales.id, 
                    sales.sale_date, 
                    sales.payment_method, 
                    sales.total_price,
                    cars.model, 
                    customers.name as customer_name, 
                    employees.name as employee_name
                  FROM sales 
                  LEFT JOIN cars ON sales.car_id = cars.id 
                  LEFT JOIN customers ON sales.customer_id = customers.id
                  LEFT JOIN employees ON sales.employee_id = employees.id
                  ORDER BY sales.sale_date DESC";
        
        $stmt = $db->prepare($query);
        $stmt->execute();
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($data ?: []); 
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
    }
}

// --- POST DATA (SIMPAN TRANSAKSI BARU) ---
elseif ($method == 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input);

    // Validasi ID Wajib
    if(empty($data->car_id) || empty($data->customer_id) || empty($data->employee_id)) {
        echo json_encode(["success" => false, "message" => "Pelanggan, Mobil, dan Salesman wajib dipilih!"]); 
        exit;
    }

    try {
        $db->beginTransaction();
        
        // Siapkan Data (Handle Optional)
        // Jika insurance_id kosong, isi NULL
        $ins_id = !empty($data->insurance_id) ? $data->insurance_id : NULL;
        $pay_method = !empty($data->payment_method) ? $data->payment_method : 'Cash';

        // Query Insert (Sesuai Struktur DB Kamu)
        $query = "INSERT INTO sales (car_id, customer_id, employee_id, insurance_id, sale_date, payment_method, total_price) 
                  VALUES (:car, :cust, :emp, :ins, :date, :pay, :total)";
        
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':car' => $data->car_id,
            ':cust' => $data->customer_id,
            ':emp' => $data->employee_id,
            ':ins' => $ins_id,
            ':date' => $data->sale_date,
            ':pay' => $pay_method,
            ':total' => $data->total_price
        ]);
        
        // Update Status Mobil jadi TERJUAL (is_sold = 1)
        $upd = $db->prepare("UPDATE cars SET is_sold = 1 WHERE id = :id");
        $upd->execute([':id' => $data->car_id]);
        
        $db->commit();
        echo json_encode(["success" => true, "message" => "Transaksi Berhasil Disimpan!"]);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Gagal Simpan: " . $e->getMessage()]);
    }
}

// --- DELETE DATA (BATAL TRANSAKSI) ---
elseif ($method == 'DELETE') {
    $data = json_decode(file_get_contents("php://input"));
    $id = isset($_GET['id']) ? $_GET['id'] : ($data->id ?? null);

    if($id) {
        try {
            // Cek ID Mobil dulu sebelum dihapus
            $check = $db->prepare("SELECT car_id FROM sales WHERE id = ?");
            $check->execute([$id]);
            $row = $check->fetch(PDO::FETCH_ASSOC);
            
            if ($row) {
                $db->beginTransaction();
                
                // Hapus Sales
                $del = $db->prepare("DELETE FROM sales WHERE id = ?");
                $del->execute([$id]);
                
                // Kembalikan Status Mobil (is_sold = 0)
                $res = $db->prepare("UPDATE cars SET is_sold = 0 WHERE id = ?");
                $res->execute([$row['car_id']]);
                
                $db->commit();
                echo json_encode(["success" => true, "message" => "Transaksi Dihapus, Stok Kembali."]);
            } else {
                echo json_encode(["success" => false, "message" => "Data tidak ditemukan"]);
            }
        } catch (Exception $e) {
            $db->rollBack();
            echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
        }
    }
}
?>