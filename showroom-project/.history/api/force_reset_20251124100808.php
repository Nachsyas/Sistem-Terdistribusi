<?php
// FILE: api/force_reset.php
// PERINGATAN: Script ini akan mereset password SEMUA user di tabel 'employees' menjadi 'rahasia123'

header("Access-Control-Allow-Origin: *");
include_once 'config/database.php';

$database = new Database();
$db = $database->getConnection();

// Password seragam untuk semua orang
$password_default = "rahasia123";

// Kita enkripsi passwordnya (Hashing)
// Ingat: Yang masuk DB adalah kode acak $2y$..., bukan tulisan 'rahasia123'
$new_hash = password_hash($password_default, PASSWORD_BCRYPT);

echo "<h1>⚠️ FORCE RESET MASSAL ⚠️</h1>";

try {
    // KITA HAPUS "WHERE" SUPAYA SEMUA BARIS KENA UPDATE
    // Query ini akan menimpa password semua pegawai
    $query = "UPDATE employees SET password = :pass";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':pass', $new_hash);
    
    if($stmt->execute()) {
        $jumlah_user = $stmt->rowCount();
        echo "<h2 style='color: green;'>SUKSES! ✅</h2>";
        echo "<p>Berhasil mereset password untuk <b>$jumlah_user karyawan</b>.</p>";
        echo "<hr>";
        echo "<p>Sekarang <b>SEMUA AKUN</b> (Andi, Budi, Rina, dll) passwordnya adalah:</p>";
        echo "<h1 style='background: yellow; display: inline-block; padding: 10px; border-radius: 5px;'>$password_default</h1>";
        echo "<p>Silakan coba login di halaman depan.</p>";
    } else {
        echo "<h3 style='color: red;'>Gagal melakukan update database.</h3>";
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>