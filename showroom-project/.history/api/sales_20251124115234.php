<?php
// FILE: api/sales.php

// Matikan output error HTML agar tidak merusak JSON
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
    echo json_encode(["success" => false, "message" => "DB Connection Error"]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

// --- GET DATA (TAMPILKAN DATA) ---
if ($method == 'GET') {
    try {
        // Kita JOIN supaya yang muncul Nama (bukan angka ID)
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
        echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
    }
}

// --- POST DATA (INPUT TRANSAKSI BARU) ---
elseif ($method == 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input);

    // 1. Validasi Input
    if(empty($data->car_id) || empty($data->customer_id) || empty($data->employee_id)) {
        echo json_encode(["success" => false, "message" => "Data Pelanggan, Mobil, dan Salesman wajib diisi!"]); 
        exit;
    }

    try {
        $db->beginTransaction();
        
        // 2. Siapkan Data sesuai Kolom Database Kamu
        $ins_id = !empty($data->insurance_id) ? $data->insurance_id : NULL; // Boleh NULL
        $pay_method = !empty($data->payment_method) ? $data->payment_method : 'Cash';

        // 3. Query Insert (Sesuai Screenshot Tabel Kamu)
        $query = "INSERT INTO sales (car_id, customer_id, employee_id, insurance_id, sale_date, payment_method, total_price) 
                  VALUES (:car_id, :cust_id, :emp_id, :ins_id, :date, :pay, :total)";
        
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':car_id' => $data->car_id,
            ':cust_id' => $data->customer_id,
            ':emp_id' => $data->employee_id,
            ':ins_id' => $ins_id,
            ':date' => $data->sale_date,
            ':pay' => $pay_method,
            ':total' => $data->total_price
        ]);
        
        // 4. Update Status Mobil jadi TERJUAL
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

// --- DELETE DATA (HAPUS TRANSAKSI) ---
elseif ($method == 'DELETE') {
    $input = json_decode(file_get_contents("php://input"));
    $id = isset($_GET['id']) ? $_GET['id'] : ($input->id ?? null);

    if($id) {
        try {
            // Cek dulu ID mobilnya biar bisa dibalikin stoknya
            $check = $db->prepare("SELECT car_id FROM sales WHERE id = ?");
            $check->execute([$id]);
            $row = $check->fetch(PDO::FETCH_ASSOC);
            
            if ($row) {
                $db->beginTransaction();
                
                // Hapus data sales
                $del = $db->prepare("DELETE FROM sales WHERE id = ?");
                $del->execute([$id]);
                
                // Kembalikan stok mobil (is_sold = 0)
                $res = $db->prepare("UPDATE cars SET is_sold = 0 WHERE id = ?");
                $res->execute([$row['car_id']]);
                
                $db->commit();
                echo json_encode(["success" => true, "message" => "Transaksi Dihapus, Stok Mobil Kembali."]);
            } else {
                echo json_encode(["success" => false, "message" => "Data transaksi tidak ditemukan"]);
            }
        } catch (Exception $e) {
            $db->rollBack();
            echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "ID tidak valid"]);
    }
}
?>