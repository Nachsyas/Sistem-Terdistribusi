<?php
// FILE: api/sales.php

// --- BAGIAN 1: HEADERS & CORS (WAJIB PALING ATAS) ---
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, PUT, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Handle Preflight Request (Browser Cek Izin)
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Matikan tampilan error HTML agar tidak merusak JSON response
ini_set('display_errors', 0);
error_reporting(E_ALL);

// --- BAGIAN 2: KONEKSI DATABASE ---
include_once 'config/database.php';

$database = new Database();
$db = $database->getConnection();

// Cek jika database gagal konek
if (!$db) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Koneksi Database Gagal. Cek config."]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

// --- BAGIAN 3: LOGIKA ---

// 1. GET DATA (AMBIL RIWAYAT)
if ($method == 'GET') {
    try {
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
        
        // Menggunakan operator ternary standar agar aman di semua versi PHP
        echo json_encode($data ? $data : []); 
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
    }
}

// 2. POST DATA (SIMPAN BARU)
elseif ($method == 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input);

    // Validasi input
    if(empty($data->car_id) || empty($data->customer_id) || empty($data->employee_id)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Data Mobil, Customer, dan Sales wajib diisi!"]);
        exit();
    }

    try {
        $db->beginTransaction();
        
        $ins_id = !empty($data->insurance_id) ? $data->insurance_id : NULL;
        $pay_method = !empty($data->payment_method) ? $data->payment_method : 'Cash';

        // Insert Sales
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
        
        // Update Mobil Jadi Terjual (is_sold = 1)
        $upd = $db->prepare("UPDATE cars SET is_sold = 1 WHERE id = :id");
        $upd->execute([':id' => $data->car_id]);
        
        $db->commit();
        echo json_encode(["success" => true, "message" => "Transaksi Berhasil!"]);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Gagal Simpan: " . $e->getMessage()]);
    }
}

// 3. DELETE DATA (HAPUS)
elseif ($method == 'DELETE') {
    $data = json_decode(file_get_contents("php://input"));
    
    // --- PERBAIKAN UTAMA DI SINI ---
    // Mengganti '??' dengan logika isset biasa agar kompatibel
    $id_from_body = isset($data->id) ? $data->id : null;
    $id = isset($_GET['id']) ? $_GET['id'] : $id_from_body;

    if($id) {
        try {
            // Cari car_id dulu sebelum dihapus
            $check = $db->prepare("SELECT car_id FROM sales WHERE id = ?");
            $check->execute([$id]);
            $row = $check->fetch(PDO::FETCH_ASSOC);
            
            if ($row) {
                $db->beginTransaction();
                
                // Hapus data sales
                $del = $db->prepare("DELETE FROM sales WHERE id = ?");
                $del->execute([$id]);
                
                // Kembalikan status mobil jadi available (is_sold = 0)
                $res = $db->prepare("UPDATE cars SET is_sold = 0 WHERE id = ?");
                $res->execute([$row['car_id']]);
                
                $db->commit();
                echo json_encode(["success" => true, "message" => "Transaksi Dibatalkan"]);
            } else {
                http_response_code(404);
                echo json_encode(["success" => false, "message" => "Data tidak ditemukan"]);
            }
        } catch (Exception $e) {
            $db->rollBack();
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "ID tidak ditemukan"]);
    }

    elseif ($method == 'PUT') {
    $input = file_get_contents("php://input");
    $data = json_decode($input);

    // Pastikan ID ada
    if(empty($data->id)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "ID Transaksi wajib ada!"]);
        exit();
    }

    try {
        $db->beginTransaction();

        // Kita update data transaksi (Misal: tanggal, metode bayar, total harga)
        // Catatan: Mengganti Mobil/Customer agak kompleks karena stok, jadi kita fokus update info dasar dulu
        $query = "UPDATE sales SET 
                    sale_date = :date, 
                    payment_method = :pay, 
                    total_price = :total
                  WHERE id = :id";
        
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':date'  => $data->sale_date,
            ':pay'   => $data->payment_method,
            ':total' => $data->total_price,
            ':id'    => $data->id
        ]);

        $db->commit();
        echo json_encode(["success" => true, "message" => "Data Berhasil Diupdate!"]);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Gagal Update: " . $e->getMessage()]);
    }
}
?>
}
?>