<?php
// File: /api/cars.php (DENGAN LOGIKA PUT YANG LEBIH PINTAR)
include_once './config/database.php';
$method = $_SERVER['REQUEST_METHOD'];
$response = array('success' => false, 'message' => '', 'data' => null);

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "SELECT cars.*, brands.name AS brand_name 
                    FROM cars 
                    LEFT JOIN brands ON cars.brand_id = brands.id 
                    WHERE cars.id = $id";
            $result = $conn->query($sql);
            if ($result->num_rows > 0) {
                $response['success'] = true;
                $response['message'] = 'Detail mobil ditemukan';
                $response['data'] = $result->fetch_assoc();
            } else {
                http_response_code(404);
                $response['message'] = 'Mobil tidak ditemukan';
            }
        } else {
            // Ambil SEMUA mobil, baik yang terjual atau belum
            $sql = "SELECT cars.*, brands.name AS brand_name 
                    FROM cars 
                    LEFT JOIN brands ON cars.brand_id = brands.id 
                    ORDER BY cars.is_sold ASC, cars.created_at DESC"; // Tampilkan yang tersedia dulu
            $result = $conn->query($sql);
            $cars = array();
            while ($row = $result->fetch_assoc()) {
                $cars[] = $row;
            }
            $response['success'] = true;
            $response['message'] = 'Daftar mobil berhasil diambil';
            $response['data'] = $cars;
        }
        break;

    case 'POST':
        // Logika POST tidak berubah
        $data = json_decode(file_get_contents("php://input"));
        if (isset($data->brand_id) && isset($data->model) && isset($data->year) && isset($data->price)) {
            $brand_id = intval($data->brand_id);
            $model = $conn->real_escape_string($data->model);
            $year = intval($data->year);
            $price = floatval($data->price);
            $color = isset($data->color) ? $conn->real_escape_string($data->color) : null;
            $image_url = isset($data->image_url) ? $conn->real_escape_string($data->image_url) : 'https://via.placeholder.com/400x300.png?text=Mobil';
            
            // 'is_sold' akan otomatis 0 (default)
            $sql = "INSERT INTO cars (brand_id, model, year, price, color, image_url) 
                    VALUES ($brand_id, '$model', $year, $price, '$color', '$image_url')";
            
            if ($conn->query($sql) === TRUE) {
                http_response_code(201);
                $response['success'] = true;
                $response['message'] = 'Mobil baru berhasil ditambahkan';
                $response['data'] = array('id' => $conn->insert_id);
            } else {
                http_response_code(500);
                $response['message'] = 'Gagal menambahkan mobil: ' . $conn->error;
            }
        } else {
            http_response_code(400);
            $response['message'] = 'Data tidak lengkap.';
        }
        break;

    case 'PUT':
        // =============================================
        // LOGIKA PUT (UPDATE) YANG JAUH LEBIH BAIK
        // =============================================
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $data = json_decode(file_get_contents("php://input"));
            
            // Buat query secara dinamis
            $fields = array();
            
            if (isset($data->brand_id)) { $fields[] = "brand_id = " . intval($data->brand_id); }
            if (isset($data->model)) { $fields[] = "model = '" . $conn->real_escape_string($data->model) . "'"; }
            if (isset($data->year)) { $fields[] = "year = " . intval($data->year); }
            if (isset($data->price)) { $fields[] = "price = " . floatval($data->price); }
            if (isset($data->color)) { $fields[] = "color = '" . $conn->real_escape_string($data->color) . "'"; }
            if (isset($data->image_url)) { $fields[] = "image_url = '" . $conn->real_escape_string($data->image_url) . "'"; }
            if (isset($data->is_sold)) { $fields[] = "is_sold = " . intval($data->is_sold); } // Ini kuncinya!

            if (!empty($fields)) {
                $sql = "UPDATE cars SET " . implode(', ', $fields) . " WHERE id = $id";
                
                if ($conn->query($sql) === TRUE) {
                    if ($conn->affected_rows > 0) {
                        $response['success'] = true;
                        $response['message'] = 'Data mobil berhasil diupdate';
                    } else {
                        http_response_code(404);
                        $response['message'] = 'Mobil tidak ditemukan atau tidak ada data yang berubah';
                    }
                } else {
                    http_response_code(500);
                    $response['message'] = 'Gagal mengupdate mobil: ' . $conn->error;
                }
            } else {
                http_response_code(400); // Bad Request
                $response['message'] = 'Tidak ada data untuk diupdate.';
            }
        } else {
            http_response_code(400);
            $response['message'] = 'ID mobil tidak disertakan.';
        }
        break;

    case 'DELETE':
        // Kita masih bisa menggunakan DELETE, TAPI HANYA jika Foreign Key mengizinkan.
        // Untuk mobil yang terikat ke sales, ini akan GAGAL (dan itu tidak apa-apa).
        // Fungsi "Terjual" kita sekarang akan menggunakan PUT, bukan DELETE.
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "DELETE FROM cars WHERE id = $id";
            
            if ($conn->query($sql) === TRUE) {
                if ($conn->affected_rows > 0) {
                    $response['success'] = true;
                    $response['message'] = 'Mobil berhasil dihapus';
                } else {
                    http_response_code(404);
                    $response['message'] = 'Mobil tidak ditemukan (atau tidak dapat dihapus karena terikat data penjualan)';
                }
            } else {
                http_response_code(500);
                $response['message'] = 'Gagal menghapus mobil: ' . $conn->error;
            }
        } else {
            http_response_code(400);
            $response['message'] = 'ID mobil tidak disertakan.';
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