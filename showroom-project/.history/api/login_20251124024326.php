<?php
// FILE: api/login.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Sesuaikan path ini dengan struktur folder kamu yang sudah diperbaiki tadi
include_once 'config/database.php';
// Panggil library JWT kamu
include_once 'SimpleJWT.php'; 

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

// KUNCI RAHASIA UNTUK TOKEN (Ganti dengan string acak yang rumit)
$secret_key = "KunciRahasiaShowroom123"; 

if (!empty($data->email) && !empty($data->password)) {

    $query = "SELECT id, email, password, name FROM employees WHERE email = :email LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':email', $data->email);
    $stmt->execute();
    
    if ($stmt->rowCount() > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // --- CEK PASSWORD ---
        // Skenario 1: Jika password di database SUDAH DI-HASH (Aman)
        // Gunakan: password_verify($data->password, $row['password'])
        
        // Skenario 2: Jika password di database MASIH POLOS (misal: "rahasia123")
        // Gunakan: $data->password == $row['password']
        
        // SAYA PAKAI SKENARIO 1 (STANDAR JWT). 
        // Kalo database kamu masih polos, ganti baris if ini jadi Skenario 2.
        if (password_verify($data->password, $row['password'])) {
            
            // --- BUAT TOKEN JWT ---
            $payload = [
                'iss' => 'http://localhost', // Issuer
                'aud' => 'http://localhost', // Audience
                'iat' => time(),             // Issued At (Waktu dibuat)
                'nbf' => time(),             // Not Before
                'exp' => time() + (60*60),   // Expired dalam 1 Jam
                'data' => [
                    'id' => $row['id'],
                    'name' => $row['name'],
                    'email' => $row['email']
                ]
            ];

            // Generate Token menggunakan class SimpleJWT kamu
            // Pastikan methodnya sesuai isi file SimpleJWT.php (biasanya encode atau sign)
            try {
                // Asumsi SimpleJWT punya static function encode
                $jwt = SimpleJWT::encode($payload, $secret_key);

                http_response_code(200);
                echo json_encode(array(
                    "status" => "success",
                    "message" => "Login successful",
                    "token" => $jwt, // <--- INI YANG DITUNGGU FRONTEND
                    "data" => $row['name']
                ));
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(array("status" => "error", "message" => "Gagal generate token: " . $e->getMessage()));
            }

        } else {
            http_response_code(401);
            echo json_encode(array("status" => "error", "message" => "Password salah!"));
        }
    } else {
        http_response_code(404);
        echo json_encode(array("status" => "error", "message" => "Email tidak ditemukan!"));
    }
} else {
    http_response_code(400);
    echo json_encode(array("status" => "error", "message" => "Data tidak lengkap!"));
}
?>