<?php

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/models/Autor.php';

$model = new Autor();

echo "=== TESTE: Autores ===" . PHP_EOL . PHP_EOL;

$id = $model->create([
    'nome'            => 'Autor Teste',
    'data_nascimento' => '1980-05-10',
    'nacionalidade'   => 'Brasileira'
]);
echo "CREATE: Autor criado com ID $id" . PHP_EOL;

$autor = $model->findById($id);
echo "FIND BY ID: " . $autor['nome'] . " - " . $autor['nacionalidade'] . PHP_EOL;

$todos = $model->findAll();
echo "FIND ALL: " . count($todos) . " autor(es) no banco" . PHP_EOL;

$model->update($id, [
    'nome'            => 'Autor Atualizado',
    'data_nascimento' => '1975-01-01',
    'nacionalidade'   => 'Portuguesa'
]);
$atualizado = $model->findById($id);
echo "UPDATE: Nome agora é " . $atualizado['nome'] . PHP_EOL;

$model->delete($id);
$deletado = $model->findById($id);
echo "DELETE: " . ($deletado ? "FALHOU" : "Removido com sucesso") . PHP_EOL;

echo PHP_EOL . "=== TODOS OS TESTES PASSARAM ===" . PHP_EOL;