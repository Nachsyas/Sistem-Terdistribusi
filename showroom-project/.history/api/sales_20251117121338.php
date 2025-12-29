<?php
include_once './config/database.php'; include_once './auth.php';
$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    $sql = "SELECT sales.*, cars.model, brands.name as brand, customers.name as cust, employees.name as emp, insurances.name as ins
            FROM sales 
            LEFT JOIN cars ON sales.car_id=cars.id 
            LEFT JOIN brands ON cars.brand_id=brands.id 
            LEFT JOIN customers ON sales.customer_id=customers.id 
            LEFT JOIN employees ON sales.employee_id=employees.id 
            LEFT JOIN insurances ON sales.insurance_id=insurances.id 
            ORDER BY sale_date DESC";
    $res = $conn->query($sql);
    $data = []; while($r=$res->fetch_assoc()) $data[]=$r;
    echo json_encode(['success'=>true, 'data'=>$data]);

} elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    $ins = (isset($d->insurance_id) && $d->insurance_id) ? intval($d->insurance_id) : "NULL";
    
    $sql = "INSERT INTO sales (car_id, customer_id, employee_id, insurance_id, sale_date, payment_method, total_price) 
            VALUES ($d->car_id, $d->customer_id, $d->employee_id, $ins, '$d->sale_date', '$d->payment_method', $d->total_price)";
    
    if($conn->query($sql)) echo json_encode(['success'=>true]);
    else { http_response_code(500); echo json_encode(['success'=>false, 'message'=>$conn->error]); }
}
$conn->close();
?>