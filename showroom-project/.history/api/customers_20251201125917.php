<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';
$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    $stmt = $db->prepare("SELECT * FROM customers ORDER BY id DESC");
    $stmt->execute();
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}
elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    $stmt = $db->prepare("INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)");
    $email = isset($d->email) ? $d->email : '';
    $phone = isset($d->phone) ? $d->phone : '';
    
    if($stmt->execute([$d->name, $email, $phone])) echo json_encode(['success'=>true, 'message'=>'Pelanggan disimpan']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal simpan']);
}
elseif ($method == 'PUT') {
    $d = json_decode(file_get_contents("php://input"));
    $stmt = $db->prepare("UPDATE customers SET name=?, email=?, phone=? WHERE id=?");
    $email = isset($d->email) ? $d->email : '';
    $phone = isset($d->phone) ? $d->phone : '';
    
    if($stmt->execute([$d->name, $email, $phone, $d->id])) echo json_encode(['success'=>true, 'message'=>'Pelanggan diupdate']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal update']);
}
elseif ($method == 'DELETE') {
    $id = $_GET['id'];
    // Cek relasi dulu
    $cek = $db->prepare("SELECT id FROM sales WHERE customer_id=?");
    $cek->execute([$id]);
    if($cek->rowCount() > 0) { echo json_encode(['success'=>false, 'message'=>'Gagal: Pelanggan punya transaksi']); exit; }
    
    $stmt = $db->prepare("DELETE FROM customers WHERE id=?");
    if($stmt->execute([$id])) echo json_encode(['success'=>true, 'message'=>'Dihapus']);
}
?>