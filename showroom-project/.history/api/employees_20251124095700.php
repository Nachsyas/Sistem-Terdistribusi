<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';
// include_once 'auth.php'; // Proteksi Token

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    if (isset($_GET['id'])) {
        $stmt = $db->prepare("SELECT * FROM employees WHERE id = ?");
        $stmt->execute([$_GET['id']]);
        $data = $stmt->fetch(PDO::FETCH_ASSOC);
        echo json_encode(['success' => true, 'data' => $data]);
    } else {
        $stmt = $db->prepare("SELECT * FROM employees ORDER BY name ASC");
        $stmt->execute();
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['success' => true, 'data' => $data]);
    }
} 
elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    // Otomatis Hash Password saat Tambah Pegawai
    $hash = password_hash($d->password ?? '123456', PASSWORD_BCRYPT);

    $sql = "INSERT INTO employees (name, position, email, phone, hire_date, password) VALUES (:name, :pos, :email, :phone, :date, :pass)";
    $stmt = $db->prepare($sql);
    
    $stmt->bindParam(':name', $d->name);
    $stmt->bindParam(':pos', $d->position);
    $stmt->bindParam(':email', $d->email);
    $stmt->bindParam(':phone', $d->phone);
    $stmt->bindParam(':date', $d->hire_date);
    $stmt->bindParam(':pass', $hash);

    if ($stmt->execute()) echo json_encode(['success' => true, 'message' => 'Pegawai ditambahkan']);
    else echo json_encode(['success' => false, 'message' => 'Gagal']);
}
elseif ($method == 'DELETE') {
    $id = $_GET['id'];
    $stmt = $db->prepare("DELETE FROM employees WHERE id = ?");
    if($stmt->execute([$id])) echo json_encode(['success' => true, 'message' => 'Pegawai dihapus']);
}
?>