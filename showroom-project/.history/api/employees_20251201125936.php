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
    $stmt = $db->prepare("SELECT * FROM employees ORDER BY name ASC");
    $stmt->execute();
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}
elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    // Default password '123456' jika kosong
    $pass = password_hash('123456', PASSWORD_BCRYPT); 
    
    $stmt = $db->prepare("INSERT INTO employees (name, position, phone, password, email) VALUES (?, ?, ?, ?, ?)");
    $pos = isset($d->position) ? $d->position : '';
    $phone = isset($d->phone) ? $d->phone : '';
    $email = isset($d->email) ? $d->email : 'sales@showroom.com'; // Default email dummy
    
    if($stmt->execute([$d->name, $pos, $phone, $pass, $email])) echo json_encode(['success'=>true, 'message'=>'Salesman disimpan']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal simpan']);
}
elseif ($method == 'PUT') {
    $d = json_decode(file_get_contents("php://input"));
    $stmt = $db->prepare("UPDATE employees SET name=?, position=?, phone=? WHERE id=?");
    $pos = isset($d->position) ? $d->position : '';
    $phone = isset($d->phone) ? $d->phone : '';
    
    if($stmt->execute([$d->name, $pos, $phone, $d->id])) echo json_encode(['success'=>true, 'message'=>'Salesman diupdate']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal update']);
}
elseif ($method == 'DELETE') {
    $id = $_GET['id'];
    $stmt = $db->prepare("DELETE FROM employees WHERE id=?");
    if($stmt->execute([$id])) echo json_encode(['success'=>true, 'message'=>'Dihapus']);
}
?>