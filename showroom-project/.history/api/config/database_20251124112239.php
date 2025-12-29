<?php
// FILE: api/config/database.php
class Database {
    // Pastikan nama database ini SAMA PERSIS dengan di phpMyAdmin
    private $host = "localhost";
    private $db_name = "showroom_v2"; 
    private $username = "root";
    private $password = "";
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO("mysql:host=" . $this->host . ";dbname=" . $this->db_name, $this->username, $this->password);
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            // Penting: Agar angka desimal (harga) terbaca dengan benar
            $this->conn->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
            $this->conn->exec("set names utf8");
        } catch(PDOException $exception) {
            // Jika error koneksi, kirim JSON error agar frontend tau
            header("Content-Type: application/json");
            echo json_encode(["error" => "Connection failed: " . $exception->getMessage()]);
            exit;
        }
        return $this->conn;
    }
}
?>