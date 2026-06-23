<?php
require_once dirname(__DIR__) . '/config/database.php';

$pdo = getConnection();

echo "=== TESTE: Conexao com o Banco de Dados ===" . PHP_EOL . PHP_EOL;
echo json_encode(['success' => true, 'message' => 'Conexao OK!']) . PHP_EOL;