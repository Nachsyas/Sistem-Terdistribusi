<?php
include_once './config/database.php';

// Cek apakah library JWT ada
if (!file_exists('./jwt/JWT.php')) {
    http_response_code(500);
    echo json_encode(['success'=>false, 'message'=>'Fatal Error: Library JWT tidak ditemukan di folder api/jwt/']);
    exit();
}

include_once './jwt/JWT.php';
use \Firebase\JWT\JWT;

$JWT_KEY = "kunci_rahasia_showroom_2025";

$input = file_get_contents("php://input");
$data = json_decode($input);

// Debug jika JSON tidak valid
if (json_last_error() !== JSON_ERROR_NONE) {
    http_response_code(400);
    echo json_encode(['success'=>false, 'message'=>'Invalid JSON Input']);
    exit();
}

if(isset($data->email) && isset($data->password)){
    $email = $conn->real_escape_string($data->email);
    $res = $conn->query("SELECT * FROM employees WHERE email='$email'");
    
    if($res->num_rows > 0){
        $user = $res->fetch_assoc();
        if(password_verify($data->password, $user['password'])){
            // Login Sukses
            $payload = [
                "iss" => "http://localhost",
                "iat" => time(),
                "exp" => time() + 86400, // 24 jam
                "data" => [
                    "id" => $user['id'],
                    "name" => $user['name']
                ]
            ];
            
            try {
                $token = JWT::encode($payload, $JWT_KEY);
                echo json_encode(['success'=>true, 'token'=>$token, 'user'=>$user['name']]);
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(['success'=>false, 'message'=>'JWT Encode Error: '.$e->getMessage()]);
            }
            exit();
        }
    }
}

http_response_code(401);
echo json_encode(['success'=>false, 'message'=>'Email atau Password Salah']);
?>