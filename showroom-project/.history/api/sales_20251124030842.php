<?php
// FILE: api/sales.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once 'config/database.php';

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

// --- GET: AMBIL DATA PENJUALAN ---
if ($method == 'GET') {
    $query = "SELECT sales.id, sales.sale_date, sales.customer_name, cars.model, sales.total_price 
              FROM sales 
              JOIN cars ON sales.car_id = cars.id 
              ORDER BY sales.sale_date DESC";
    $stmt = $db->prepare($query);
    $stmt->execute();
    
    $sales_arr = array();
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)){
        extract($row);
        $sales_arr[] = array(
            "id" => $id,
            "date" => $sale_date,
            "customer" => $customer_name,
            "car" => $model,
            "total" => $total_price
        );
    }
    echo json_encode($sales_arr);
}

// --- POST: TAMBAH PENJUALAN (MOBIL JADI SOLD) ---
elseif ($method == 'POST') {
    $data = json_decode(file_get_contents("php://input"));

    if(!empty($data->car_id) && !empty($data->customer_name) && !empty($data->sale_date) && !empty($data->total_price)) {
        try {
            $db->beginTransaction();

            $query = "INSERT INTO sales (car_id, customer_name, sale_date, total_price) VALUES (:car_id, :customer_name, :sale_date, :total_price)";
            $stmt = $db->prepare($query);
            $stmt->bindParam(":car_id", $data->car_id);
            $stmt->bindParam(":customer_name", $data->customer_name);
            $stmt->bindParam(":sale_date", $data->sale_date);
            $stmt->bindParam(":total_price", $data->total_price);
            
            if($stmt->execute()) {
                // Update Mobil jadi 'sold'
                $update = $db->prepare("UPDATE cars SET status = 'sold' WHERE id = :id");
                $update->bindParam(":id", $data->car_id);
                $update->execute();

                $db->commit();
                http_response_code(201);
                echo json_encode(array("message" => "Penjualan berhasil."));
            } else {
                throw new Exception("Gagal insert.");
            }
        } catch (Exception $e) {
            $db->rollBack();
            http_response_code(503);
            echo json_encode(array("message" => "Gagal menyimpan."));
        }
    } else {
        http_response_code(400);
        echo json_encode(array("message" => "Data tidak lengkap."));
    }
}

// --- DELETE: HAPUS PENJUALAN (MOBIL JADI AVAILABLE) ---
elseif ($method == 'DELETE') {
    $data = json_decode(file_get_contents("php://input"));

    if(!empty($data->id)) {
        try {
            // 1. Cari mobil ID dari penjualan ini
            $check = $db->prepare("SELECT car_id FROM sales WHERE id = :id LIMIT 1");
            $check->bindParam(':id', $data->id);
            $check->execute();
            $row = $check->fetch(PDO::FETCH_ASSOC);

            if($row) {
                $car_id = $row['car_id'];
                $db->beginTransaction();

                // 2. Hapus Penjualan
                $del = $db->prepare("DELETE FROM sales WHERE id = :id");
                $del->bindParam(':id', $data->id);
                
                if($del->execute()) {
                    // 3. Kembalikan Mobil jadi 'available'
                    $restore = $db->prepare("UPDATE cars SET status = 'available' WHERE id = :car_id");
                    $restore->bindParam(':car_id', $car_id);
                    $restore->execute();

                    $db->commit();
                    http_response_code(200);
                    echo json_encode(array("message" => "Data dihapus, stok dikembalikan."));
                } else {
                    $db->rollBack();
                    http_response_code(503);
                    echo json_encode(array("message" => "Gagal hapus."));
                }
            } else {
                http_response_code(404);
                echo json_encode(array("message" => "Data tidak ditemukan."));
            }
        } catch (Exception $e) {
            $db->rollBack();
            http_response_code(500);
            echo json_encode(array("message" => "Error: " . $e->getMessage()));
        }
    } else {
        http_response_code(400);
        echo json_encode(array("message" => "ID sales dibutuhkan."));
    }
}
?>