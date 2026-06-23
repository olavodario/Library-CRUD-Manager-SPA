<?php

require_once dirname(__DIR__) . '/models/Aluno.php';
require_once dirname(__DIR__) . '/helpers/Response.php';

class AlunoController
{
    private Aluno $model;

    public function __construct()
    {
        $this->model = new Aluno();
    }

    public function index(): void
    {
        $alunos = $this->model->findAll();
        Response::success($alunos);
    }

    public function show(int $id): void
    {
        $aluno = $this->model->findById($id);
        if (!$aluno) {
            Response::error('Aluno não encontrado', 404);
        }
        Response::success($aluno);
    }

    public function store(): void
    {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['nome'])) {
            Response::error('O campo nome é obrigatório');
        }
        if (empty($data['matricula'])) {
            Response::error('O campo matrícula é obrigatório');
        }
        if ($this->model->findByMatricula($data['matricula'])) {
            Response::error('Esta matrícula já está cadastrada');
        }

        $id = $this->model->create($data);
        Response::success(['id' => $id], 'Aluno criado com sucesso', 201);
    }

    public function update(int $id): void
    {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['nome'])) {
            Response::error('O campo nome é obrigatório');
        }
        if (empty($data['matricula'])) {
            Response::error('O campo matrícula é obrigatório');
        }

        $existente = $this->model->findByMatricula($data['matricula']);
        if ($existente && $existente['id'] !== $id) {
            Response::error('Esta matrícula já está cadastrada em outro aluno');
        }

        if (!$this->model->findById($id)) {
            Response::error('Aluno não encontrado', 404);
        }

        $this->model->update($id, $data);
        Response::success(null, 'Aluno atualizado com sucesso');
    }

    public function destroy(int $id): void
    {
        if (!$this->model->findById($id)) {
            Response::error('Aluno não encontrado', 404);
        }

        $this->model->delete($id);
        Response::success(null, 'Aluno removido com sucesso');
    }
}