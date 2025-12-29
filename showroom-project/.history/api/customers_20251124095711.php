<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';
// include_once 'auth.php'; 

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    $stmt = $db->prepare("SELECT * FROM customers ORDER BY name ASC");
    $stmt->execute();
    echo json_encode(['success' => true, 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
} 
elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    $sql = "INSERT INTO customers (name, phone, email, address, join_date) VALUES (:name, :phone, :email, :addr, :date)";
    $stmt = $db->prepare($sql);
    
    // Eksekusi dengan array (lebih ringkas)
    $params = [
        ':name' => $d->name,
        ':phone' => $d->phone,
        ':email' => $d->email,
        ':addr' => $d->address,
        ':date' => $d->join_date
    ];
    
    if($stmt->execute($params)) echo json_encode(['success' => true]);
    else echo json_encode(['success' => false]);
}
?>