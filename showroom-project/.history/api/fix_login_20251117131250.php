<?php
// File: /api/fix_login.php

// 1. Koneksi Database Manual (agar tidak tergantung file lain)
$DB_HOST = '127.0.0.1';
$DB_USER = 'root';
$DB_PASS = '';
$DB_NAME = 'showroom_v2'; // Pastikan ini sesuai nama database Anda

$conn = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);

if ($conn->connect_error) {
    die("Koneksi Gagal: " . $conn->connect_error);
}

// 2. Data yang akan di-reset
$email = 'andi.w@showroom.com';
$password_baru = 'rahasia123';

// 3. Enkripsi Password menggunakan PHP server Anda saat ini
// Ini menjamin hash-nya 100% kompatibel dengan login.php Anda
$password_hash = password_hash($password_baru, PASSWORD_DEFAULT);

// 4. Update Database
$sql = "UPDATE employees SET password = '$password_hash' WHERE email = '$email'";

if ($conn->query($sql) === TRUE) {
    echo "<h1>SUKSES!</h1>";
    echo "<p>Password untuk user <b>$email</b> berhasil di-reset.</p>";
    echo "<p>Password baru: <b>$password_baru</b></p>";
    echo "<p>Hash baru di database: $password_hash</p>";
    echo "<hr>";
    echo "<h3>Silakan coba login kembali di web Showroom.</h3>";
} else {
    echo "Error updating record: " . $conn->error;
}

$conn->close();
?>