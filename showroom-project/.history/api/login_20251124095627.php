<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';
include_once 'SimpleJWT.php';

$database = new Database();
$db = $database->getConnection();
$data = json_decode(file_get_contents("php://input"));

// KUNCI RAHASIA (SAMA DENGAN AUTH.PHP)
$secret_key = "KunciRahasiaShowroom123"; 

if (!empty($data->email) && !empty($data->password)) {
    $query = "SELECT id, email, password, name FROM employees WHERE email = :email LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':email', $data->email);
    $stmt->execute();
    
    if ($stmt->rowCount() > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Verifikasi Password Hash
        if (password_verify($data->password, $row['password'])) {
            $payload = [
                'iss' => 'http://localhost',
                'iat' => time(),
                'exp' => time() + (60*60*5), // 5 Jam
                'data' => [ 'id' => $row['id'], 'name' => $row['name'], 'email' => $row['email'] ]
            ];
            $jwt = SimpleJWT::encode($payload, $secret_key);
            echo json_encode(["status" => "success", "token" => $jwt, "user" => $row['name']]);
        } else {
            http_response_code(401);
            echo json_encode(["status" => "error", "message" => "Password salah!"]);
        }
    } else {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Email tidak ditemukan!"]);
    }
} else {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Data tidak lengkap!"]);
}
?>