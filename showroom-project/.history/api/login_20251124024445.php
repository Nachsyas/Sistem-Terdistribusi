<?php
// FILE: api/login.php

// 1. Header CORS (Wajib agar frontend di Desktop bisa akses)
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Handle Request Preflight (Browser tanya izin dulu)
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 2. Include File (Sesuai struktur folder kamu: api/config/database.php)
// Pastikan path ini benar. Jika error, cek posisi folder config.
include_once 'config/database.php';

// Pastikan file SimpleJWT.php ada di folder api/
include_once 'SimpleJWT.php'; 

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

// Kunci Rahasia JWT (Boleh diganti)
$secret_key = "KunciRahasiaShowroom123"; 

if (!empty($data->email) && !empty($data->password)) {

    // Ambil data user berdasarkan email
    $query = "SELECT id, email, password, name FROM employees WHERE email = :email LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':email', $data->email);
    $stmt->execute();
    
    if ($stmt->rowCount() > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // --- 3. VERIFIKASI PASSWORD ---
        
        // OPSI A: Jika password di database ter-enkripsi (Hash) -> PAKAI INI (Disarankan)
        $password_valid = password_verify($data->password, $row['password']);

        // OPSI B: Jika password di database masih POLOS (text biasa) -> PAKAI INI
        // Hapus tanda // di bawah ini dan beri // pada OPSI A jika database kamu belum di-hash
        // $password_valid = ($data->password == $row['password']);

        if ($password_valid) {
            
            // Siapkan isi Token (Payload)
            $payload = [
                'iss' => 'http://localhost',
                'aud' => 'http://localhost',
                'iat' => time(),
                'exp' => time() + (60*60), // Expired 1 jam
                'data' => [
                    'id' => $row['id'],
                    'name' => $row['name'],
                    'email' => $row['email']
                ]
            ];

            // Generate Token
            try {
                // Pastikan fungsi encode sesuai dengan library SimpleJWT kamu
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
                echo json_encode(array("status" => "error", "message" => "Gagal buat token: " . $e->getMessage()));
            }

        } else {
            http_response_code(401);
            echo json_encode(array("status" => "error", "message" => "Password salah!"));
        }
    } else {
        http_response_code(404);
        echo json_encode(array("status" => "error", "message" => "Email tidak terdaftar!"));
    }
} else {
    http_response_code(400);
    echo json_encode(array("status" => "error", "message" => "Email dan Password harus diisi!"));
}
?>