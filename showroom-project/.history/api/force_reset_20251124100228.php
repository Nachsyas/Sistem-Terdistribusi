<?php
// FILE: api/force_reset.php
// Script ini MEMAKSA ganti password user tertentu menjadi 'rahasia123'

include_once 'config/database.php';

$database = new Database();
$db = $database->getConnection();

// EMAIL TARGET (Sesuai screenshot kamu)
$email_target = "nchsys.arham@gmail.com"; 
$password_baru = "rahasia123";

// Buat Hash Baru
$new_hash = password_hash($password_baru, PASSWORD_BCRYPT);

echo "<h2>⚙️ Force Reset Password</h2>";

// Cek dulu apakah usernya ada
$cek = $db->prepare("SELECT id, name FROM employees WHERE email = :email");
$cek->bindParam(':email', $email_target);
$cek->execute();

if($cek->rowCount() > 0) {
    $user = $cek->fetch(PDO::FETCH_ASSOC);
    
    // Lakukan Update Paksa
    $update = $db->prepare("UPDATE employees SET password = :pass WHERE email = :email");
    $update->bindParam(':pass', $new_hash);
    $update->bindParam(':email', $email_target);
    
    if($update->execute()) {
        echo "<h3 style='color:green'>BERHASIL! ✅</h3>";
        echo "Password untuk user <b>{$user['name']}</b> ({$email_target}) telah di-reset paksa.<br>";
        echo "Password Login Sekarang: <b>$password_baru</b>";
    } else {
        echo "Gagal update database.";
    }
} else {
    echo "<h3 style='color:red'>ERROR ❌</h3>";
    echo "Email <b>$email_target</b> tidak ditemukan di tabel employees.<br>";
    echo "Cek ejaan email di database Anda.";
}
?>