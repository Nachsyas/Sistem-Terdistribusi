<?php
// File: /api/sales.php
include_once './config/database.php';
include_once './auth.php'; // Pastikan token valid

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    // [PERBAIKAN UTAMA] Menggunakan 'AS' untuk memberi nama unik pada kolom yang bentrok
    $sql = "SELECT 
                sales.*, 
                cars.model AS car_model, 
                brands.name AS brand_name,
                customers.name AS customer_name,
                employees.name AS employee_name,
                insurances.name AS insurance_name
            FROM sales 
            LEFT JOIN cars ON sales.car_id = cars.id 
            LEFT JOIN brands ON cars.brand_id = brands.id 
            LEFT JOIN customers ON sales.customer_id = customers.id 
            LEFT JOIN employees ON sales.employee_id = employees.id 
            LEFT JOIN insurances ON sales.insurance_id = insurances.id 
            ORDER BY sales.sale_date DESC";

    $result = $conn->query($sql);
    $data = [];
    while($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
    echo json_encode(['success'=>true, 'data'=>$data]);

} elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    
    // Validasi
    if(!isset($d->car_id) || !isset($d->customer_id) || !isset($d->employee_id)) {
        http_response_code(400);
        echo json_encode(['success'=>false, 'message'=>'Data ID Penjualan tidak lengkap']);
        exit();
    }

    $ins = (isset($d->insurance_id) && $d->insurance_id) ? intval($d->insurance_id) : "NULL";
    $date = $conn->real_escape_string($d->sale_date);
    $pay = $conn->real_escape_string($d->payment_method);
    $total = floatval($d->total_price);
    $car = intval($d->car_id);
    $cust = intval($d->customer_id);
    $emp = intval($d->employee_id);

    $sql = "INSERT INTO sales (car_id, customer_id, employee_id, insurance_id, sale_date, payment_method, total_price) 
            VALUES ($car, $cust, $emp, $ins, '$date', '$pay', $total)";
    
    if($conn->query($sql)) {
        echo json_encode(['success'=>true, 'message'=>'Penjualan Berhasil']);
    } else {
        http_response_code(500);
        echo json_encode(['success'=>false, 'message'=>'SQL Error: '.$conn->error]);
    }
}
$conn->close();
?>