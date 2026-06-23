<?php

require_once dirname(__DIR__) . '/models/Livro.php';
require_once dirname(__DIR__) . '/helpers/Response.php';

class LivroController
{
    private Livro $model;

    public function __construct()
    {
        $this->model = new Livro();
    }

    public function index(): void
    {
        $livros = $this->model->findAll();
        Response::success($livros);
    }

    public function show(int $id): void
    {
        $livro = $this->model->findById($id);
        if (!$livro) {
            Response::error('Livro não encontrado', 404);
        }
        Response::success($livro);
    }

    public function store(): void
    {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['titulo'])) {
            Response::error('O campo título é obrigatório');
        }
        if (empty($data['autor_id'])) {
            Response::error('O campo autor é obrigatório');
        }
        if (empty($data['editora_id'])) {
            Response::error('O campo editora é obrigatório');
        }
        if (empty($data['quantidade_total']) || $data['quantidade_total'] < 1) {
            Response::error('A quantidade total deve ser maior que zero');
        }

        $id = $this->model->create($data);
        Response::success(['id' => $id], 'Livro criado com sucesso', 201);
    }

    public function update(int $id): void
    {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['titulo'])) {
            Response::error('O campo título é obrigatório');
        }
        if (empty($data['autor_id'])) {
            Response::error('O campo autor é obrigatório');
        }
        if (empty($data['editora_id'])) {
            Response::error('O campo editora é obrigatório');
        }

        if (!$this->model->findById($id)) {
            Response::error('Livro não encontrado', 404);
        }

        $this->model->update($id, $data);
        Response::success(null, 'Livro atualizado com sucesso');
    }

    public function destroy(int $id): void
    {
        if (!$this->model->findById($id)) {
            Response::error('Livro não encontrado', 404);
        }

        $this->model->delete($id);
        Response::success(null, 'Livro removido com sucesso');
    }
}