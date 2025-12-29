<?php
// FILE: api/employees.php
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
    // Ambil semua data pegawai urut nama
    $query = "SELECT * FROM employees ORDER BY name ASC";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Debugging: Jika kosong, kirim array kosong, jangan null
    echo json_encode($data ?: []);
} 

elseif ($method == 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    
    // Password default untuk pegawai baru
    $default_pass = password_hash('123456', PASSWORD_BCRYPT);

    $query = "INSERT INTO employees (name, position, email, phone, hire_date, password) 
              VALUES (:name, :pos, :email, :phone, :date, :pass)";
    
    $stmt = $db->prepare($query);
    $params = [
        ':name' => $data->name,
        ':pos' => $data->position,
        ':email' => $data->email,
        ':phone' => $data->phone,
        ':date' => $data->hire_date,
        ':pass' => $default_pass
    ];

    if($stmt->execute($params)) {
        echo json_encode(['success' => true, 'message' => 'Pegawai berhasil ditambahkan']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Gagal menambah pegawai']);
    }
}

elseif ($method == 'DELETE') {
    $id = $_GET['id'];
    $stmt = $db->prepare("DELETE FROM employees WHERE id = :id");
    $stmt->bindParam(':id', $id);
    
    if($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Pegawai dihapus']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Gagal menghapus']);
    }
}
?>