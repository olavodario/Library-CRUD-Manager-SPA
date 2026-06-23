<?php

session_start();

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/Response.php';

// Trata preflight CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Allow-Origin: http://localhost:5173');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Access-Control-Allow-Credentials: true');
    exit;
}

$resource = $_GET['resource'] ?? null;
$id       = $_GET['id']       ?? null;
$action   = $_GET['action']   ?? null;
$method   = $_SERVER['REQUEST_METHOD'];

switch ($resource) {
    case 'editoras':
        require_once __DIR__ . '/controllers/EditoraController.php';
        $controller = new EditoraController();
        break;
    case 'autores':
        require_once __DIR__ . '/controllers/AutorController.php';
        $controller = new AutorController();
        break;
    case 'categorias':
        require_once __DIR__ . '/controllers/CategoriaController.php';
        $controller = new CategoriaController();
        break;
    case 'livros':
        require_once __DIR__ . '/controllers/LivroController.php';
        $controller = new LivroController();
        break;
    case 'alunos':
        require_once __DIR__ . '/controllers/AlunoController.php';
        $controller = new AlunoController();
        break;
    case 'emprestimos':
        require_once __DIR__ . '/controllers/EmprestimoController.php';
        $controller = new EmprestimoController();
        break;
    case 'auth':
        require_once __DIR__ . '/controllers/AuthController.php';
        $controller = new AuthController();
        break;
    default:
        Response::error('Recurso não encontrado', 404);
}

// Ações especiais (consultas, auth, devolução)
if ($action) {
    switch ($action) {
        case 'devolver':
            $controller->devolver((int)$id);
            exit;
        case 'livros-emprestados':
            $controller->livrosEmprestados();
            exit;
        case 'livros-disponiveis':
            $controller->livrosDisponiveis();
            exit;
        case 'alunos-com-emprestimo':
            $controller->alunosComEmprestimo();
            exit;
        case 'dashboard':
            $controller->dashboard();
            exit;
        case 'login':
            $controller->login();
            exit;
        case 'logout':
            $controller->logout();
            exit;
        case 'me':
            $controller->me();
            exit;
        default:
            Response::error('Ação não encontrada', 404);
    }
}

switch ($method) {
    case 'GET':
        $id ? $controller->show((int)$id) : $controller->index();
        break;
    case 'POST':
        $controller->store();
        break;
    case 'PUT':
        $controller->update((int)$id);
        break;
    case 'DELETE':
        $controller->destroy((int)$id);
        break;
    default:
        Response::error('Método não permitido', 405);
}
