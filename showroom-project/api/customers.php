<?php
// FILE: api/customers.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';
$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

// --- GET (Ambil Data) ---
if ($method == 'GET') {
    $stmt = $db->prepare("SELECT * FROM customers ORDER BY id DESC");
    $stmt->execute();
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

// --- POST (Tambah Baru) ---
elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    $stmt = $db->prepare("INSERT INTO customers (name, email, phone) VALUES (:name, :email, :phone)");
    
    // Validasi sederhana
    $email = isset($d->email) ? $d->email : '';
    $phone = isset($d->phone) ? $d->phone : '';

    if($stmt->execute([':name' => $d->name, ':email' => $email, ':phone' => $phone])) {
        echo json_encode(['success'=>true, 'message'=>'Pelanggan berhasil disimpan']);
    } else {
        echo json_encode(['success'=>false, 'message'=>'Gagal menyimpan']);
    }
}

// --- PUT (Edit Data - INI YANG PENTING UNTUK EDIT) ---
elseif ($method == 'PUT') {
    $d = json_decode(file_get_contents("php://input"));
    
    // Cek ID
    if(empty($d->id)) {
        http_response_code(400);
        echo json_encode(['success'=>false, 'message'=>'ID tidak ditemukan']);
        exit;
    }

    $stmt = $db->prepare("UPDATE customers SET name=:name, email=:email, phone=:phone WHERE id=:id");
    
    $params = [
        ':id'    => $d->id,
        ':name'  => $d->name,
        ':email' => isset($d->email) ? $d->email : '',
        ':phone' => isset($d->phone) ? $d->phone : ''
    ];

    if($stmt->execute($params)) {
        echo json_encode(['success'=>true, 'message'=>'Pelanggan berhasil diupdate']);
    } else {
        echo json_encode(['success'=>false, 'message'=>'Gagal update']);
    }
}

// --- DELETE (Hapus Data) ---
elseif ($method == 'DELETE') {
    $id = $_GET['id'];
    // Cek apakah pelanggan punya transaksi?
    $cek = $db->prepare("SELECT id FROM sales WHERE customer_id = ?");
    $cek->execute([$id]);
    
    if($cek->rowCount() > 0) {
        echo json_encode(['success'=>false, 'message'=>'Gagal: Pelanggan ini memiliki riwayat transaksi']);
        exit;
    }

    $stmt = $db->prepare("DELETE FROM customers WHERE id = ?");
    if($stmt->execute([$id])) {
        echo json_encode(['success'=>true, 'message'=>'Pelanggan dihapus']);
    }
}
?>