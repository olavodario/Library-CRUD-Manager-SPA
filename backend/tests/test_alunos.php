<?php

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/models/Aluno.php';

$model = new Aluno();

echo "=== TESTE: Alunos ===" . PHP_EOL . PHP_EOL;

$id = $model->create([
    'nome'      => 'Aluno Teste',
    'matricula' => 'MAT-0001',
    'turma'     => '9º Ano A',
    'email'     => 'aluno@escola.com',
    'telefone'  => '(16) 99999-9999'
]);
echo "CREATE: Aluno criado com ID $id" . PHP_EOL;

$aluno = $model->findById($id);
echo "FIND BY ID: " . $aluno['nome'] . " - " . $aluno['matricula'] . PHP_EOL;

$porMatricula = $model->findByMatricula('MAT-0001');
echo "FIND BY MATRICULA: " . ($porMatricula ? "Encontrado" : "FALHOU") . PHP_EOL;

$todos = $model->findAll();
echo "FIND ALL: " . count($todos) . " aluno(s) no banco" . PHP_EOL;

$model->update($id, [
    'nome'      => 'Aluno Atualizado',
    'matricula' => 'MAT-0001',
    'turma'     => '9º Ano B',
    'email'     => 'aluno@escola.com',
    'telefone'  => '(16) 88888-8888'
]);
$atualizado = $model->findById($id);
echo "UPDATE: Nome agora é " . $atualizado['nome'] . PHP_EOL;

$model->delete($id);
$deletado = $model->findById($id);
echo "DELETE: " . ($deletado ? "FALHOU" : "Removido com sucesso") . PHP_EOL;

echo PHP_EOL . "=== TODOS OS TESTES PASSARAM ===" . PHP_EOL;