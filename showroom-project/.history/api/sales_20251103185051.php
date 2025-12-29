<?php
// File: /api/sales.php (DENGAN INPUT NAMA MANUAL)

include_once './config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$response = array('success' => false, 'message' => '', 'data' => null);

switch ($method) {
    case 'GET':
        // Query GET sekarang jauh lebih sederhana, tidak perlu JOIN
        $sql = "SELECT 
                    sales.*, 
                    cars.model AS car_model, 
                    brands.name AS car_brand
                FROM sales
                LEFT JOIN cars ON sales.car_id = cars.id
                LEFT JOIN brands ON cars.brand_id = brands.id";

        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql .= " WHERE sales.id = $id";
            $result = $conn->query($sql);
            if ($result->num_rows > 0) {
                $response['success'] = true;
                $response['message'] = 'Detail penjualan ditemukan';
                $response['data'] = $result->fetch_assoc();
            } else {
                http_response_code(404);
                $response['message'] = 'Penjualan tidak ditemukan';
            }
        } else {
            $sql .= " ORDER BY sales.sale_date DESC";
            $result = $conn->query($sql);
            $sales = array();
            while ($row = $result->fetch_assoc()) {
                $sales[] = $row;
            }
            $response['success'] = true;
            $response['message'] = 'Daftar penjualan berhasil diambil';
            $response['data'] = $sales;
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        // Sekarang kita mengharapkan NAMA (string), bukan ID (int)
        if (isset($data->car_id) && isset($data->customer_name) && isset($data->employee_name) && isset($data->sale_date) && isset($data->payment_method) && isset($data->total_price)) {
            
            $car_id = intval($data->car_id);
            $customer_name = $conn->real_escape_string($data->customer_name); // Ambil nama
            $employee_name = $conn->real_escape_string($data->employee_name); // Ambil nama
            $sale_date = $conn->real_escape_string($data->sale_date);
            $payment_method = $conn->real_escape_string($data->payment_method);
            $total_price = floatval($data->total_price);

            // Query INSERT diubah
            $sql = "INSERT INTO sales (car_id, customer_name, employee_name, sale_date, payment_method, total_price) 
                    VALUES ($car_id, '$customer_name', '$employee_name', '$sale_date', '$payment_method', $total_price)";
            
            if ($conn->query($sql) === TRUE) {
                http_response_code(201);
                $response['success'] = true;
                $response['message'] = 'Penjualan baru berhasil ditambahkan';
                $response['data'] = array('id' => $conn->insert_id);
            } else {
                http_response_code(500);
                $response['message'] = 'Gagal menambahkan penjualan: ' . $conn->error;
            }
        } else {
            http_response_code(400);
            $response['message'] = 'Data penjualan tidak lengkap (customer_name dan employee_name diperlukan).';
        }
        break;

    default:
        http_response_code(405);
        $response['message'] = 'Metode request tidak diizinkan';
        break;
}

$conn->close();
echo json_encode($response);
?>