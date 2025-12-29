<?php
// FILE: api/insurances.php

// 1. Debugging (Biar kalau error kelihatan)
ini_set('display_errors', 1);
error_reporting(E_ALL);

// 2. Header CORS (Wajib di paling atas)
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 3. Koneksi Database
if (!file_exists('config/database.php')) {
    die(json_encode(["error" => "File config/database.php tidak ditemukan"]));
}

include_once 'config/database.php';

try {
    $database = new Database();
    $db = $database->getConnection();
} catch (Exception $e) {
    die(json_encode(["error" => "Gagal koneksi database: " . $e->getMessage()]));
}

$method = $_SERVER['REQUEST_METHOD'];

// --- GET: AMBIL DATA ---
if ($method == 'GET') {
    try {
        $query = "SELECT * FROM insurances ORDER BY id ASC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Trik agar tidak error di PHP lama
        if (!$data) { $data = array(); }
        
        echo json_encode($data);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["error" => "Query Error: " . $e->getMessage()]);
    }
}

// --- POST: TAMBAH DATA ---
elseif ($method == 'POST') {
    $inputRaw = file_get_contents("php://input");
    $d = json_decode($inputRaw);
    
    // Validasi manual agar aman
    if(!isset($d->name) || !isset($d->cost)) {
        echo json_encode(['success' => false, 'message' => 'Nama dan Biaya wajib diisi']);
        exit();
    }

    // PERBAIKAN ERROR SYNTAX '?' DISINI
    // Menggunakan Ternary Operator klasik (isset ? :) pengganti (??)
    $desc = isset($d->description) ? $d->description : '-';
    $prov = isset($d->provider) ? $d->provider : 'Umum';

    $sql = "INSERT INTO insurances (name, provider, cost, description) VALUES (?, ?, ?, ?)";
    $stmt = $db->prepare($sql);
    
    if($stmt->execute([$d->name, $prov, $d->cost, $desc])) {
        echo json_encode(['success' => true, 'message' => 'Asuransi berhasil ditambahkan']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Gagal SQL Insert']);
    }
}

// --- DELETE: HAPUS DATA ---
elseif ($method == 'DELETE') {
    $id = isset($_GET['id']) ? $_GET['id'] : null;
    
    if($id) {
        $stmt = $db->prepare("DELETE FROM insurances WHERE id = ?");
        if($stmt->execute([$id])) {
            echo json_encode(['success' => true, 'message' => 'Dihapus']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Gagal menghapus']);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'ID tidak ditemukan']);
    }
}
?>