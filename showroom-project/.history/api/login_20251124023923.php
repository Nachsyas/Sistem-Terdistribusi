<?php
// FILE: api/login.php

// 1. BAGIAN PENTING: HEADER CORS (IZIN LINTAS JALUR)
// Ini yang bikin file di Desktop boleh akses localhost
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// 2. Handle Preflight Request (Browser suka nanya dulu sebelum kirim data)
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once __DIR__ . '/config/database.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

// Cek apakah data dikirim
if (!empty($data->email) && !empty($data->password)) {

    // Query Cek User
    // Pastikan nama tabel kamu benar (misal: 'users' atau 'employees')
    // Sesuaikan nama kolom tabel di database kamu!
    $query = "SELECT id, email, password, name FROM employees WHERE email = :email LIMIT 1";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':email', $data->email);
    $stmt->execute();
    
    if ($stmt->rowCount() > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Verifikasi Password
        // Kalau di database passwordnya belum di-hash (masih polos), pakai: if ($data->password == $row['password'])
        // Kalau sudah di-hash pakai password_hash(), pakai: if (password_verify($data->password, $row['password']))
        
        // Kita coba asumsi password polos dulu sesuai request awal kamu (rahasia123)
        // Nanti ganti logika ini sesuai kebutuhan hashing kamu
        if ($data->password == $row['password']) {
            
            // Login Sukses
            http_response_code(200);
            echo json_encode(array(
                "status" => "success",
                "message" => "Login successful",
                "data" => array(
                    "id" => $row['id'],
                    "name" => $row['name'],
                    "email" => $row['email']
                )
            ));
        } else {
            // Password Salah
            http_response_code(401);
            echo json_encode(array("status" => "error", "message" => "Password salah!"));
        }
    } else {
        // Email tidak ditemukan
        http_response_code(404);
        echo json_encode(array("status" => "error", "message" => "Email tidak terdaftar!"));
    }
} else {
    // Data input kurang
    http_response_code(400);
    echo json_encode(array("status" => "error", "message" => "Email dan Password harus diisi!"));
}
?>