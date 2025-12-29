<?php
// File: /api/auth.php

include_once './jwt/JWT.php';
include_once './jwt/Key.php';
include_once './jwt/SignatureInvalidException.php';
include_once './jwt/BeforeValidException.php';
include_once './jwt/ExpiredException.php';

use \Firebase\JWT\JWT;
use \Firebase\JWT\Key;

$JWT_KEY = "kunci_rahasia_showroom_2025";

// FUNGSI HELPER: Ambil Authorization Header (Anti-Gagal)
function getAuthorizationHeader(){
    $headers = null;
    if (isset($_SERVER['Authorization'])) {
        $headers = trim($_SERVER["Authorization"]);
    }
    else if (isset($_SERVER['HTTP_AUTHORIZATION'])) { // Nginx or fast CGI
        $headers = trim($_SERVER["HTTP_AUTHORIZATION"]);
    } elseif (function_exists('apache_request_headers')) {
        $requestHeaders = apache_request_headers();
        // Server-side fix for header retrieval
        $requestHeaders = array_combine(array_map('ucwords', array_keys($requestHeaders)), array_values($requestHeaders));
        if (isset($requestHeaders['Authorization'])) {
            $headers = trim($requestHeaders['Authorization']);
        }
    }
    return $headers;
}

// 1. Ambil Token
$auth_header = getAuthorizationHeader();
$token = null;

// 2. Ekstrak Token dari "Bearer <token>"
if (!empty($auth_header)) {
    if (preg_match('/Bearer\s(\S+)/', $auth_header, $matches)) {
        $token = $matches[1];
    }
}

// 3. Validasi
if (!$token) {
    http_response_code(401);
    // Debugging: Tampilkan pesan error agar terlihat di console browser
    echo json_encode(['success'=>false, 'message'=>'Akses ditolak. Header Authorization tidak terbaca oleh server.', 'debug_header'=>$auth_header]);
    exit();
}

try {
    $decoded = JWT::decode($token, new Key($JWT_KEY, 'HS256'));
} catch (Exception $e) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Token Invalid: ' . $e->getMessage()]);
    exit();
}
?>