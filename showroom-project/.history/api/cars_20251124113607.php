<?php
// FILE: api/cars.php (FIXED SYNTAX)

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    // Join ke brands biar nama merek muncul (opsional, kalau tabel brands ada)
    // Kalau tabel brands belum ada, ganti query jadi: SELECT * FROM cars ORDER BY is_sold ASC
    try {
        $query = "SELECT * FROM cars ORDER BY is_sold ASC, id DESC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    } catch(Exception $e) {
        echo json_encode([]);
    }
} 
elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    $query = "INSERT INTO cars (brand_id, model, year, price, image_url) VALUES (:bid, :model, :year, :price, :img)";
    $stmt = $db->prepare($query);
    
    // FIX: Gunakan isset ternary
    $img = isset($d->image_url) ? $d->image_url : '';

    $params = [
        ':bid' => $d->brand_id,
        ':model' => $d->model,
        ':year' => $d->year,
        ':price' => $d->price,
        ':img' => $img
    ];

    if($stmt->execute($params)) echo json_encode(['success'=>true, 'message'=>'Mobil ditambahkan']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal']);
}
?>