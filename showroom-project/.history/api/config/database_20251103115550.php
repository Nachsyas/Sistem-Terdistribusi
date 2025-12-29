<?php
// File: /api/config/database.php

$DB_HOST = '127.0.0.1'; // atau 'localhost'
$DB_USER = 'root';      // user default XAMPP
$DB_PASS = '';          // password default XAMPP
$DB_NAME = 'showroom_db'; // database Anda

// Gunakan 'mysqli' (ini umum di PHP 5.6)
$conn = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);

// Cek koneksi
if ($conn->connect_error) {
    // Hentikan eksekusi dan tampilkan error
    die(json_encode(array(
        'success' => false,
        'message' => 'Koneksi Database Gagal: ' . $conn->connect_error
    )));
}

// ==========================================================
// PENGATURAN PENTING (CORS & HEADERS)
// ==========================================================

// Atur header untuk CORS (Cross-Origin Resource Sharing) agar frontend bisa akses
// Izinkan request dari asal manapun
header("Access-Control-Allow-Origin: *");
// Izinkan metode HTTP yang digunakan
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
// Izinkan header tertentu
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
// Set tipe konten response sebagai JSON
header("Content-Type: application/json; charset=UTF-8");

// Tangani request OPTIONS (pre-flight) untuk CORS
// Browser mengirim ini sebelum request PUT atau DELETE
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}
?>