<?php
// FILE: api/sales.php (SESUAI STRUKTUR DATABASE BARU)

ini_set('display_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';

try {
    $database = new Database();
    $db = $database->getConnection();
} catch (Exception $e) {
    die(json_encode(["success" => false, "message" => "DB Error: " . $e->getMessage()]));
}

$method = $_SERVER['REQUEST_METHOD'];

// --- GET DATA (JOIN TABLE) ---
if ($method == 'GET') {
    try {
        // Query JOIN agar ID berubah jadi Nama saat ditampilkan
        $query = "SELECT 
                    sales.id, 
                    sales.sale_date, 
                    sales.total_price,
                    sales.payment_method,
                    cars.model, 
                    customers.name as customer_name,
                    employees.name as employee_name
                  FROM sales 
                  LEFT JOIN cars ON sales.car_id = cars.id 
                  LEFT JOIN customers ON sales.customer_id = customers.id
                  LEFT JOIN employees ON sales.employee_id = employees.id
                  ORDER BY sales.sale_date DESC";
        
        $stmt = $db->prepare($query);
        $stmt->execute();
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($data ?: []);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Query Error: " . $e->getMessage()]);
    }
}

// --- POST TRANSAKSI (SIMPAN ID) ---
elseif ($method == 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input);

    // Validasi
    if(empty($data->car_id) || empty($data->customer_id) || empty($data->employee_id)) {
        echo json_encode(["success" => false, "message" => "Data Pelanggan/Sales/Mobil tidak lengkap"]); exit;
    }

    try {
        $db->beginTransaction();
        
        // Insert sesuai kolom di database kamu
        $query = "INSERT INTO sales (car_id, customer_id, employee_id, insurance_id, sale_date, payment_method, total_price) 
                  VALUES (:car_id, :cust_id, :emp_id, :ins_id, :date, :pay, :total)";
        
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':car_id' => $data->car_id,
            ':cust_id' => $data->customer_id,
            ':emp_id' => $data->employee_id,
            ':ins_id' => $data->insurance_id ?? 0, // Default 0 jika tidak ada
            ':date' => $data->sale_date,
            ':pay' => $data->payment_method ?? 'Cash',
            ':total' => $data->total_price
        ]);
        
        // Update Stok Mobil
        $upd = $db->prepare("UPDATE cars SET is_sold = 1 WHERE id = :id");
        $upd->execute([':id' => $data->car_id]);
        
        $db->commit();
        echo json_encode(["success" => true, "message" => "Transaksi Berhasil"]);
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "SQL Error: " . $e->getMessage()]);
    }
}

// --- DELETE TRANSAKSI ---
elseif ($method == 'DELETE') {
    $id = isset($_GET['id']) ? $_GET['id'] : null;
    if(!$id) {
        $data = json_decode(file_get_contents("php://input"));
        $id = isset($data->id) ? $data->id : null;
    }

    if($id) {
        try {
            $check = $db->prepare("SELECT car_id FROM sales WHERE id = ?");
            $check->execute([$id]);
            $row = $check->fetch(PDO::FETCH_ASSOC);
            
            if ($row) {
                $db->beginTransaction();
                $del = $db->prepare("DELETE FROM sales WHERE id = ?");
                $del->execute([$id]);
                
                // Balikin Stok
                $res = $db->prepare("UPDATE cars SET is_sold = 0 WHERE id = ?");
                $res->execute([$row['car_id']]);
                
                $db->commit();
                echo json_encode(["success" => true, "message" => "Dihapus & Stok Kembali"]);
            } else {
                echo json_encode(["success" => false, "message" => "Data tidak ditemukan"]);
            }
        } catch (Exception $e) {
            $db->rollBack();
            echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
        }
    }
}
?>