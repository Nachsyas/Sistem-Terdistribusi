<?php
// File: /api/config/database.php

// Nyalakan error reporting untuk debugging koneksi
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

$DB_HOST = '127.0.0.1';
$DB_USER = 'root';
$DB_PASS = '';

// [PERBAIKAN] Kita kembalikan ke nama database lama Anda
// (Saya berasumsi namanya adalah 'showroom_db' berdasarkan history kita)
$DB_NAME = 'showroom_db'; 

try {
    $conn = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);
} catch (Exception $e) {
    die(json_encode(['success'=>false, 'message'=>'Database Error: '.$e->getMessage()]));
}

// Header Wajib CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}
?>