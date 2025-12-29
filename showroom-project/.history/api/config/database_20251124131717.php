<?php
// FILE: api/config/database.php

class Database {
    private $host = "localhost";
    private $db_name = "showroom_v2"; // Pastikan nama DB benar
    private $username = "root";
    private $password = "";
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO("mysql:host=" . $this->host . ";dbname=" . $this->db_name, $this->username, $this->password);
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->exec("set names utf8");
        } catch(PDOException $exception) {
            // Jangan echo apapun di sini agar tidak merusak format JSON di file lain
            error_log("Connection error: " . $exception->getMessage());
        }
        return $this->conn;
    }
}