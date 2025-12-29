<?php
include_once 'config/database.php';
$database = new Database();
$db = $database->getConnection();

echo "<h2>Fixing Passwords...</h2>";
$stmt = $db->prepare("SELECT id, password, name FROM employees");
$stmt->execute();

while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    // Jika belum hash (panjang < 60)
    if (strlen($row['password']) < 60) {
        $newHash = password_hash($row['password'], PASSWORD_BCRYPT);
        $upd = $db->prepare("UPDATE employees SET password = ? WHERE id = ?");
        $upd->execute([$newHash, $row['id']]);
        echo "✅ {$row['name']} updated.<br>";
    }
}
echo "Done.";
?>