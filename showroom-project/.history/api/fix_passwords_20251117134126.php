<?php
// File: /api/fix_passwords.php
// ALAT BANTU: Mengubah password teks biasa di database menjadi Hash Aman
include_once './config/database.php';

echo "<h1>🛠️ Alat Perbaikan Password Otomatis</h1>";

// 1. Ambil semua karyawan
$sql = "SELECT id, email, password, name FROM employees";
$result = $conn->query($sql);

$updated_count = 0;

if ($result->num_rows > 0) {
    echo "<ul style='font-family: sans-serif;'>";
    
    while($row = $result->fetch_assoc()) {
        $id = $row['id'];
        $pass = $row['password'];
        $name = $row['name'];

        // Cek apakah password SUDAH di-hash?
        // Hash BCRYPT PHP selalu diawali dengan "$2y$" dan panjangnya 60 karakter
        $is_hashed = (strlen($pass) == 60 && substr($pass, 0, 4) == '$2y$');

        if (!$is_hashed) {
            // JIKA BELUM DI-HASH (Masih "123" atau "rahasia")
            // Kita hash sekarang!
            $newHash = password_hash($pass, PASSWORD_DEFAULT);
            
            // Update ke database
            $update_sql = "UPDATE employees SET password = '$newHash' WHERE id = $id";
            if ($conn->query($update_sql)) {
                echo "<li style='color: green;'>✅ User <b>$name</b> ($pass): Berhasil dienkripsi.</li>";
                $updated_count++;
            } else {
                echo "<li style='color: red;'>❌ User <b>$name</b>: Gagal update DB.</li>";
            }
        } else {
            echo "<li style='color: gray;'>User <b>$name</b>: Password sudah aman (Hash Valid).</li>";
        }
    }
    echo "</ul>";
}

echo "<hr>";
if ($updated_count > 0) {
    echo "<h3>✅ Selesai! $updated_count password diperbaiki.</h3>";
    echo "<p>Sekarang Anda bisa login menggunakan password tersebut.</p>";
} else {
    echo "<h3>👌 Semua password sudah aman. Tidak ada perubahan.</h3>";
}
?>