<?php
// File: /api/force_reset.php
// ALAT INI AKAN MEMAKSA RESET PASSWORD USER TERTENTU

include_once './config/database.php';

// --- UBAH DATA INI ---
$email_untuk_di_reset = 'kevin.j@showroom.com';
$password_baru_anda = 'rahasia123';
// --------------------

echo "<h1>Alat Paksa Reset Password</h1>";

// Enkripsi password baru
$new_hash = password_hash($password_baru_anda, PASSWORD_DEFAULT);

if (!$new_hash) {
    die("Gagal membuat hash. Versi PHP Anda mungkin bermasalah dengan password_hash.");
}

// Update ke database
$sql = "UPDATE employees SET password = '$new_hash' WHERE email = '$email_untuk_di_reset'";

if ($conn->query($sql) === TRUE) {
    if ($conn->affected_rows > 0) {
        echo "<h2 style='color:green;'>SUKSES!</h2>";
        echo "<p>Password untuk <b>$email_untuk_di_reset</b> berhasil DIPAKSA reset.</p>";
        echo "<p>Password baru: <b>$password_baru_anda</b></p>";
        echo "<p>Silakan coba login kembali.</p>";
    } else {
        echo "<h2 style='color:red;'>GAGAL!</h2>";
        echo "<p>Email <b>$email_untuk_di_reset</b> tidak ditemukan di database.</p>";
    }
} else {
    echo "Error: " . $conn->error;
}

$conn->close();
?>