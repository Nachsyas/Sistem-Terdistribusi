<?php
include_once './config/database.php'; include_once './auth.php';
$method = $_SERVER['REQUEST_METHOD'];
if ($method == 'GET') {
    $sql = "SELECT cars.*, brands.name as brand_name FROM cars LEFT JOIN brands ON cars.brand_id=brands.id ORDER BY is_sold ASC, created_at DESC";
    if(isset($_GET['id'])) $sql .= " WHERE cars.id=".intval($_GET['id']);
    $res = $conn->query($sql);
    $data = isset($_GET['id']) ? $res->fetch_assoc() : [];
    if(!isset($_GET['id'])) while($r=$res->fetch_assoc()) $data[]=$r;
    echo json_encode(['success'=>true, 'data'=>$data]);
} elseif ($method == 'POST') {
    $d = json_decode(file_get_contents("php://input"));
    $sql = "INSERT INTO cars (brand_id, model, year, price, color, image_url) VALUES ($d->brand_id, '$d->model', $d->year, $d->price, '$d->color', '$d->image_url')";
    if($conn->query($sql)) echo json_encode(['success'=>true]);
} elseif ($method == 'PUT') {
    $id = intval($_GET['id']); $d = json_decode(file_get_contents("php://input"));
    if(isset($d->is_sold)) $conn->query("UPDATE cars SET is_sold=$d->is_sold WHERE id=$id");
    echo json_encode(['success'=>true]);
}
$conn->close();
?>