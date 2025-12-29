<?php
// File: /api/auth.php
// File ini akan dipanggil oleh SEMUA file API lainnya (kecuali login.php)

include_once './jwt/JWT.php';
include_once './jwt/ExpiredException.php';
include_once './jwt/SignatureInvalidException.php';
include_once './jwt/BeforeValidException.php';
use \Firebase\JWT\JWT;

// Kunci rahasia yang SAMA dengan di login.php
$JWT_SECRET_KEY = "ini_adalah_kunci_rahasia_anda_yang_sangat_aman";

// Ambil semua header request
$headers = getallheaders();

// Cek apakah header 'Authorization' ada
if (!isset($headers['Authorization'])) {
    http_response_code(401);
    echo json_encode(array("success" => false, "message" => "Akses ditolak. Token otorisasi tidak ditemukan."));
    exit();
}

$auth_header = $headers['Authorization'];
$token = null;

// Ekstrak token dari format "Bearer [token]"
$header_parts = explode(" ", $auth_header);
if (count($header_parts) == 2 && $header_parts[0] == 'Bearer') {
    $token = $header_parts[1];
}

if (!$token) {
    http_response_code(401);
    echo json_encode(array("success" => false, "message" => "Akses ditolak. Format token salah."));
    exit();
}

try {
    // Coba decode dan verifikasi token
    $decoded_payload = JWT::decode($token, $JWT_SECRET_KEY, array('HS256'));
    
    // Jika berhasil, kita bisa menyimpan data user (opsional)
    // $current_user_id = $decoded_payload->data->id;

} catch (Exception $e) {
    // Jika token tidak valid (kadaluwarsa, signature salah, dll.)
    http_response_code(401);
    echo json_encode(array(
        "success" => false,
        "message" => "Akses ditolak. Token tidak valid atau kadaluwarsa.",
        "error" => $e->getMessage()
    ));
    exit();
}

// Jika lolos, skrip yang memanggil file ini akan lanjut berjalan
?>