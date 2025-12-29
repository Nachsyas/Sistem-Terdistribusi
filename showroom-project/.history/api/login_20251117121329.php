<?php
include_once './config/database.php'; include_once './jwt/JWT.php'; use \Firebase\JWT\JWT;
$JWT_KEY = "kunci_rahasia_showroom_2025";

$data = json_decode(file_get_contents("php://input"));
if(isset($data->email) && isset($data->password)){
    $res = $conn->query("SELECT * FROM employees WHERE email='".$conn->real_escape_string($data->email)."'");
    if($res->num_rows > 0){
        $user = $res->fetch_assoc();
        if(password_verify($data->password, $user['password'])){
            $token = JWT::encode(["data" => ["id"=>$user['id'],"name"=>$user['name']], "exp"=>time()+86400], $JWT_KEY);
            echo json_encode(['success'=>true, 'token'=>$token]); exit();
        }
    }
}
http_response_code(401); echo json_encode(['success'=>false, 'message'=>'Login Gagal']);
?>