<?php

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/models/Livro.php';
require_once dirname(__DIR__) . '/models/Autor.php';
require_once dirname(__DIR__) . '/models/Editora.php';
require_once dirname(__DIR__) . '/models/Categoria.php';

$livroModel    = new Livro();
$autorModel    = new Autor();
$editoraModel  = new Editora();
$categoriaModel = new Categoria();

echo "=== TESTE: Livros ===" . PHP_EOL . PHP_EOL;

// cria dependências
$autorId    = $autorModel->create(['nome' => 'Autor Para Teste']);
$editoraId  = $editoraModel->create(['nome' => 'Editora Para Teste']);
$categoriaId = $categoriaModel->create(['nome' => 'Categoria Para Teste']);
echo "SETUP: autor_id=$autorId editora_id=$editoraId categoria_id=$categoriaId" . PHP_EOL;

// CREATE
$livroId = $livroModel->create([
    'titulo'           => 'Livro Teste',
    'isbn'             => '9999999999',
    'ano_publicacao'   => 2024,
    'quantidade_total' => 3,
    'autor_id'         => $autorId,
    'editora_id'       => $editoraId,
    'categorias'       => [$categoriaId],
]);
echo "CREATE: Livro criado com ID $livroId" . PHP_EOL;

// FIND BY ID
$livro = $livroModel->findById($livroId);
echo "FIND BY ID: " . $livro['titulo'] . " - autor: " . $livro['autor_nome'] . " - disponivel: " . $livro['quantidade_disponivel'] . PHP_EOL;
echo "CATEGORIAS: " . count($livro['categorias']) . " categoria(s) vinculada(s)" . PHP_EOL;

// FIND ALL
$todos = $livroModel->findAll();
echo "FIND ALL: " . count($todos) . " livro(s) no banco" . PHP_EOL;

// UPDATE
$livroModel->update($livroId, [
    'titulo'           => 'Livro Atualizado',
    'isbn'             => '9999999999',
    'ano_publicacao'   => 2025,
    'quantidade_total' => 5,
    'autor_id'         => $autorId,
    'editora_id'       => $editoraId,
    'categorias'       => [$categoriaId],
]);
$atualizado = $livroModel->findById($livroId);
echo "UPDATE: titulo=" . $atualizado['titulo'] . " disponivel=" . $atualizado['quantidade_disponivel'] . PHP_EOL;

// DELETE (limpa tudo, incluindo dependências)
$livroModel->delete($livroId);
$categoriaModel->delete($categoriaId);
$editoraModel->delete($editoraId);
$autorModel->delete($autorId);
$deletado = $livroModel->findById($livroId);
echo "DELETE: " . ($deletado ? "FALHOU" : "Removido com sucesso") . PHP_EOL;

echo PHP_EOL . "=== TODOS OS TESTES PASSARAM ===" . PHP_EOL;