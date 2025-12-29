<?php
// FILE: api/sales.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') { http_response_code(200); exit(); }

include_once 'config/database.php';

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

// GET: AMBIL DATA PENJUALAN
if ($method == 'GET') {
    // Kita join tabel sales dan cars
    $query = "SELECT sales.id, sales.sale_date, sales.customer_name, cars.model, sales.total_price 
              FROM sales 
              JOIN cars ON sales.car_id = cars.id 
              ORDER BY sales.sale_date DESC";
    $stmt = $db->prepare($query);
    $stmt->execute();
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

// POST: TRANSAKSI BARU
elseif ($method == 'POST') {
    $data = json_decode(file_get_contents("php://input"));

    if(!empty($data->car_id) && !empty($data->customer_name) && !empty($data->total_price)) {
        try {
            $db->beginTransaction();

            // 1. Simpan ke tabel sales
            // Catatan: Data Salesman & Asuransi kita gabung ke notes/customer_name jika tabel sales belum support kolom tsb
            // Di sini kita simpan data intinya saja agar tidak error database
            $query = "INSERT INTO sales (car_id, customer_name, sale_date, total_price) 
                      VALUES (:car_id, :cust_name, :s_date, :total)";
            
            $stmt = $db->prepare($query);
            $stmt->bindParam(":car_id", $data->car_id);
            $stmt->bindParam(":cust_name", $data->customer_name);
            $stmt->bindParam(":s_date", $data->sale_date);
            $stmt->bindParam(":total", $data->total_price);
            
            if($stmt->execute()) {
                // 2. Update status mobil jadi 'sold' (1)
                $upd = $db->prepare("UPDATE cars SET is_sold = 1, status = 'sold' WHERE id = :id");
                $upd->bindParam(":id", $data->car_id);
                $upd->execute();

                $db->commit();
                http_response_code(201);
                echo json_encode(["success" => true, "message" => "Transaksi Berhasil!"]);
            } else {
                throw new Exception("Gagal menyimpan data penjualan.");
            }
        } catch (Exception $e) {
            $db->rollBack();
            http_response_code(500);
            echo json_encode(["success" => false, "message" => $e->getMessage()]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Data tidak lengkap."]);
    }
}

// DELETE: BATAL TRANSAKSI (STOK KEMBALI)
elseif ($method == 'DELETE') {
    $data = json_decode(file_get_contents("php://input"));
    $id = isset($_GET['id']) ? $_GET['id'] : $data->id;

    // 1. Cek dulu mobil ID berapa yang dijual
    $check = $db->prepare("SELECT car_id FROM sales WHERE id = ?");
    $check->execute([$id]);
    $row = $check->fetch(PDO::FETCH_ASSOC);

    if ($row) {
        try {
            $db->beginTransaction();

            // 2. Hapus data penjualan
            $del = $db->prepare("DELETE FROM sales WHERE id = ?");
            $del->execute([$id]);

            // 3. Kembalikan status mobil jadi 'available' (0)
            $restore = $db->prepare("UPDATE cars SET is_sold = 0, status = 'available' WHERE id = ?");
            $restore->execute([$row['car_id']]);

            $db->commit();
            echo json_encode(["success" => true, "message" => "Transaksi dihapus, Stok mobil kembali tersedia."]);
        } catch (Exception $e) {
            $db->rollBack();
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Gagal menghapus data."]);
        }
    } else {
        http_response_code(404);
        echo json_encode(["success" => false, "message" => "Data tidak ditemukan."]);
    }
}
?>