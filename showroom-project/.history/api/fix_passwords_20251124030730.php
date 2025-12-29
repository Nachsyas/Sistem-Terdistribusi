<?php
// FILE: api/fix_passwords.php
// VERSI UPDATE: MENGGUNAKAN PDO (Agar konek dengan database.php kamu yang sekarang)

include_once 'config/database.php';

$database = new Database();
$db = $database->getConnection();

echo "<h1>🛠️ Alat Perbaikan Password (PDO Version)</h1>";
echo "<ul style='font-family: sans-serif;'>";

// 1. Ambil semua karyawan
$query = "SELECT id, email, password, name FROM employees";
$stmt = $db->prepare($query);
$stmt->execute();

$updated_count = 0;

while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $id = $row['id'];
    $pass = $row['password'];
    $name = $row['name'];

    // Cek apakah password SUDAH di-hash (Standar BCRYPT)
    $is_hashed = (strlen($pass) == 60 && substr($pass, 0, 4) == '$2y$');

    if (!$is_hashed) {
        // --- PROSES HASHING ---
        $newHash = password_hash($pass, PASSWORD_BCRYPT);
        
        // Update menggunakan Prepared Statement (Lebih Aman)
        $updateQuery = "UPDATE employees SET password = :pass WHERE id = :id";
        $updateStmt = $db->prepare($updateQuery);
        $updateStmt->bindParam(':pass', $newHash);
        $updateStmt->bindParam(':id', $id);
        
        if ($updateStmt->execute()) {
            echo "<li style='color: green;'>✅ User <b>$name</b>: Password diamankan (Hash).</li>";
            $updated_count++;
        } else {
            echo "<li style='color: red;'>❌ User <b>$name</b>: Gagal update DB.</li>";
        }
    } else {
        echo "<li style='color: gray;'>User <b>$name</b>: Sudah aman (Skip).</li>";
    }
}

echo "</ul><hr>";

if ($updated_count > 0) {
    echo "<h3>✅ Selesai! $updated_count akun diperbaiki.</h3>";
    echo "<p>Sekarang loginlah menggunakan password biasa (Contoh: rahasia123).</p>";
} else {
    echo "<h3>👌 Semua data aman. Tidak ada yang perlu diubah.</h3>";
}
?>