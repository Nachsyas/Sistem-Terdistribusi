<?php
// FILE: api/sales.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Pastikan path ini sesuai dengan struktur foldermu
include_once '../config/database.php';

$database = new database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

// --- GET: Mengambil Data Penjualan ---
if ($method == 'GET') {
    // Join tabel sales dengan cars untuk dapat nama model mobil
    $query = "SELECT sales.id, sales.sale_date, sales.customer_name, cars.model, sales.total_price 
              FROM sales 
              JOIN cars ON sales.car_id = cars.id 
              ORDER BY sales.sale_date DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute();
    
    $sales_arr = array();
    
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)){
        extract($row);
        $sale_item = array(
            "id" => $id,
            "date" => $sale_date,
            "customer" => $customer_name,
            "car" => $model,
            "total" => $total_price
        );
        array_push($sales_arr, $sale_item);
    }
    
    echo json_encode($sales_arr);
}

// --- POST: Menambah Penjualan (Mobil Terjual) ---
elseif ($method == 'POST') {
    $data = json_decode(file_get_contents("php://input"));

    if(!empty($data->car_id) && !empty($data->customer_name) && !empty($data->sale_date) && !empty($data->total_price)) {
        
        try {
            $db->beginTransaction();

            // 1. Insert data ke tabel sales
            $query = "INSERT INTO sales (car_id, customer_name, sale_date, total_price) 
                      VALUES (:car_id, :customer_name, :sale_date, :total_price)";
            $stmt = $db->prepare($query);

            $stmt->bindParam(":car_id", $data->car_id);
            $stmt->bindParam(":customer_name", $data->customer_name);
            $stmt->bindParam(":sale_date", $data->sale_date);
            $stmt->bindParam(":total_price", $data->total_price);
            
            if($stmt->execute()) {
                // 2. Update status mobil jadi 'sold'
                // Asumsi: kolom status ada di tabel cars
                $updateQuery = "UPDATE cars SET status = 'sold' WHERE id = :id";
                $updateStmt = $db->prepare($updateQuery);
                $updateStmt->bindParam(":id", $data->car_id);
                $updateStmt->execute();

                $db->commit();
                http_response_code(201);
                echo json_encode(array("message" => "Penjualan berhasil disimpan."));
            } else {
                throw new Exception("Gagal insert sales.");
            }
        } catch (Exception $e) {
            $db->rollBack();
            http_response_code(503);
            echo json_encode(array("message" => "Gagal menyimpan penjualan. Error: " . $e->getMessage()));
        }
    } else {
        http_response_code(400);
        echo json_encode(array("message" => "Data tidak lengkap."));
    }
}

// --- DELETE: Hapus Penjualan (Mobil Tersedia Lagi) ---
elseif ($method == 'DELETE') {
    $data = json_decode(file_get_contents("php://input"));

    if(!empty($data->id)) {
        try {
            // 1. Cari dulu ID Mobil dari data penjualan yang mau dihapus
            $checkQuery = "SELECT car_id FROM sales WHERE id = :id LIMIT 1";
            $checkStmt = $db->prepare($checkQuery);
            $checkStmt->bindParam(':id', $data->id);
            $checkStmt->execute();
            $row = $checkStmt->fetch(PDO::FETCH_ASSOC);

            if($row) {
                $car_id_target = $row['car_id'];

                $db->beginTransaction();

                // 2. Hapus data penjualan
                $query = "DELETE FROM sales WHERE id = :id";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':id', $data->id);

                if($stmt->execute()) {
                    // 3. Kembalikan status mobil jadi 'available'
                    $restoreQuery = "UPDATE cars SET status = 'available' WHERE id = :car_id";
                    $restoreStmt = $db->prepare($restoreQuery);
                    $restoreStmt->bindParam(':car_id', $car_id_target);
                    $restoreStmt->execute();

                    $db->commit();
                    http_response_code(200);
                    echo json_encode(array("message" => "Data penjualan dihapus, mobil kembali tersedia di katalog."));
                } else {
                    throw new Exception("Gagal delete sales.");
                }
            } else {
                http_response_code(404);
                echo json_encode(array("message" => "Data penjualan tidak ditemukan."));
            }
        } catch (Exception $e) {
            $db->rollBack();
            http_response_code(500);
            echo json_encode(array("message" => "Error: " . $e->getMessage()));
        }
    } else {
        http_response_code(400);
        echo json_encode(array("message" => "ID tidak ditemukan."));
    }
}
?>