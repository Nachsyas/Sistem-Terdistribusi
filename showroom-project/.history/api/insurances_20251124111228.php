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
    // QUERY UTAMA: Ambil data sesuai screenshot database kamu
    $query = "SELECT * FROM insurances ORDER BY id ASC";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Pastikan output selalu JSON Array valid
    echo json_encode($data);
}

elseif ($method == 'POST') {
    // Fitur Tambah Asuransi Baru
    $d = json_decode(file_get_contents("php://input"));
    
    // Validasi input
    if(empty($d->name) || empty($d->cost)) {
        echo json_encode(['success' => false, 'message' => 'Nama dan Biaya wajib diisi']);
        exit();
    }

    $sql = "INSERT INTO insurances (name, provider, cost, description) VALUES (:name, :prov, :cost, :desc)";
    $stmt = $db->prepare($sql);
    $params = [
        ':name' => $d->name,
        ':prov' => $d->provider ?? 'Umum',
        ':cost' => $d->cost,
        ':desc' => $d->description ?? ''
    ];

    if($stmt->execute($params)) {
        echo json_encode(['success' => true, 'message' => 'Asuransi berhasil ditambahkan']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Gagal menambahkan data']);
    }
}

elseif ($method == 'DELETE') {
    $id = $_GET['id'];
    $stmt = $db->prepare("DELETE FROM insurances WHERE id = :id");
    $stmt->bindParam(':id', $id);
    if($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Paket asuransi dihapus']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Gagal menghapus']);
    }
}
?>