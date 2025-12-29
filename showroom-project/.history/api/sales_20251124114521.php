<?php
// FILE: api/sales.php

// 1. Tangkap semua output error agar tidak merusak JSON
ob_start(); 
ini_set('display_errors', 0); // Matikan display error ke browser (kita handle sendiri)
error_reporting(E_ALL);

// 2. Header CORS (Wajib)
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Handle Preflight
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { 
    ob_end_clean();
    http_response_code(200); 
    exit(); 
}

// 3. Koneksi Database
include_once 'config/database.php';

try {
    $database = new Database();
    $db = $database->getConnection();
} catch (Exception $e) {
    ob_end_clean();
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "DB Connection Failed"]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

// --- GET DATA ---
if ($method == 'GET') {
    try {
        // Query JOIN Lengkap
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
        
        // Bersihkan buffer sebelum kirim JSON
        ob_end_clean();
        echo json_encode($data ?: []); 
        
    } catch (Exception $e) {
        ob_end_clean();
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Query Error: " . $e->getMessage()]);
    }
}

// --- POST DATA (CREATE) ---
elseif ($method == 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input);

    // Validasi
    if(empty($data->car_id) || empty($data->customer_id) || empty($data->employee_id)) {
        ob_end_clean();
        echo json_encode(["success" => false, "message" => "Data Pelanggan/Mobil/Sales wajib diisi"]); 
        exit();
    }

    try {
        $db->beginTransaction();
        
        // PENTING: Handle Insurance ID. Jika kosong, set NULL (Bukan 0)
        // Database Foreign Key biasanya menolak 0.
        $ins_id = !empty($data->insurance_id) ? $data->insurance_id : NULL;

        $query = "INSERT INTO sales (car_id, customer_id, employee_id, insurance_id, sale_date, payment_method, total_price) 
                  VALUES (:car_id, :cust_id, :emp_id, :ins_id, :date, :pay, :total)";
        
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':car_id' => $data->car_id,
            ':cust_id' => $data->customer_id,
            ':emp_id' => $data->employee_id,
            ':ins_id' => $ins_id, 
            ':date' => $data->sale_date,
            ':pay' => $data->payment_method ?? 'Cash',
            ':total' => $data->total_price
        ]);
        
        // Update Stok Mobil
        $upd = $db->prepare("UPDATE cars SET is_sold = 1 WHERE id = :id");
        $upd->execute([':id' => $data->car_id]);
        
        $db->commit();
        ob_end_clean();
        echo json_encode(["success" => true, "message" => "Transaksi Berhasil!"]);
        
    } catch (Exception $e) {
        $db->rollBack();
        ob_end_clean(); // Hapus pesan error PHP kotor
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Gagal Simpan: " . $e->getMessage()]);
    }
}

// --- DELETE DATA ---
elseif ($method == 'DELETE') {
    $id = isset($_GET['id']) ? $_GET['id'] : null;
    if(!$id) {
        $input = json_decode(file_get_contents("php://input"));
        $id = isset($input->id) ? $input->id : null;
    }

    if($id) {
        try {
            $check = $db->prepare("SELECT car_id FROM sales WHERE id = ?");
            $check->execute([$id]);
            $row = $check->fetch(PDO::FETCH_ASSOC);
            
            if ($row) {
                $db->beginTransaction();
                
                $del = $db->prepare("DELETE FROM sales WHERE id = ?");
                $del->execute([$id]);
                
                $res = $db->prepare("UPDATE cars SET is_sold = 0 WHERE id = ?");
                $res->execute([$row['car_id']]);
                
                $db->commit();
                ob_end_clean();
                echo json_encode(["success" => true, "message" => "Transaksi Dibatalkan"]);
            } else {
                ob_end_clean();
                echo json_encode(["success" => false, "message" => "Data tidak ditemukan"]);
            }
        } catch (Exception $e) {
            $db->rollBack();
            ob_end_clean();
            echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
        }
    } else {
        ob_end_clean();
        echo json_encode(["success" => false, "message" => "ID Kosong"]);
    }
}
?>