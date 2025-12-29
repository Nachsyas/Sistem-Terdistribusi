<?php
// File: /api/auth.php

include_once './SimpleJWT.php'; // Ganti include ke file baru

$JWT_KEY = "kunci_rahasia_showroom_2025";

function getAuthorizationHeader(){
    $headers = null;
    if (isset($_SERVER['Authorization'])) {
        $headers = trim($_SERVER["Authorization"]);
    }
    else if (isset($_SERVER['HTTP_AUTHORIZATION'])) { 
        $headers = trim($_SERVER["HTTP_AUTHORIZATION"]);
    } 
    elseif (function_exists('apache_request_headers')) {
        $requestHeaders = apache_request_headers();
        $requestHeaders = array_combine(array_map('ucwords', array_keys($requestHeaders)), array_values($requestHeaders));
        if (isset($requestHeaders['Authorization'])) {
            $headers = trim($requestHeaders['Authorization']);
        }
    }
    return $headers;
}

$auth_header = getAuthorizationHeader();
$token = null;

if (!empty($auth_header)) {
    if (preg_match('/Bearer\s(\S+)/', $auth_header, $matches)) {
        $token = $matches[1];
    }
}

if (!$token) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Akses ditolak. Token tidak ditemukan.']);
    exit();
}

try {
    // Panggil Class SimpleJWT yang baru
    $decoded = SimpleJWT::decode($token, $JWT_KEY);
} catch (Exception $e) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Token Invalid: ' . $e->getMessage()]);
    exit();
}
?>