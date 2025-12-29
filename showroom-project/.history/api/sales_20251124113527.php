<?php
// FILE: api/sales.php (FIXED & SAFE)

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
    die(json_encode(["success" => false, "message" => "DB Connection Error: " . $e->getMessage()]));
}

$method = $_SERVER['REQUEST_METHOD'];

// --- GET DATA ---
if ($method == 'GET') {
    try {
        // Gunakan try-catch agar jika query salah, errornya jadi JSON, bukan HTML
        $query = "SELECT sales.id, sales.sale_date, sales.customer_name, cars.model, sales.total_price 
                  FROM sales 
                  JOIN cars ON sales.car_id = cars.id 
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

// --- POST TRANSAKSI ---
elseif ($method == 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input);

    if(!isset($data->car_id) || !isset($data->customer_name)) {
        echo json_encode(["success" => false, "message" => "Data tidak lengkap"]); exit();
    }

    try {
        $db->beginTransaction();
        
        $query = "INSERT INTO sales (car_id, customer_name, sale_date, total_price) VALUES (:car_id, :name, :date, :total)";
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':car_id' => $data->car_id,
            ':name' => $data->customer_name,
            ':date' => $data->sale_date,
            ':total' => $data->total_price
        ]);
        
        // Update Stok
        $upd = $db->prepare("UPDATE cars SET is_sold = 1 WHERE id = :id");
        $upd->execute([':id' => $data->car_id]);
        
        $db->commit();
        echo json_encode(["success" => true, "message" => "Transaksi Berhasil"]);
    } catch (Exception $e) {
        $db->rollBack();
        echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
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
                
                // Balikkan Stok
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