<?php
// File: /api/login.php
include_once './config/database.php';
include_once './SimpleJWT.php'; // Ganti library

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
                "exp" => time() + 86400, // 24 jam
                "data" => [
                    "id" => $user['id'],
                    "name" => $user['name']
                ]
            ];
            
            try {
                // Panggil encode dari SimpleJWT (hanya butuh 2 parameter)
                $token = SimpleJWT::encode($payload, $JWT_KEY);
                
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
echo json_encode(['success'=>false, 'message'=>'Email atau Password Salah']);
?>