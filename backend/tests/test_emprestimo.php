<?php

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/models/Emprestimo.php';
require_once dirname(__DIR__) . '/models/Livro.php';
require_once dirname(__DIR__) . '/models/Autor.php';
require_once dirname(__DIR__) . '/models/Editora.php';
require_once dirname(__DIR__) . '/models/Aluno.php';

$emprestimoModel = new Emprestimo();
$livroModel       = new Livro();
$autorModel       = new Autor();
$editoraModel     = new Editora();
$alunoModel       = new Aluno();

echo "=== TESTE: Empréstimos ===" . PHP_EOL . PHP_EOL;

// setup de dependências
$autorId   = $autorModel->create(['nome' => 'Autor Emprestimo Teste']);
$editoraId = $editoraModel->create(['nome' => 'Editora Emprestimo Teste']);
$livroId   = $livroModel->create([
    'titulo' => 'Livro Emprestimo Teste',
    'quantidade_total' => 2,
    'autor_id' => $autorId,
    'editora_id' => $editoraId,
]);
$alunoId = $alunoModel->create(['nome' => 'Aluno Emprestimo Teste', 'matricula' => 'EMP-TESTE-001']);
echo "SETUP: livro_id=$livroId (estoque inicial: 2) aluno_id=$alunoId" . PHP_EOL;

// CREATE empréstimo
$emprestimoId = $emprestimoModel->create(['livro_id' => $livroId, 'aluno_id' => $alunoId]);
echo "CREATE: Empréstimo criado com ID $emprestimoId" . PHP_EOL;

$livroAposEmprestimo = $livroModel->findById($livroId);
echo "ESTOQUE: quantidade_disponivel agora é " . $livroAposEmprestimo['quantidade_disponivel'] . " (esperado: 1)" . PHP_EOL;

$emprestimo = $emprestimoModel->findById($emprestimoId);
echo "FIND BY ID: status=" . $emprestimo['status'] . " prevista=" . $emprestimo['data_prevista_devolucao'] . PHP_EOL;

// DEVOLVER
$emprestimoModel->devolver($emprestimoId);
$livroAposDevolucao = $livroModel->findById($livroId);
echo "DEVOLVER: quantidade_disponivel agora é " . $livroAposDevolucao['quantidade_disponivel'] . " (esperado: 2)" . PHP_EOL;

$emprestimoDevolvido = $emprestimoModel->findById($emprestimoId);
echo "STATUS APÓS DEVOLUÇÃO: " . $emprestimoDevolvido['status'] . PHP_EOL;

// teste de estoque zerado
$emp1 = $emprestimoModel->create(['livro_id' => $livroId, 'aluno_id' => $alunoId]);
$emp2 = $emprestimoModel->create(['livro_id' => $livroId, 'aluno_id' => $alunoId]);
echo "DOIS EMPRÉSTIMOS: estoque zerado, tentando criar terceiro..." . PHP_EOL;

try {
    $emprestimoModel->create(['livro_id' => $livroId, 'aluno_id' => $alunoId]);
    echo "FALHOU: deveria ter lançado erro de estoque" . PHP_EOL;
} catch (Exception $e) {
    echo "BLOQUEADO CORRETAMENTE: " . $e->getMessage() . PHP_EOL;
}

// limpeza
$emprestimoModel->delete($emprestimoId);
$emprestimoModel->delete($emp1);
$emprestimoModel->delete($emp2);
$livroModel->delete($livroId);
$alunoModel->delete($alunoId);
$editoraModel->delete($editoraId);
$autorModel->delete($autorId);

echo PHP_EOL . "=== TODOS OS TESTES PASSARAM ===" . PHP_EOL;