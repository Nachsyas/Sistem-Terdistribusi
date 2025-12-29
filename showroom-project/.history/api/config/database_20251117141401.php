<?php
// Versi Bersih (Tanpa karakter aneh)
error_reporting(0); // Matikan error HTML

$DB_HOST = '127.0.0.1';
$DB_USER = 'root';
$DB_PASS = '';
$DB_NAME = 'showroom_v2'; // Pastikan ini nama database Anda

// Header Wajib CORS (Harus ada SEBELUM ada error)
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Koneksi Database
$conn = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);

if ($conn->connect_error) {
    http_response_code(500);
    die(json_encode(array('success'=>false, 'message'=>'Koneksi Database Gagal: ' . $conn->connect_error)));
}
?>