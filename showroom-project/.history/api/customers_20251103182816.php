<?php
// File: /api/customers.php (LENGKAP DENGAN CRUD)

include_once './config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$response = array('success' => false, 'message' => '', 'data' => null);

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "SELECT * FROM customers WHERE id = $id";
            $result = $conn->query($sql);
            if ($result->num_rows > 0) {
                $response['success'] = true;
                $response['message'] = 'Detail pelanggan ditemukan';
                $response['data'] = $result->fetch_assoc();
            } else {
                http_response_code(404);
                $response['message'] = 'Pelanggan tidak ditemukan';
            }
        } else {
            $sql = "SELECT * FROM customers ORDER BY name ASC";
            $result = $conn->query($sql);
            $customers = array();
            while ($row = $result->fetch_assoc()) {
                $customers[] = $row;
            }
            $response['success'] = true;
            $response['message'] = 'Daftar pelanggan berhasil diambil';
            $response['data'] = $customers;
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if (isset($data->name) && isset($data->phone) && isset($data->email) && isset($data->address) && isset($data->join_date)) {
            $name = $conn->real_escape_string($data->name);
            $phone = $conn->real_escape_string($data->phone);
            $email = $conn->real_escape_string($data->email);
            $address = $conn->real_escape_string($data->address);
            $join_date = $conn->real_escape_string($data->join_date); // Asumsi format 'YYYY-MM-DD'

            $sql = "INSERT INTO customers (name, phone, email, address, join_date) 
                    VALUES ('$name', '$phone', '$email', '$address', '$join_date')";
            
            if ($conn->query($sql) === TRUE) {
                http_response_code(201);
                $response['success'] = true;
                $response['message'] = 'Pelanggan baru berhasil ditambahkan';
                $response['data'] = array('id' => $conn->insert_id);
            } else {
                http_response_code(500);
                $response['message'] = 'Gagal menambahkan pelanggan: ' . $conn->error;
            }
        } else {
            http_response_code(400);
            $response['message'] = 'Data tidak lengkap. Semua field (name, phone, email, address, join_date) diperlukan.';
        }
        break;

    case 'PUT':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $data = json_decode(file_get_contents("php://input"));
            
            if (isset($data->name) && isset($data->phone) && isset($data->email) && isset($data->address) && isset($data->join_date)) {
                $name = $conn->real_escape_string($data->name);
                $phone = $conn->real_escape_string($data->phone);
                $email = $conn->real_escape_string($data->email);
                $address = $conn->real_escape_string($data->address);
                $join_date = $conn->real_escape_string($data->join_date);

                $sql = "UPDATE customers SET 
                            name = '$name', 
                            phone = '$phone', 
                            email = '$email', 
                            address = '$address', 
                            join_date = '$join_date'
                        WHERE id = $id";
                
                if ($conn->query($sql) === TRUE) {
                    if ($conn->affected_rows > 0) {
                        $response['success'] = true;
                        $response['message'] = 'Data pelanggan berhasil diupdate';
                    } else {
                        http_response_code(404);
                        $response['message'] = 'Pelanggan tidak ditemukan atau tidak ada data yang berubah';
                    }
                } else {
                    http_response_code(500);
                    $response['message'] = 'Gagal mengupdate pelanggan: ' . $conn->error;
                }
            } else {
                http_response_code(400);
                $response['message'] = 'Data untuk update tidak lengkap.';
            }
        } else {
            http_response_code(400);
            $response['message'] = 'ID pelanggan tidak disertakan.';
        }
        break;

    case 'DELETE':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "DELETE FROM customers WHERE id = $id";
            
            if ($conn->query($sql) === TRUE) {
                if ($conn->affected_rows > 0) {
                    $response['success'] = true;
                    $response['message'] = 'Pelanggan berhasil dihapus';
                } else {
                    http_response_code(404);
                    $response['message'] = 'Pelanggan tidak ditemukan';
                }
            } else {
                http_response_code(500);
                $response['message'] = 'Gagal menghapus pelanggan: ' . $conn->error;
            }
        } else {
            http_response_code(400);
            $response['message'] = 'ID pelanggan tidak disertakan.';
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