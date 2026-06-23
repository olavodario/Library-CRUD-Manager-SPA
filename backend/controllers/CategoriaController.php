<?php

require_once dirname(__DIR__) . '/models/Categoria.php';
require_once dirname(__DIR__) . '/helpers/Response.php';

class CategoriaController
{
    private Categoria $model;

    public function __construct()
    {
        $this->model = new Categoria();
    }

    public function index(): void
    {
        $categorias = $this->model->findAll();
        Response::success($categorias);
    }

    public function show(int $id): void
    {
        $categoria = $this->model->findById($id);
        if (!$categoria) {
            Response::error('Categoria não encontrada', 404);
        }
        Response::success($categoria);
    }

    public function store(): void
    {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['nome'])) {
            Response::error('O campo nome é obrigatório');
        }

        $id = $this->model->create($data);
        Response::success(['id' => $id], 'Categoria criada com sucesso', 201);
    }

    public function update(int $id): void
    {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['nome'])) {
            Response::error('O campo nome é obrigatório');
        }

        if (!$this->model->findById($id)) {
            Response::error('Categoria não encontrada', 404);
        }

        $this->model->update($id, $data);
        Response::success(null, 'Categoria atualizada com sucesso');
    }

    public function destroy(int $id): void
    {
        if (!$this->model->findById($id)) {
            Response::error('Categoria não encontrada', 404);
        }

        $this->model->delete($id);
        Response::success(null, 'Categoria removida com sucesso');
    }
}