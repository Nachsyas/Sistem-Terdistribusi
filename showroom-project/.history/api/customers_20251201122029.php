<?php
// FILE: api/customers.php

// 1. HEADERS & CORS (Wajib ada biar Frontend bisa akses)
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Handle Preflight Request
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Matikan error HTML
ini_set('display_errors', 0);
error_reporting(E_ALL);

// Koneksi Database
include_once 'config/database.php';
$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

// --- GET DATA (AMBIL SEMUA PELANGGAN) ---
if ($method == 'GET') {
    try {
        $query = "SELECT * FROM customers ORDER BY id DESC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($data ?: []);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
    }
}

// --- POST DATA (TAMBAH PELANGGAN) ---
elseif ($method == 'POST') {
    // Ambil data JSON dari Frontend
    $input = file_get_contents("php://input");
    $data = json_decode($input);

    // Validasi
    if(empty($data->name)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Nama Pelanggan wajib diisi!"]);
        exit;
    }

    try {
        $query = "INSERT INTO customers (name, email, phone) VALUES (:name, :email, :phone)";
        $stmt = $db->prepare($query);
        
        // Bind parameter
        $stmt->execute([
            ':name'  => $data->name,
            ':email' => !empty($data->email) ? $data->email : null,
            ':phone' => !empty($data->phone) ? $data->phone : null
        ]);

        echo json_encode(["success" => true, "message" => "Pelanggan Berhasil Disimpan!"]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Gagal: " . $e->getMessage()]);
    }
}

// --- DELETE DATA (HAPUS PELANGGAN) ---
elseif ($method == 'DELETE') {
    $id = isset($_GET['id']) ? $_GET['id'] : null;

    if($id) {
        try {
            // Cek apakah pelanggan ini sudah pernah beli mobil? (Opsional, biar aman)
            // Kalau sudah pernah beli, jangan dihapus biar riwayat penjualan aman.
            $check = $db->prepare("SELECT id FROM sales WHERE customer_id = ?");
            $check->execute([$id]);
            if($check->rowCount() > 0) {
                echo json_encode(["success" => false, "message" => "Gagal: Pelanggan ini punya riwayat transaksi!"]);
                exit;
            }

            $stmt = $db->prepare("DELETE FROM customers WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["success" => true, "message" => "Pelanggan Dihapus"]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
        }
    }
}
?>