<?php
// Middleware untuk cek Token JWT
include_once 'SimpleJWT.php';

// KUNCI INI HARUS SAMA PERSIS DENGAN LOGIN.PHP
$JWT_KEY = "KunciRahasiaShowroom123"; 

function getAuthorizationHeader(){
    $headers = null;
    if (isset($_SERVER['Authorization'])) $headers = trim($_SERVER["Authorization"]);
    else if (isset($_SERVER['HTTP_AUTHORIZATION'])) $headers = trim($_SERVER["HTTP_AUTHORIZATION"]);
    elseif (function_exists('apache_request_headers')) {
        $requestHeaders = apache_request_headers();
        $requestHeaders = array_combine(array_map('ucwords', array_keys($requestHeaders)), array_values($requestHeaders));
        if (isset($requestHeaders['Authorization'])) $headers = trim($requestHeaders['Authorization']);
    }
    return $headers;
}

// Cek Header
$auth_header = getAuthorizationHeader();
$token = null;

if (!empty($auth_header)) {
    if (preg_match('/Bearer\s(\S+)/', $auth_header, $matches)) {
        $token = $matches[1];
    }
}

if (!$token) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Akses Ditolak. Token tidak ditemukan.']);
    exit();
}

try {
    // Decode Token
    $decoded = SimpleJWT::decode($token, $JWT_KEY);
    // Jika berhasil, script lanjut jalan ke file pemanggil (cars.php, dll)
} catch (Exception $e) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Token Invalid: ' . $e->getMessage()]);
    exit();
}
?>