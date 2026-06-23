<?php 

require_once dirname(__DIR__) . '/models/Editora.php';
require_once dirname(__DIR__) . '/helpers/Response.php';

class EditoraController
{
  private Editora $model;

  public function __construct()
  {
    $this->model = new Editora();
  }

  public function index(): void
  {
    $editoras = $this->model->findAll();
    Response::success($editoras);
  }

  public function show(int $id): void
  {
    $editora = $this->model->findById($id);
    if (!$editora) {
      Response::error('Editora não encontrada', 404);
    }
    Response::success($editora);
  }

  public function store(): void
  {
    $data = json_decode(file_get_contents('php://input'), true);
    if (empty($data['nome'])) {
      Response::error('O campo nome é obrigatório');
    }
    $id = $this->model->create($data);
    Response::success(['id' => $id], 'Editora criada com sucesso', 201);
  }

  public function update(int $id): void
  {
    $data = json_decode(file_get_contents('php://input'), true);

    if (empty($data['nome'])) {
      Response::error('O campo nome é obrigatório');
    }
    if (!$this->model->findById($id)) {
      Response::error('Editora não encontrada', 404);
    }
    $this->model->update($id, $data);
    Response::success(null, 'Editora atualizada com sucesso');
  }

  public function destroy(int $id): void
  {
    if (!$this->model->findById($id)) {
      Response::error('Editora não encontrada', 404);
    }
    $this->model->delete($id);
    Response::success(null, 'Editora removida com sucesso');
  }

}