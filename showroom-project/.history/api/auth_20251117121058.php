<?php
// File: /api/auth.php
include_once './jwt/JWT.php';
use \Firebase\JWT\JWT;

$JWT_KEY = "ini_adalah_kunci_rahasia_anda_yang_sangat_aman";

$headers = getallheaders();
$auth_header = isset($headers['Authorization']) ? $headers['Authorization'] : '';
$token = str_replace('Bearer ', '', $auth_header);

if (!$token) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Akses ditolak. Token tidak ditemukan.']);
    exit();
}

try {
    JWT::decode($token, $JWT_KEY, array('HS256'));
} catch (Exception $e) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Token tidak valid atau kadaluwarsa.']);
    exit();
}
?>