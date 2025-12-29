<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';
// include_once 'auth.php';

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    $query = "SELECT sales.id, sales.sale_date, sales.customer_name, cars.model, sales.total_price 
              FROM sales JOIN cars ON sales.car_id = cars.id ORDER BY sales.sale_date DESC";
    $stmt = $db->prepare($query);
    $stmt->execute();
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}
elseif ($method == 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    try {
        $db->beginTransaction();
        $query = "INSERT INTO sales (car_id, customer_name, sale_date, total_price) VALUES (:car_id, :name, :date, :total)";
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':car_id' => $data->car_id,
            ':name' => $data->customer_name,
            ':date' => $data->sale_date,
            ':total' => $data->total_price
        ]);
        
        $upd = $db->prepare("UPDATE cars SET status = 'sold' WHERE id = :id");
        $upd->execute([':id' => $data->car_id]);
        
        $db->commit();
        http_response_code(201);
        echo json_encode(["message" => "Berhasil terjual"]);
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(["message" => "Gagal"]);
    }
}
elseif ($method == 'DELETE') {
    $data = json_decode(file_get_contents("php://input"));
    $check = $db->prepare("SELECT car_id FROM sales WHERE id = ?");
    $check->execute([$data->id]);
    $row = $check->fetch(PDO::FETCH_ASSOC);
    
    if ($row) {
        $db->beginTransaction();
        $del = $db->prepare("DELETE FROM sales WHERE id = ?");
        $del->execute([$data->id]);
        
        $res = $db->prepare("UPDATE cars SET status = 'available' WHERE id = ?");
        $res->execute([$row['car_id']]);
        
        $db->commit();
        echo json_encode(["message" => "Data dihapus, stok kembali."]);
    }
}
?>