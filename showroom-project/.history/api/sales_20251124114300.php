<?php
// FILE: api/sales.php

// 1. Aktifkan Error Reporting (Biar ketahuan kalau ada error)
ini_set('display_errors', 1);
error_reporting(E_ALL);

// 2. Header CORS (Wajib paling atas)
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
    echo json_encode(["success" => false, "message" => "Database Error: " . $e->getMessage()]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

// --- GET DATA (READ) ---
if ($method == 'GET') {
    try {
        // Mengambil data dengan JOIN ke tabel customers, employees, cars, insurances
        // Menggunakan IFNULL agar tidak error jika data terhapus
        $query = "SELECT 
                    sales.id, 
                    sales.sale_date, 
                    sales.payment_method,
                    sales.total_price,
                    cars.model, 
                    customers.name as customer_name,
                    employees.name as employee_name,
                    insurances.name as insurance_name
                  FROM sales 
                  LEFT JOIN cars ON sales.car_id = cars.id 
                  LEFT JOIN customers ON sales.customer_id = customers.id
                  LEFT JOIN employees ON sales.employee_id = employees.id
                  LEFT JOIN insurances ON sales.insurance_id = insurances.id
                  ORDER BY sales.sale_date DESC";
        
        $stmt = $db->prepare($query);
        $stmt->execute();
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode($data ?: []); 
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Query Error: " . $e->getMessage()]);
    }
}

// --- POST DATA (CREATE/TRANSAKSI) ---
elseif ($method == 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input);

    // Validasi Data Wajib
    if(empty($data->car_id) || empty($data->customer_id) || empty($data->employee_id)) {
        echo json_encode(["success" => false, "message" => "Data Pelanggan, Mobil, dan Salesman wajib diisi"]); 
        exit();
    }

    try {
        $db->beginTransaction();
        
        // Query Insert sesuai kolom Database kamu (sales)
        // insurance_id boleh 0 atau null jika tidak dipilih
        $query = "INSERT INTO sales (car_id, customer_id, employee_id, insurance_id, sale_date, payment_method, total_price) 
                  VALUES (:car_id, :cust_id, :emp_id, :ins_id, :date, :pay, :total)";
        
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':car_id' => $data->car_id,
            ':cust_id' => $data->customer_id,
            ':emp_id' => $data->employee_id,
            ':ins_id' => !empty($data->insurance_id) ? $data->insurance_id : 0,
            ':date' => $data->sale_date,
            ':pay' => $data->payment_method ?? 'Cash',
            ':total' => $data->total_price
        ]);
        
        // Update Status Mobil jadi Terjual (is_sold = 1)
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
    $id = isset($_GET['id']) ? $_GET['id'] : null;
    if(!$id) {
        $input = json_decode(file_get_contents("php://input"));
        $id = isset($input->id) ? $input->id : null;
    }

    if($id) {
        try {
            // Cek dulu ID mobilnya sebelum dihapus
            $check = $db->prepare("SELECT car_id FROM sales WHERE id = ?");
            $check->execute([$id]);
            $row = $check->fetch(PDO::FETCH_ASSOC);
            
            if ($row) {
                $db->beginTransaction();
                
                // Hapus Data Sales
                $del = $db->prepare("DELETE FROM sales WHERE id = ?");
                $del->execute([$id]);
                
                // Kembalikan Status Mobil jadi Tersedia (is_sold = 0)
                $res = $db->prepare("UPDATE cars SET is_sold = 0 WHERE id = ?");
                $res->execute([$row['car_id']]);
                
                $db->commit();
                echo json_encode(["success" => true, "message" => "Transaksi Dibatalkan, Stok Kembali."]);
            } else {
                echo json_encode(["success" => false, "message" => "Data tidak ditemukan"]);
            }
        } catch (Exception $e) {
            $db->rollBack();
            echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "ID tidak ditemukan"]);
    }
}
?>