<?php
// File: /api/sales.php (UPDATE RELASI LENGKAP)
include_once './config/database.php';
include_once './auth.php';

$method = $_SERVER['REQUEST_METHOD'];
$response = array('success' => false, 'message' => '', 'data' => null);

switch ($method) {
    case 'GET':
        // QUERY INI YANG MEMBUKTIKAN 4 RELASI ANDA BERJALAN
        $sql = "SELECT 
                    sales.*, 
                    cars.model AS car_model, 
                    brands.name AS car_brand,
                    customers.name AS customer_name,
                    employees.name AS employee_name,
                    insurances.name AS insurance_name
                FROM sales
                LEFT JOIN cars ON sales.car_id = cars.id
                LEFT JOIN brands ON cars.brand_id = brands.id
                LEFT JOIN customers ON sales.customer_id = customers.id
                LEFT JOIN employees ON sales.employee_id = employees.id
                LEFT JOIN insurances ON sales.insurance_id = insurances.id"; // Relasi ke-4 (Asuransi)

        if (isset($_GET['id'])) {
            // ... (Logika where id sama seperti sebelumnya) ...
             $id = intval($_GET['id']); $sql .= " WHERE sales.id = $id";
             $result = $conn->query($sql);
             if ($result->num_rows > 0) { $response['success']=true; $response['data']=$result->fetch_assoc(); }
        } else {
            $sql .= " ORDER BY sales.sale_date DESC";
            $result = $conn->query($sql);
            $sales = [];
            while ($row = $result->fetch_assoc()) { $sales[] = $row; }
            $response['success'] = true;
            $response['data'] = $sales;
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        // Kita menerima ID sekarang, bukan nama manual
        if (isset($data->car_id) && isset($data->customer_id) && isset($data->employee_id)) {
            
            $car_id = intval($data->car_id);
            $customer_id = intval($data->customer_id);
            $employee_id = intval($data->employee_id);
            $insurance_id = isset($data->insurance_id) ? intval($data->insurance_id) : "NULL"; // Bisa NULL
            $sale_date = $conn->real_escape_string($data->sale_date);
            $payment_method = $conn->real_escape_string($data->payment_method);
            $total_price = floatval($data->total_price);

            $sql = "INSERT INTO sales (car_id, customer_id, employee_id, insurance_id, sale_date, payment_method, total_price) 
                    VALUES ($car_id, $customer_id, $employee_id, $insurance_id, '$sale_date', '$payment_method', $total_price)";
            
            if ($conn->query($sql) === TRUE) {
                $response['success'] = true;
                $response['message'] = 'Penjualan berhasil dicatat!';
            } else {
                http_response_code(500);
                $response['message'] = 'Error: ' . $conn->error;
            }
        } else {
            http_response_code(400);
            $response['message'] = 'Data ID tidak lengkap.';
        }
        break;
}
$conn->close();
echo json_encode($response);
?>