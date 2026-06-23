<?php
$senha = 'admin123';
$hash = password_hash($senha, PASSWORD_BCRYPT);
echo "Hash gerado: " . $hash . PHP_EOL;

$sql = "INSERT INTO usuarios (nome, email, senha) VALUES ('Administrador', 'admin@spa12.com', '$hash');";
echo "SQL: " . $sql . PHP_EOL;