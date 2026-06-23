<?php

require_once dirname(__DIR__) . '/models/Emprestimo.php';
require_once dirname(__DIR__) . '/helpers/Response.php';

class EmprestimoController
{
    private Emprestimo $model;

    public function __construct()
    {
        $this->model = new Emprestimo();
    }

    public function index(): void
    {
        Response::success($this->model->findAll());
    }

    public function show(int $id): void
    {
        $emprestimo = $this->model->findById($id);
        if (!$emprestimo) {
            Response::error('Empréstimo não encontrado', 404);
        }
        Response::success($emprestimo);
    }

    public function store(): void
    {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['livro_id'])) {
            Response::error('O campo livro é obrigatório');
        }
        if (empty($data['aluno_id'])) {
            Response::error('O campo aluno é obrigatório');
        }

        try {
            $id = $this->model->create($data);
            Response::success(['id' => $id], 'Empréstimo registrado com sucesso', 201);
        } catch (Exception $e) {
            Response::error($e->getMessage());
        }
    }

    public function devolver(int $id): void
    {
        try {
            $this->model->devolver($id);
            Response::success(null, 'Devolução registrada com sucesso');
        } catch (Exception $e) {
            Response::error($e->getMessage());
        }
    }

    public function destroy(int $id): void
    {
        if (!$this->model->findById($id)) {
            Response::error('Empréstimo não encontrado', 404);
        }
        $this->model->delete($id);
        Response::success(null, 'Empréstimo removido com sucesso');
    }

    // ====== CONSULTAS ======

    public function livrosEmprestados(): void
    {
        Response::success($this->model->livrosEmprestados());
    }

    public function livrosDisponiveis(): void
    {
        Response::success($this->model->livrosDisponiveis());
    }

    public function alunosComEmprestimo(): void
    {
        Response::success($this->model->alunosComEmprestimo());
    }

    public function dashboard(): void
    {
        Response::success($this->model->dashboard());
    }
}
