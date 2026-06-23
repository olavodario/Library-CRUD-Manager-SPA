<?php

require_once dirname(__DIR__) . '/models/Autor.php';
require_once dirname(__DIR__) . '/helpers/Response.php';

class AutorController
{
    private Autor $model;

    public function __construct()
    {
        $this->model = new Autor();
    }

    public function index(): void
    {
        $autores = $this->model->findAll();
        Response::success($autores);
    }

    public function show(int $id): void
    {
        $autor = $this->model->findById($id);
        if (!$autor) {
            Response::error('Autor não encontrado', 404);
        }
        Response::success($autor);
    }

    public function store(): void
    {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['nome'])) {
            Response::error('O campo nome é obrigatório');
        }

        $id = $this->model->create($data);
        Response::success(['id' => $id], 'Autor criado com sucesso', 201);
    }

    public function update(int $id): void
    {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['nome'])) {
            Response::error('O campo nome é obrigatório');
        }

        if (!$this->model->findById($id)) {
            Response::error('Autor não encontrado', 404);
        }

        $this->model->update($id, $data);
        Response::success(null, 'Autor atualizado com sucesso');
    }

    public function destroy(int $id): void
    {
        if (!$this->model->findById($id)) {
            Response::error('Autor não encontrado', 404);
        }

        $this->model->delete($id);
        Response::success(null, 'Autor removido com sucesso');
    }
}