<?php
require_once 'config/database.php';

header('Content-Type: application/json');

try {
    $pdo = DatabaseConfig::getConnection();
    
    // Testar query
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM wp_usuarios");
    $result = $stmt->fetch();
    
    echo json_encode([
        'success' => true,
        'message' => 'Conexão OK!',
        'database' => 'u320952164_protocolo2',
        'usuarios_cadastrados' => $result['total']
    ], JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ], JSON_PRETTY_PRINT);
}
?>