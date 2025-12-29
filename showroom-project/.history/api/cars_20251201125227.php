<?php
// FILE: api/cars.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS"); // Tambahkan PUT
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

// --- GET (Ambil Data) ---
if ($method == 'GET') {
    try {
        $query = "SELECT * FROM cars ORDER BY is_sold ASC, id DESC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    } catch(Exception $e) {
        echo json_encode([]);
    }
} 

// --- POST (Tambah Data) ---
elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    
    // Sesuaikan query dengan kolom yang ada di database kamu
    // Asumsi kolom: model, type, price, image_url (sesuai form HTML)
    $query = "INSERT INTO cars (model, type, price, image_url) VALUES (:model, :type, :price, :img)";
    $stmt = $db->prepare($query);
    
    $params = [
        ':model' => $d->model,
        ':type'  => isset($d->type) ? $d->type : '',
        ':price' => $d->price,
        ':img'   => isset($d->image) ? $d->image : '' // Di HTML namanya 'image', di DB 'image_url'
    ];

    if($stmt->execute($params)) echo json_encode(['success'=>true, 'message'=>'Mobil ditambahkan']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal menambah mobil']);
}

// --- PUT (Edit Data - BARU) ---
elseif ($method == 'PUT') {
    $d = json_decode(file_get_contents("php://input"));

    if(empty($d->id)) {
        http_response_code(400);
        echo json_encode(['success'=>false, 'message'=>'ID Mobil tidak ditemukan']);
        exit;
    }

    $query = "UPDATE cars SET model=:model, type=:type, price=:price, image_url=:img WHERE id=:id";
    $stmt = $db->prepare($query);

    $params = [
        ':id'    => $d->id,
        ':model' => $d->model,
        ':type'  => isset($d->type) ? $d->type : '',
        ':price' => $d->price,
        ':img'   => isset($d->image) ? $d->image : ''
    ];

    if($stmt->execute($params)) echo json_encode(['success'=>true, 'message'=>'Mobil berhasil diupdate']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal update mobil']);
}
?>