<?php
// File: /api/sales.php (Perbaikan Kalkulasi Total)
include_once './config/database.php';
include_once './SimpleJWT.php'; // Pastikan pake SimpleJWT
include_once './auth.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    // [TETAP] Logika GET tidak berubah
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
            
    $res = $conn->query($sql);
    $data = []; 
    while($r = $res->fetch_assoc()) { 
        $data[] = $r; 
    }
    echo json_encode(['success'=>true, 'data'=>$data]);

} elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    
    if(!isset($d->car_id) || !isset($d->customer_id) || !isset($d->employee_id)) {
        http_response_code(400);
        echo json_encode(['success'=>false, 'message'=>'Data ID Penjualan tidak lengkap']);
        exit();
    }

    $car_id = intval($d->car_id);
    $cust_id = intval($d->customer_id);
    $emp_id = intval($d->employee_id);
    $ins_id_raw = (isset($d->insurance_id) && $d->insurance_id != "") ? $d->insurance_id : null;
    $ins_id = ($ins_id_raw != null) ? intval($ins_id_raw) : "NULL";
    
    $date = $conn->real_escape_string($d->sale_date);
    $pay = $conn->real_escape_string($d->payment_method);
    
    // ==========================================================
    // [PERBAIKAN] Hitung Ulang Total Harga di Server (Lebih Aman)
    // ==========================================================
    $car_price = 0;
    $car_res = $conn->query("SELECT price FROM cars WHERE id = $car_id");
    if ($car_res->num_rows > 0) {
        $car_price = $car_res->fetch_assoc()['price'];
    }
    
    $insurance_cost = 0;
    if ($ins_id != "NULL") {
        $ins_res = $conn->query("SELECT cost FROM insurances WHERE id = $ins_id");
        if ($ins_res->num_rows > 0) {
            $insurance_cost = $ins_res->fetch_assoc()['cost'];
        }
    }
    
    // Total harga FINAL adalah harga mobil + asuransi
    $total_price = $car_price + $insurance_cost;
    // Kita abaikan $d->total_price dari frontend dan pakai $total_price yang baru dihitung
    // ==========================================================
    
    $sql = "INSERT INTO sales (car_id, customer_id, employee_id, insurance_id, sale_date, payment_method, total_price) 
            VALUES ($car_id, $cust_id, $emp_id, $ins_id, '$date', '$pay', $total_price)";
    
    if($conn->query($sql)) {
        echo json_encode(['success'=>true, 'message'=>'Penjualan Berhasil']);
    } else {
        http_response_code(500);
        echo json_encode(['success'=>false, 'message'=>'SQL Error: '.$conn->error]);
    }
}
$conn->close();
?>