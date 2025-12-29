<?php
include_once './jwt/JWT.php'; 
use \Firebase\JWT\JWT;

$JWT_KEY = "kunci_rahasia_showroom_2025";
$headers = getallheaders();
$auth_header = isset($headers['Authorization']) ? $headers['Authorization'] : '';
$token = str_replace('Bearer ', '', $auth_header);

if (!$token) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Akses ditolak. Silakan login.']);
    exit();
}

try {
    JWT::decode($token, $JWT_KEY, array('HS256'));
} catch (Exception $e) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Sesi habis, silakan login ulang.']);
    exit();
}
?>