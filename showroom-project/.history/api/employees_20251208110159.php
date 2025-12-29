<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';
$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

// --- GET DATA ---
if ($method == 'GET') {
    $stmt = $db->prepare("SELECT * FROM employees ORDER BY name ASC");
    $stmt->execute();
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

// --- POST DATA (TAMBAH BARU) ---
elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    
    // Validasi Input Minimal
    if(empty($d->name)) {
        echo json_encode(['success'=>false, 'message'=>'Nama wajib diisi']);
        exit;
    }

    try {
        // 1. Password Default
        $pass = password_hash('123456', PASSWORD_BCRYPT); 
        
        // 2. Generate Email Unik (jika tidak diisi) agar tidak error Duplicate Entry
        // Format: nama + angka acak @showroom.com
        $cleanName = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $d->name));
        $autoEmail = $cleanName . rand(100, 999) . '@showroom.com';
        
        $email = !empty($d->email) ? $d->email : $autoEmail;
        $pos = isset($d->position) ? $d->position : 'Sales';
        $phone = isset($d->phone) ? $d->phone : '-';

        $stmt = $db->prepare("INSERT INTO employees (name, position, phone, password, email) VALUES (?, ?, ?, ?, ?)");
        
        if($stmt->execute([$d->name, $pos, $phone, $pass, $email])) {
            echo json_encode(['success'=>true, 'message'=>'Salesman berhasil disimpan']);
        } else {
            echo json_encode(['success'=>false, 'message'=>'Gagal menyimpan data ke database']);
        }

    } catch (PDOException $e) {
        // Ini kuncinya: Menangkap error SQL dan mengubahnya jadi JSON
        // Agar tidak muncul error "Unexpected token <"
        http_response_code(500);
        echo json_encode(['success'=>false, 'message'=>'Database Error: ' . $e->getMessage()]);
    }
}

// --- PUT DATA (EDIT) ---
elseif ($method == 'PUT') {
    $d = json_decode(file_get_contents("php://input"));
    
    try {
        $stmt = $db->prepare("UPDATE employees SET name=?, position=?, phone=? WHERE id=?");
        $pos = isset($d->position) ? $d->position : '';
        $phone = isset($d->phone) ? $d->phone : '';
        
        if($stmt->execute([$d->name, $pos, $phone, $d->id])) {
            echo json_encode(['success'=>true, 'message'=>'Salesman diupdate']);
        } else {
            echo json_encode(['success'=>false, 'message'=>'Gagal update']);
        }
    } catch (PDOException $e) {
        echo json_encode(['success'=>false, 'message'=>'Error: ' . $e->getMessage()]);
    }
}

// --- DELETE DATA ---
elseif ($method == 'DELETE') {
    $id = $_GET['id'];
    // Cek apakah sales punya transaksi?
    $cek = $db->prepare("SELECT id FROM sales WHERE employee_id = ?");
    $cek->execute([$id]);

    if($cek->rowCount() > 0) {
        echo json_encode(['success'=>false, 'message'=>'Gagal: Salesman ini memiliki riwayat transaksi']);
        exit;
    }

    $stmt = $db->prepare("DELETE FROM employees WHERE id=?");
    if($stmt->execute([$id])) echo json_encode(['success'=>true, 'message'=>'Dihapus']);
}
?>