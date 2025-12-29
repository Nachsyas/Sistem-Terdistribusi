<?php
// File: /api/login.php

// Sertakan file koneksi dan library JWT
include_once './config/database.php';
include_once './jwt/JWT.php';
use \Firebase\JWT\JWT;

// Kunci rahasia Anda (simpan di tempat aman, jangan di-share)
$JWT_SECRET_KEY = "ini_adalah_kunci_rahasia_anda_yang_sangat_aman";
$JWT_ISSUER = "http://localhost/showroom-project"; // Ganti dengan domain Anda
$JWT_AUDIENCE = $JWT_ISSUER;
$JWT_ISSUED_AT = time();
$JWT_NOT_BEFORE = $JWT_ISSUED_AT;
$JWT_EXPIRE = $JWT_ISSUED_AT + (60 * 60 * 24); // Token berlaku 24 jam

$response = array('success' => false, 'message' => '');

// Ambil data JSON dari body request
$data = json_decode(file_get_contents("php://input"));

// Validasi data input
if (!isset($data->email) || !isset($data->password)) {
    http_response_code(400);
    $response['message'] = 'Email dan password diperlukan.';
    echo json_encode($response);
    exit();
}

$email = $conn->real_escape_string($data->email);
$password = $data->password;

// Cari user di database
$sql = "SELECT * FROM employees WHERE email = '$email' LIMIT 1";
$result = $conn->query($sql);

if ($result->num_rows == 1) {
    $row = $result->fetch_assoc();
    $user_id = $row['id'];
    $user_name = $row['name'];
    $user_position = $row['position'];
    $password_hash = $row['password'];

    // Verifikasi password
    if (password_verify($password, $password_hash)) {
        
        // Buat "Payload" Token
        $token_payload = array(
            "iss" => $JWT_ISSUER,
            "aud" => $JWT_AUDIENCE,
            "iat" => $JWT_ISSUED_AT,
            "nbf" => $JWT_NOT_BEFORE,
            "exp" => $JWT_EXPIRE,
            "data" => array( // Data pengguna yang ingin Anda simpan di token
                "id" => $user_id,
                "name" => $user_name,
                "position" => $user_position
            )
        );

        // Buat JWT
        $jwt_token = JWT::encode($token_payload, $JWT_SECRET_KEY);

        http_response_code(200);
        $response['success'] = true;
        $response['message'] = 'Login berhasil.';
        $response['token'] = $jwt_token; // Kirim token ke frontend

    } else {
        http_response_code(401);
        $response['message'] = 'Password salah.';
    }
} else {
    http_response_code(404);
    $response['message'] = 'Email tidak ditemukan.';
}

$conn->close();
echo json_encode($response);
?>