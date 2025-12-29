<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';
// Aktifkan baris di bawah ini jika ingin memproteksi halaman ini dengan Token
// include_once 'auth.php'; 

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    // Ambil semua mobil
    $query = "SELECT cars.*, brands.name as brand_name FROM cars LEFT JOIN brands ON cars.brand_id=brands.id ORDER BY is_sold ASC, created_at DESC";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['success'=>true, 'data'=>$data]);

} elseif ($method == 'POST') {
    // Tambah mobil baru
    $d = json_decode(file_get_contents("php://input"));
    $query = "INSERT INTO cars (brand_id, model, year, price, image_url) VALUES (:bid, :model, :year, :price, :img)";
    $stmt = $db->prepare($query);
    
    $stmt->bindParam(':bid', $d->brand_id);
    $stmt->bindParam(':model', $d->model);
    $stmt->bindParam(':year', $d->year);
    $stmt->bindParam(':price', $d->price);
    $stmt->bindParam(':img', $d->image_url);

    if($stmt->execute()) echo json_encode(['success'=>true, 'message'=>'Mobil berhasil ditambahkan']);
    else echo json_encode(['success'=>false, 'message'=>'Gagal tambah mobil']);

} elseif ($method == 'PUT') {
    // Update status sold/available
    $id = isset($_GET['id']) ? $_GET['id'] : die();
    $d = json_decode(file_get_contents("php://input"));
    
    if(isset($d->is_sold)) {
        $query = "UPDATE cars SET is_sold = :sold WHERE id = :id";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':sold', $d->is_sold);
        $stmt->bindParam(':id', $id);
        if($stmt->execute()) echo json_encode(['success'=>true]);
    }
}
?>