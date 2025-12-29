<?php
// File: /api/login.php

// 1. Include Database & Library
include_once './config/database.php';

// Pastikan path ini benar sesuai struktur folder Anda
if (!file_exists('./jwt/JWT.php')) {
    http_response_code(500);
    echo json_encode(['success'=>false, 'message'=>'Library JWT tidak ditemukan']);
    exit();
}

include_once './jwt/JWT.php';
use \Firebase\JWT\JWT;

// 2. Konfigurasi Kunci
$JWT_KEY = "kunci_rahasia_showroom_2025";

// 3. Ambil Data Input
$data = json_decode(file_get_contents("php://input"));

if(isset($data->email) && isset($data->password)){
    $email = $conn->real_escape_string($data->email);
    
    // Cari user berdasarkan email
    $res = $conn->query("SELECT * FROM employees WHERE email='$email' LIMIT 1");
    
    if($res->num_rows > 0){
        $user = $res->fetch_assoc();
        
        // Verifikasi Password Hash
        if(password_verify($data->password, $user['password'])){
            
            // Siapkan Payload Token
            $payload = [
                "iss" => "http://localhost", // Issuer
                "iat" => time(),             // Issued At (sekarang)
                "exp" => time() + 86400,     // Expire (24 jam dari sekarang)
                "data" => [
                    "id" => $user['id'],
                    "name" => $user['name'],
                    "role" => $user['position']
                ]
            ];
            
            try {
                // [PERBAIKAN KRUSIAL DI SINI]
                // Menambahkan 'HS256' sebagai parameter ketiga
                $token = JWT::encode($payload, $JWT_KEY, 'HS256');
                
                // Kirim respon sukses
                echo json_encode([
                    'success' => true, 
                    'token' => $token, 
                    'user' => $user['name']
                ]);
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(['success'=>false, 'message'=>'JWT Error: ' . $e->getMessage()]);
            }
            exit();
        }
    }
}

// Jika login gagal
http_response_code(401);
echo json_encode(['success'=>false, 'message'=>'Email atau Password salah']);
?>