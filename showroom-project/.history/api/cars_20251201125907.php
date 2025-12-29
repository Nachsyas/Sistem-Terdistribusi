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

// GET
if ($method == 'GET') {
    $stmt = $db->prepare("SELECT * FROM cars ORDER BY is_sold ASC, id DESC");
    $stmt->execute();
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} 
// POST (TAMBAH)
elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    $sql = "INSERT INTO cars (model, type, price, image_url) VALUES (:model, :type, :price, :img)";
    $stmt = $db->prepare($sql);
    $params = [
        ':model' => $d->model,
        ':type'  => isset($d->type) ? $d->type : '',
        ':price' => $d->price,
        ':img'   => isset($d->image) ? $d->image : ''
    ];
    if($stmt->execute($params)) echo json_encode(['success'=>true, 'message'=>'Mobil berhasil ditambahkan']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal simpan']);
}
// PUT (EDIT)
elseif ($method == 'PUT') {
    $d = json_decode(file_get_contents("php://input"));
    $sql = "UPDATE cars SET model=:model, type=:type, price=:price, image_url=:img WHERE id=:id";
    $stmt = $db->prepare($sql);
    $params = [
        ':id'    => $d->id,
        ':model' => $d->model,
        ':type'  => isset($d->type) ? $d->type : '',
        ':price' => $d->price,
        ':img'   => isset($d->image) ? $d->image : ''
    ];
    if($stmt->execute($params)) echo json_encode(['success'=>true, 'message'=>'Mobil berhasil diupdate']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal update']);
}
?>