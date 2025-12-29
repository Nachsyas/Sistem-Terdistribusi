<?php
// File: /api/insurances.php
include_once './config/database.php';
include_once './auth.php'; // Wajib login JWT

$method = $_SERVER['REQUEST_METHOD'];
$response = array('success' => false, 'message' => '', 'data' => null);

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "SELECT * FROM insurances WHERE id = $id";
            $result = $conn->query($sql);
            if ($result->num_rows > 0) {
                $response['success'] = true;
                $response['data'] = $result->fetch_assoc();
            } else { http_response_code(404); $response['message'] = 'Data tidak ditemukan'; }
        } else {
            $sql = "SELECT * FROM insurances ORDER BY name ASC";
            $result = $conn->query($sql);
            $data = [];
            while ($row = $result->fetch_assoc()) { $data[] = $row; }
            $response['success'] = true;
            $response['data'] = $data;
        }
        break;

    case 'POST': // Tambah Asuransi
        $data = json_decode(file_get_contents("php://input"));
        if (isset($data->name) && isset($data->provider) && isset($data->cost)) {
            $name = $conn->real_escape_string($data->name);
            $provider = $conn->real_escape_string($data->provider);
            $cost = floatval($data->cost);
            $desc = isset($data->description) ? $conn->real_escape_string($data->description) : '';
            $sql = "INSERT INTO insurances (name, provider, cost, description) VALUES ('$name', '$provider', $cost, '$desc')";
            if ($conn->query($sql)) { $response['success'] = true; $response['message'] = 'Asuransi berhasil ditambahkan'; }
        } else { http_response_code(400); $response['message'] = 'Data tidak lengkap'; }
        break;
        
    // Anda bisa tambahkan PUT dan DELETE sendiri jika mau, polanya sama.
    default: http_response_code(405); break;
}
$conn->close();
echo json_encode($response);
?>