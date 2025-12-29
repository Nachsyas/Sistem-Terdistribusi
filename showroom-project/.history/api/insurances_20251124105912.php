<?php
// FILE: api/insurances.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    $query = "SELECT * FROM insurances ORDER BY name ASC";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($data ?: []);
}

elseif ($method == 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    
    $query = "INSERT INTO insurances (name, provider, cost, description) 
              VALUES (:name, :prov, :cost, :desc)";
    
    $stmt = $db->prepare($query);
    $params = [
        ':name' => $data->name,
        ':prov' => $data->provider,
        ':cost' => $data->cost,
        ':desc' => $data->description ?? ''
    ];

    if($stmt->execute($params)) {
        echo json_encode(['success' => true, 'message' => 'Asuransi berhasil ditambahkan']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Gagal menambah asuransi']);
    }
}
?>