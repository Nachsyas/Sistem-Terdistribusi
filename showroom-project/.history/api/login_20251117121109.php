<?php
// File: /api/login.php
include_once './config/database.php';
include_once './jwt/JWT.php';
use \Firebase\JWT\JWT;

$JWT_KEY = "ini_adalah_kunci_rahasia_anda_yang_sangat_aman";

$data = json_decode(file_get_contents("php://input"));

if(isset($data->email) && isset($data->password)){
    $email = $conn->real_escape_string($data->email);
    $res = $conn->query("SELECT * FROM employees WHERE email='$email' LIMIT 1");
    
    if($res->num_rows > 0){
        $user = $res->fetch_assoc();
        // Verifikasi password hash
        if(password_verify($data->password, $user['password'])){
            // Buat token
            $payload = [
                "iss" => "http://localhost",
                "iat" => time(),
                "exp" => time() + (3600 * 24), // 24 jam
                "data" => ["id" => $user['id'], "name" => $user['name']]
            ];
            $token = JWT::encode($payload, $JWT_KEY);
            echo json_encode(['success'=>true, 'token'=>$token]); 
            exit();
        }
    }
}

http_response_code(401);
echo json_encode(['success'=>false, 'message'=>'Email atau Password salah']);
?>