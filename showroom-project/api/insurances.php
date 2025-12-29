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
    $stmt = $db->prepare("SELECT * FROM insurances ORDER BY id ASC");
    $stmt->execute();
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}
elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    $stmt = $db->prepare("INSERT INTO insurances (name, provider, cost, description) VALUES (?, ?, ?, ?)");
    $desc = isset($d->description) ? $d->description : '';
    if($stmt->execute([$d->name, $d->provider, $d->cost, $desc])) echo json_encode(['success'=>true, 'message'=>'Asuransi disimpan']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal simpan']);
}
elseif ($method == 'PUT') {
    $d = json_decode(file_get_contents("php://input"));
    $stmt = $db->prepare("UPDATE insurances SET name=?, provider=?, cost=?, description=? WHERE id=?");
    $desc = isset($d->description) ? $d->description : '';
    if($stmt->execute([$d->name, $d->provider, $d->cost, $desc, $d->id])) echo json_encode(['success'=>true, 'message'=>'Asuransi diupdate']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal update']);
}
elseif ($method == 'DELETE') {
    $id = $_GET['id'];
    $stmt = $db->prepare("DELETE FROM insurances WHERE id=?");
    if($stmt->execute([$id])) echo json_encode(['success'=>true, 'message'=>'Dihapus']);
}
?>