<?php
// File: /api/sales.php

include_once './config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$response = array('success' => false, 'message' => '', 'data' => null);

switch ($method) {
    case 'GET':
        // Query SQL dengan JOIN untuk mengambil data terkait
        $sql = "SELECT 
                    sales.*, 
                    cars.model AS car_model, 
                    brands.name AS car_brand,
                    customers.name AS customer_name,
                    employees.name AS employee_name
                FROM sales
                LEFT JOIN cars ON sales.car_id = cars.id
                LEFT JOIN brands ON cars.brand_id = brands.id
                LEFT JOIN customers ON sales.customer_id = customers.id
                LEFT JOIN employees ON sales.employee_id = employees.id";

        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql .= " WHERE sales.id = $id"; // Tambahkan WHERE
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
            $sql .= " ORDER BY sales.sale_date DESC"; // Tambahkan ORDER BY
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
        
        if (isset($data->car_id) && isset($data->customer_id) && isset($data->employee_id) && isset($data->sale_date) && isset($data->payment_method) && isset($data->total_price)) {
            
            $car_id = intval($data->car_id);
            $customer_id = intval($data->customer_id);
            $employee_id = intval($data->employee_id);
            $sale_date = $conn->real_escape_string($data->sale_date); // Asumsi 'YYYY-MM-DD HH:MM:SS'
            $payment_method = $conn->real_escape_string($data->payment_method);
            $total_price = floatval($data->total_price);

            $sql = "INSERT INTO sales (car_id, customer_id, employee_id, sale_date, payment_method, total_price) 
                    VALUES ($car_id, $customer_id, $employee_id, '$sale_date', '$payment_method', $total_price)";
            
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
            $response['message'] = 'Data tidak lengkap. Semua field (car_id, customer_id, employee_id, sale_date, payment_method, total_price) diperlukan.';
        }
        break;

    case 'PUT':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $data = json_decode(file_get_contents("php://input"));
            
            if (isset($data->car_id) && isset($data->customer_id) && isset($data->employee_id) && isset($data->sale_date) && isset($data->payment_method) && isset($data->total_price)) {
                $car_id = intval($data->car_id);
                $customer_id = intval($data->customer_id);
                $employee_id = intval($data->employee_id);
                $sale_date = $conn->real_escape_string($data->sale_date);
                $payment_method = $conn->real_escape_string($data->payment_method);
                $total_price = floatval($data->total_price);

                $sql = "UPDATE sales SET 
                            car_id = $car_id, 
                            customer_id = $customer_id, 
                            employee_id = $employee_id, 
                            sale_date = '$sale_date', 
                            payment_method = '$payment_method',
                            total_price = $total_price
                        WHERE id = $id";
                
                if ($conn->query($sql) === TRUE && $conn->affected_rows > 0) {
                    $response['success'] = true;
                    $response['message'] = 'Data penjualan berhasil diupdate';
                } else {
                    http_response_code(404);
                    $response['message'] = 'Penjualan tidak ditemukan atau data tidak berubah';
                }
            } else {
                http_response_code(400);
                $response['message'] = 'Data untuk update tidak lengkap.';
            }
        } else {
            http_response_code(400);
            $response['message'] = 'ID penjualan tidak disertakan.';
        }
        break;

    case 'DELETE':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "DELETE FROM sales WHERE id = $id";
            
            if ($conn->query($sql) === TRUE && $conn->affected_rows > 0) {
                $response['success'] = true;
                $response['message'] = 'Penjualan berhasil dihapus';
            } else {
                http_response_code(404);
                $response['message'] = 'Penjualan tidak ditemukan';
            }
        } else {
            http_response_code(400);
            $response['message'] = 'ID penjualan tidak disertakan.';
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