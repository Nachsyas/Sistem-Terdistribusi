<?php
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
    // AMBIL SEMUA DATA ASURANSI DARI DATABASE
    $query = "SELECT * FROM insurances ORDER BY id ASC";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Kirim data sebagai JSON ke frontend
    echo json_encode($data);
}

elseif ($method == 'POST') {
    // (Opsional) Fitur jika admin ingin menambah asuransi baru via web
    $d = json_decode(file_get_contents("php://input"));
    $stmt = $db->prepare("INSERT INTO insurances (name, provider, cost, description) VALUES (?, ?, ?, ?)");
    if($stmt->execute([$d->name, $d->provider, $d->cost, $d->description ?? '-'])) 
        echo json_encode(['success' => true, 'message' => 'Asuransi ditambahkan']);
    else 
        echo json_encode(['success' => false, 'message' => 'Gagal']);
}

elseif ($method == 'DELETE') {
    $id = $_GET['id'];
    $stmt = $db->prepare("DELETE FROM insurances WHERE id = ?");
    if($stmt->execute([$id])) echo json_encode(['success' => true, 'message' => 'Data dihapus']);
}
?>