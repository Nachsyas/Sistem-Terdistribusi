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
    $stmt = $db->prepare("SELECT * FROM brands ORDER BY name ASC");
    $stmt->execute();
    echo json_encode(['success' => true, 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
} 
elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    $sql = "INSERT INTO brands (name, country, founded_year, description) VALUES (:name, :country, :year, :desc)";
    $stmt = $db->prepare($sql);
    $params = [
        ':name' => $d->name,
        ':country' => $d->country ?? null,
        ':year' => $d->founded_year ?? null,
        ':desc' => $d->description ?? null
    ];
    if($stmt->execute($params)) echo json_encode(['success' => true]);
}
?>