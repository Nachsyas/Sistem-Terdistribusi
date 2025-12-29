<?php
// FILE: api/employees.php (FIXED SYNTAX)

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
    try {
        $stmt = $db->prepare("SELECT * FROM employees ORDER BY name ASC");
        $stmt->execute();
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($data ?: []);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => $e->getMessage()]);
    }
} 
elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    
    // FIX: Hindari syntax '??' untuk kompatibilitas
    $pass_raw = isset($d->password) ? $d->password : '123456';
    $hash = password_hash($pass_raw, PASSWORD_BCRYPT);

    $sql = "INSERT INTO employees (name, position, email, phone, hire_date, password) VALUES (:name, :pos, :email, :phone, :date, :pass)";
    $stmt = $db->prepare($sql);
    $params = [
        ':name' => $d->name,
        ':pos' => $d->position,
        ':email' => $d->email,
        ':phone' => $d->phone,
        ':date' => $d->hire_date,
        ':pass' => $hash
    ];

    if ($stmt->execute($params)) echo json_encode(['success' => true, 'message' => 'Pegawai ditambahkan']);
    else echo json_encode(['success' => false, 'message' => 'Gagal']);
}
elseif ($method == 'DELETE') {
    $id = $_GET['id'];
    $stmt = $db->prepare("DELETE FROM employees WHERE id = ?");
    if($stmt->execute([$id])) echo json_encode(['success' => true, 'message' => 'Pegawai dihapus']);
}
?>