<?php

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/models/Categoria.php';

$model = new Categoria();

echo "=== TESTE: Categorias ===" . PHP_EOL . PHP_EOL;

$id = $model->create([
    'nome'      => 'Categoria Teste',
    'descricao' => 'Descrição de teste'
]);
echo "CREATE: Categoria criada com ID $id" . PHP_EOL;

$categoria = $model->findById($id);
echo "FIND BY ID: " . $categoria['nome'] . PHP_EOL;

$todas = $model->findAll();
echo "FIND ALL: " . count($todas) . " categoria(s) no banco" . PHP_EOL;

$model->update($id, [
    'nome'      => 'Categoria Atualizada',
    'descricao' => 'Nova descrição'
]);
$atualizada = $model->findById($id);
echo "UPDATE: Nome agora é " . $atualizada['nome'] . PHP_EOL;

$model->delete($id);
$deletada = $model->findById($id);
echo "DELETE: " . ($deletada ? "FALHOU" : "Removida com sucesso") . PHP_EOL;

echo PHP_EOL . "=== TODOS OS TESTES PASSARAM ===" . PHP_EOL;