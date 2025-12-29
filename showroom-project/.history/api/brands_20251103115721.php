<?php
// File: /api/brands.php

// Sertakan file koneksi database
include_once './config/database.php';

// Ambil metode request
$method = $_SERVER['REQUEST_METHOD'];
$response = array('success' => false, 'message' => '', 'data' => null);

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "SELECT * FROM brands WHERE id = $id";
            $result = $conn->query($sql);
            if ($result->num_rows > 0) {
                $response['success'] = true;
                $response['message'] = 'Detail merek ditemukan';
                $response['data'] = $result->fetch_assoc();
            } else {
                http_response_code(404);
                $response['message'] = 'Merek tidak ditemukan';
            }
        } else {
            $sql = "SELECT * FROM brands ORDER BY name ASC";
            $result = $conn->query($sql);
            $brands = array();
            while ($row = $result->fetch_assoc()) {
                $brands[] = $row;
            }
            $response['success'] = true;
            $response['message'] = 'Daftar merek berhasil diambil';
            $response['data'] = $brands;
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if (isset($data->name)) {
            $name = $conn->real_escape_string($data->name);
            $country = isset($data->country) ? $conn->real_escape_string($data->country) : null;
            $founded_year = isset($data->founded_year) ? intval($data->founded_year) : null;
            $description = isset($data->description) ? $conn->real_escape_string($data->description) : null;

            $sql = "INSERT INTO brands (name, country, founded_year, description) 
                    VALUES ('$name', '$country', $founded_year, '$description')";
            
            if ($conn->query($sql) === TRUE) {
                http_response_code(201);
                $response['success'] = true;
                $response['message'] = 'Merek baru berhasil ditambahkan';
                $response['data'] = array('id' => $conn->insert_id);
            } else {
                http_response_code(500);
                $response['message'] = 'Gagal menambahkan merek: ' . $conn->error;
            }
        } else {
            http_response_code(400);
            $response['message'] = 'Data "name" diperlukan.';
        }
        break;

    case 'PUT':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $data = json_decode(file_get_contents("php://input"));
            
            if (isset($data->name)) {
                $name = $conn->real_escape_string($data->name);
                $country = $conn->real_escape_string($data->country);
                $founded_year = intval($data->founded_year);
                $description = $conn->real_escape_string($data->description);

                $sql = "UPDATE brands SET 
                            name = '$name', 
                            country = '$country', 
                            founded_year = $founded_year, 
                            description = '$description'
                        WHERE id = $id";
                
                if ($conn->query($sql) === TRUE && $conn->affected_rows > 0) {
                    $response['success'] = true;
                    $response['message'] = 'Data merek berhasil diupdate';
                } else {
                    http_response_code(404);
                    $response['message'] = 'Merek tidak ditemukan atau data tidak berubah';
                }
            } else {
                http_response_code(400);
                $response['message'] = 'Data "name" diperlukan.';
            }
        } else {
            http_response_code(400);
            $response['message'] = 'ID merek tidak disertakan.';
        }
        break;

    case 'DELETE':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "DELETE FROM brands WHERE id = $id";
            
            if ($conn->query($sql) === TRUE && $conn->affected_rows > 0) {
                $response['success'] = true;
                $response['message'] = 'Merek berhasil dihapus';
            } else {
                http_response_code(404);
                $response['message'] = 'Merek tidak ditemukan';
            }
        } else {
            http_response_code(400);
            $response['message'] = 'ID merek tidak disertakan.';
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