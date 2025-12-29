<?php
// File: /api/auth.php

// Include library manual
include_once './jwt/JWT.php';
include_once './jwt/Key.php'; // [BARU] Wajib untuk versi baru
include_once './jwt/SignatureInvalidException.php';
include_once './jwt/BeforeValidException.php';
include_once './jwt/ExpiredException.php';

use \Firebase\JWT\JWT;
use \Firebase\JWT\Key; // [BARU] Import class Key

$JWT_KEY = "kunci_rahasia_showroom_2025";

$headers = getallheaders();
$auth_header = isset($headers['Authorization']) ? $headers['Authorization'] : '';
$token = str_replace('Bearer ', '', $auth_header);

if (!$token) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Akses ditolak. Token tidak ditemukan.']);
    exit();
}

try {
    // [PERBAIKAN UTAMA DI SINI]
    // Versi baru mewajibkan penggunaan object 'Key' sebagai parameter kedua
    $decoded = JWT::decode($token, new Key($JWT_KEY, 'HS256'));
    
    // Jika berhasil decode, script lanjut...
} catch (Exception $e) {
    http_response_code(401);
    echo json_encode([
        'success'=>false, 
        'message'=>'Sesi habis atau token tidak valid.',
        'error_detail' => $e->getMessage() // Debugging
    ]);
    exit();
}
?>