<?php
include_once './config/database.php';
include_once './auth.php'; // <-- TAMBAHKAN BARIS INI

$method = $_SERVER['REQUEST_METHOD'];
$response = array('success' => false, 'message' => '', 'data' => null);

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "SELECT * FROM employees WHERE id = $id";
            $result = $conn->query($sql);
            if ($result->num_rows > 0) {
                $response['success'] = true;
                $response['message'] = 'Detail pegawai ditemukan';
                $response['data'] = $result->fetch_assoc();
            } else {
                http_response_code(404);
                $response['message'] = 'Pegawai tidak ditemukan';
            }
        } else {
            $sql = "SELECT * FROM employees ORDER BY name ASC";
            $result = $conn->query($sql);
            $employees = array();
            while ($row = $result->fetch_assoc()) {
                $employees[] = $row;
            }
            $response['success'] = true;
            $response['message'] = 'Daftar pegawai berhasil diambil';
            $response['data'] = $employees;
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if (isset($data->name) && isset($data->position) && isset($data->email) && isset($data->phone) && isset($data->hire_date)) {
            $name = $conn->real_escape_string($data->name);
            $position = $conn->real_escape_string($data->position);
            $email = $conn->real_escape_string($data->email);
            $phone = $conn->real_escape_string($data->phone);
            $hire_date = $conn->real_escape_string($data->hire_date);

            $sql = "INSERT INTO employees (name, position, email, phone, hire_date) 
                    VALUES ('$name', '$position', '$email', '$phone', '$hire_date')";
            
            if ($conn->query($sql) === TRUE) {
                http_response_code(201);
                $response['success'] = true;
                $response['message'] = 'Pegawai baru berhasil ditambahkan';
                $response['data'] = array('id' => $conn->insert_id);
            } else {
                http_response_code(500);
                $response['message'] = 'Gagal menambahkan pegawai: ' . $conn->error;
            }
        } else {
            http_response_code(400);
            $response['message'] = 'Data tidak lengkap. Semua field (name, position, email, phone, hire_date) diperlukan.';
        }
        break;

    case 'PUT':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $data = json_decode(file_get_contents("php://input"));
            
            if (isset($data->name) && isset($data->position) && isset($data->email) && isset($data->phone) && isset($data->hire_date)) {
                $name = $conn->real_escape_string($data->name);
                $position = $conn->real_escape_string($data->position);
                $email = $conn->real_escape_string($data->email);
                $phone = $conn->real_escape_string($data->phone);
                $hire_date = $conn->real_escape_string($data->hire_date);

                $sql = "UPDATE employees SET 
                            name = '$name', 
                            position = '$position', 
                            email = '$email', 
                            phone = '$phone', 
                            hire_date = '$hire_date'
                        WHERE id = $id";
                
                if ($conn->query($sql) === TRUE) {
                    if ($conn->affected_rows > 0) {
                        $response['success'] = true;
                        $response['message'] = 'Data pegawai berhasil diupdate';
                    } else {
                        http_response_code(404);
                        $response['message'] = 'Pegawai tidak ditemukan atau tidak ada data yang berubah';
                    }
                } else {
                    http_response_code(500);
                    $response['message'] = 'Gagal mengupdate pegawai: ' . $conn->error;
                }
            } else {
                http_response_code(400);
                $response['message'] = 'Data untuk update tidak lengkap.';
            }
        } else {
            http_response_code(400);
            $response['message'] = 'ID pegawai tidak disertakan.';
        }
        break;

    case 'DELETE':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "DELETE FROM employees WHERE id = $id";
            
            if ($conn->query($sql) === TRUE) {
                if ($conn->affected_rows > 0) {
                    $response['success'] = true;
                    $response['message'] = 'Pegawai berhasil dihapus';
                } else {
                    http_response_code(404);
                    $response['message'] = 'Pegawai tidak ditemukan';
                }
            } else {
                http_response_code(500);
                $response['message'] = 'Gagal menghapus pegawai: ' . $conn->error;
            }
        } else {
            http_response_code(400);
            $response['message'] = 'ID pegawai tidak disertakan.';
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