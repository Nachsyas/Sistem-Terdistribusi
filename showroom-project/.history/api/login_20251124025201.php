<?php
// FILE: api/login.php

// 1. Header CORS (Wajib untuk akses dari Desktop)
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Handle Preflight Request
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 2. Include Database & JWT
// Menggunakan path relatif yang benar (folder config ada di dalam api)
include_once 'config/database.php';
include_once 'SimpleJWT.php'; 

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

// Secret Key (Samakan dengan sistem sebelumnya jika ada, atau pakai ini)
$secret_key = "KunciRahasiaShowroom123"; 

if (!empty($data->email) && !empty($data->password)) {

    // Ambil user berdasarkan email
    $query = "SELECT id, email, password, name FROM employees WHERE email = :email LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':email', $data->email);
    $stmt->execute();
    
    if ($stmt->rowCount() > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // 3. VERIFIKASI PASSWORD (ENKRIPSI)
        // Fungsi ini otomatis mengecek apakah "rahasia123" cocok dengan "$2y$10$..."
        if (password_verify($data->password, $row['password'])) {
            
            // Buat Token JWT
            $payload = [
                'iss' => 'http://localhost',
                'aud' => 'http://localhost',
                'iat' => time(),
                'exp' => time() + (60*60), // 1 Jam
                'data' => [
                    'id' => $row['id'],
                    'name' => $row['name'],
                    'email' => $row['email']
                ]
            ];

            try {
                $jwt = SimpleJWT::encode($payload, $secret_key);

                http_response_code(200);
                echo json_encode(array(
                    "status" => "success",
                    "message" => "Login successful",
                    "token" => $jwt,
                    "user" => $row['name']
                ));
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(array("status" => "error", "message" => "Gagal generate token."));
            }

        } else {
            // Jika password tidak cocok dengan hash
            http_response_code(401);
            echo json_encode(array("status" => "error", "message" => "Password salah!"));
        }
    } else {
        http_response_code(404);
        echo json_encode(array("status" => "error", "message" => "Email tidak terdaftar!"));
    }
} else {
    http_response_code(400);
    echo json_encode(array("status" => "error", "message" => "Lengkapi data login!"));
}
?>