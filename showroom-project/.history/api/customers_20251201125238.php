<?php
// FILE: api/customers.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS"); // Tambah PUT
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

ini_set('display_errors', 0);
error_reporting(E_ALL);

include_once 'config/database.php';
$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

// --- GET ---
if ($method == 'GET') {
    try {
        $query = "SELECT * FROM customers ORDER BY id DESC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC) ?: []);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
    }
}

// --- POST ---
elseif ($method == 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    if(empty($data->name)) {
        http_response_code(400); echo json_encode(["success" => false, "message" => "Nama wajib diisi!"]); exit;
    }
    try {
        $query = "INSERT INTO customers (name, email, phone) VALUES (:name, :email, :phone)";
        $stmt = $db->prepare($query);
        $stmt->execute([':name'=>$data->name, ':email'=>$data->email??null, ':phone'=>$data->phone??null]);
        echo json_encode(["success" => true, "message" => "Pelanggan Disimpan!"]);
    } catch (Exception $e) {
        echo json_encode(["success" => false, "message" => "Gagal: " . $e->getMessage()]);
    }
}

// --- PUT (EDIT - BARU) ---
elseif ($method == 'PUT') {
    $data = json_decode(file_get_contents("php://input"));
    
    if(empty($data->id)) {
        http_response_code(400); echo json_encode(["success" => false, "message" => "ID wajib ada!"]); exit;
    }

    try {
        $query = "UPDATE customers SET name=:name, email=:email, phone=:phone WHERE id=:id";
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':id'    => $data->id,
            ':name'  => $data->name,
            ':email' => $data->email ?? null,
            ':phone' => $data->phone ?? null
        ]);
        echo json_encode(["success" => true, "message" => "Pelanggan Diupdate!"]);
    } catch (Exception $e) {
        echo json_encode(["success" => false, "message" => "Gagal Update: " . $e->getMessage()]);
    }
}

// --- DELETE ---
elseif ($method == 'DELETE') {
    $id = $_GET['id'] ?? null;
    if($id) {
        try {
            $check = $db->prepare("SELECT id FROM sales WHERE customer_id = ?");
            $check->execute([$id]);
            if($check->rowCount() > 0) {
                echo json_encode(["success" => false, "message" => "Gagal: Pelanggan punya riwayat transaksi!"]); exit;
            }
            $stmt = $db->prepare("DELETE FROM customers WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["success" => true, "message" => "Pelanggan Dihapus"]);
        } catch (Exception $e) { echo json_encode(["success" => false, "message" => "Error"]); }
    }
}
?>