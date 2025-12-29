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

// --- FUNGSI BARU: AMBIL HEADER DENGAN CARA LEBIH KUAT ---
function getAuthorizationHeader(){
    $headers = null;
    // Cek $_SERVER (biasanya ada di sini untuk Apache/Nginx)
    if (isset($_SERVER['Authorization'])) {
        $headers = trim($_SERVER["Authorization"]);
    }
    else if (isset($_SERVER['HTTP_AUTHORIZATION'])) { 
        $headers = trim($_SERVER["HTTP_AUTHORIZATION"]);
    } 
    // Cek apache_request_headers (khusus Apache)
    elseif (function_exists('apache_request_headers')) {
        $requestHeaders = apache_request_headers();
        $requestHeaders = array_combine(array_map('ucwords', array_keys($requestHeaders)), array_values($requestHeaders));
        if (isset($requestHeaders['Authorization'])) {
            $headers = trim($requestHeaders['Authorization']);
        }
    }
    return $headers;
}
// ---------------------------------------------------------

$auth_header = getAuthorizationHeader();
$token = null;

// Ekstrak token dari string "Bearer eyJhb..."
if (!empty($auth_header)) {
    if (preg_match('/Bearer\s(\S+)/', $auth_header, $matches)) {
        $token = $matches[1];
    }
}

if (!$token) {
    http_response_code(401);
    // Kirim pesan debug agar kita tahu kenapa ditolak
    echo json_encode([
        'success'=>false, 
        'message'=>'Akses ditolak. Token tidak terbaca.',
        'debug_received_header' => $auth_header // Ini akan muncul di network tab
    ]);
    exit();
}

try {
    // Decode token
    $decoded = JWT::decode($token, new Key($JWT_KEY, 'HS256'));
} catch (Exception $e) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Token Invalid: ' . $e->getMessage()]);
    exit();
}
?>