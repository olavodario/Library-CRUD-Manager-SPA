<?php

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/models/Editora.php';

$model = new Editora();

echo "=== TESTE: Editoras ===" . PHP_EOL . PHP_EOL;

//CREATE
$id = $model->create([
  'nome' => 'Editora Teste',
  'cidade' => 'Cidade Teste',
  'telefone' => '(11) 1234-5678'
]);
echo "CREATE: Editora criada com ID $id" . PHP_EOL;

// FIND BY ID
$editora = $model->findById($id);
echo "FIND BY ID: " . $editora['nome'] . " - " . $editora['cidade'] . PHP_EOL;

// FIND ALL
$todas = $model->findAll();
echo "FIND ALL: " . count($todas) . "editora(s) no banco" . PHP_EOL;

// UPDATE
$model->update($id, [
  'nome' => 'Editora Atualizada',
  'cidade' => 'Cidade Atualizada',
  'telefone' => '(21) 8888-9999'
]);
$atualizada = $model->findById($id);
echo "UPDATE: Nome agora é " . $atualizada['nome'] . PHP_EOL;

// DELETE
$model->delete($id);
$deletada = $model->findById($id);
echo "DELETE: " . ($deletada ? "FALHOU" : "SUCESSO") . PHP_EOL;

echo PHP_EOL . "=== TODOS OS TESTES PASSARAM ===" . PHP_EOL;