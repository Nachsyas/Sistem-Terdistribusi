<?php
// File: /api/auth.php

include_once './jwt/JWT.php';
include_once './jwt/Key.php'; // Include Key.php
include_once './jwt/SignatureInvalidException.php';
include_once './jwt/BeforeValidException.php';
include_once './jwt/ExpiredException.php';

use \Firebase\JWT\JWT;
use \Firebase\JWT\Key;

$JWT_KEY = "kunci_rahasia_showroom_2025";
$headers = getallheaders();
$auth_header = isset($headers['Authorization']) ? $headers['Authorization'] : '';
$token = str_replace('Bearer ', '', $auth_header);

if (!$token) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Token tidak ditemukan. Login dulu.']);
    exit();
}

try {
    // Decode (Token, Key Object)
    $decoded = JWT::decode($token, new Key($JWT_KEY, 'HS256'));
} catch (Exception $e) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Token tidak valid: ' . $e->getMessage()]);
    exit();
}
?>