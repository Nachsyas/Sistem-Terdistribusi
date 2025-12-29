<?php
// File: /api/login.php
include_once './config/database.php';

// Cek Library
if (!file_exists('./jwt/JWT.php')) {
    http_response_code(500);
    echo json_encode(['success'=>false, 'message'=>'Library JWT Hilang']);
    exit();
}

include_once './jwt/JWT.php';
use \Firebase\JWT\JWT;

$JWT_KEY = "kunci_rahasia_showroom_2025";
$data = json_decode(file_get_contents("php://input"));

if(isset($data->email) && isset($data->password)){
    $email = $conn->real_escape_string($data->email);
    $res = $conn->query("SELECT * FROM employees WHERE email='$email'");
    
    if($res->num_rows > 0){
        $user = $res->fetch_assoc();
        if(password_verify($data->password, $user['password'])){
            $payload = [
                "iss" => "http://localhost",
                "iat" => time(),
                "exp" => time() + 86400,
                "data" => ["id" => $user['id'], "name" => $user['name']]
            ];
            
            try {
                // Encode (Payload, Key, Algoritma)
                $token = JWT::encode($payload, $JWT_KEY, 'HS256');
                echo json_encode(['success'=>true, 'token'=>$token, 'user'=>$user['name']]);
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(['success'=>false, 'message'=>'JWT Error: ' . $e->getMessage()]);
            }
            exit();
        }
    }
}

http_response_code(401);
echo json_encode(['success'=>false, 'message'=>'Email atau Password salah']);
?>