<?php
// FILE: api/cars.php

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
    // Ambil semua kolom
    $stmt = $db->prepare("SELECT * FROM cars ORDER BY is_sold ASC, id DESC");
    $stmt->execute();
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} 

// --- POST (Tambah Data) ---
elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    
    // Query INSERT sesuai kolom database kamu (brand_id, year, color)
    $sql = "INSERT INTO cars (brand_id, model, year, price, color, image_url) VALUES (:bid, :model, :year, :price, :color, :img)";
    $stmt = $db->prepare($sql);
    
    $params = [
        ':bid'   => isset($d->brand_id) ? $d->brand_id : 1, // Default ID 1 jika kosong
        ':model' => $d->model,
        ':year'  => isset($d->year) ? $d->year : date('Y'),
        ':price' => $d->price,
        ':color' => isset($d->color) ? $d->color : 'Hitam',
        ':img'   => isset($d->image_url) ? $d->image_url : ''
    ];

    if($stmt->execute($params)) echo json_encode(['success'=>true, 'message'=>'Mobil berhasil ditambahkan']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal simpan']);
}

// --- PUT (Edit Data) ---
elseif ($method == 'PUT') {
    $d = json_decode(file_get_contents("php://input"));

    if(empty($d->id)) {
        http_response_code(400);
        echo json_encode(['success'=>false, 'message'=>'ID Mobil tidak ditemukan']); 
        exit;
    }

    // Query UPDATE sesuai kolom database kamu
    $sql = "UPDATE cars SET brand_id=:bid, model=:model, year=:year, price=:price, color=:color, image_url=:img WHERE id=:id";
    $stmt = $db->prepare($sql);

    $params = [
        ':id'    => $d->id,
        ':bid'   => $d->brand_id,
        ':model' => $d->model,
        ':year'  => $d->year,
        ':price' => $d->price,
        ':color' => $d->color,
        ':img'   => $d->image_url
    ];

    if($stmt->execute($params)) echo json_encode(['success'=>true, 'message'=>'Mobil berhasil diupdate']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal update']);
}

// --- DELETE ---
elseif ($method == 'DELETE') {
    $id = $_GET['id'];
    $stmt = $db->prepare("DELETE FROM cars WHERE id=?");
    if($stmt->execute([$id])) echo json_encode(['success'=>true, 'message'=>'Dihapus']);
}
?>