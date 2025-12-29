<?php
// File: /api/login.php
// Logika baru: Master Password (Satu Password untuk Semua)

include_once './config/database.php';
include_once './SimpleJWT.php'; // Menggunakan library SimpleJWT

// --- KONFIGURASI ---
$JWT_KEY = "kunci_rahasia_showroom_2025";
$MASTER_PASSWORD = "rahasia123"; // Inilah 1 password rahasia Anda
// ---------------------

$data = json_decode(file_get_contents("php://input"));

if(isset($data->email) && isset($data->password)){
    
    // LANGKAH 1: Cek apakah password yang dimasukkan = Master Password
    if ($data->password === $MASTER_PASSWORD) {
        
        // LANGKAH 2: Password BENAR.
        // Sekarang, cari emailnya hanya untuk mengambil nama (agar sapaan "Selamat Datang" benar)
        $email = $conn->real_escape_string($data->email);
        $res = $conn->query("SELECT * FROM employees WHERE email='$email'");
        
        $user_name = "Admin"; // Nama default jika email tidak ketemu
        $user_id = 0;

        if($res->num_rows > 0){
            $user = $res->fetch_assoc();
            $user_name = $user['name']; // Ambil nama asli jika emailnya ada
            $user_id = $user['id'];
        }
        
        // LANGKAH 3: Buat token yang SANGAT LAMA (10 TAHUN)
        // Ini menyelesaikan masalah "token expired"
        $payload = [
            "iat" => time(),
            "exp" => time() + (86400 * 365 * 10), // 86400 detik = 1 hari * 365 * 10 = 10 Tahun
            "data" => [ 
                "id" => $user_id, 
                "name" => $user_name 
            ]
        ];
        
        try {
            $token = SimpleJWT::encode($payload, $JWT_KEY);
            echo json_encode(['success'=>true, 'token'=>$token, 'user'=>$user_name]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success'=>false, 'message'=>'JWT Error: ' . $e->getMessage()]);
        }
        exit();

    } else {
        // LANGKAH 4: Password SALAH
        http_response_code(401);
        echo json_encode(['success'=>false, 'message'=>'Password Rahasia Salah']);
        exit();
    }
}

// Jika email atau password tidak dikirim
http_response_code(400);
echo json_encode(['success'=>false, 'message'=>'Input tidak lengkap']);
?>