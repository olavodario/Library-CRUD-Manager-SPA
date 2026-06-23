<?php

require_once dirname(__DIR__) . '/models/Usuario.php';
require_once dirname(__DIR__) . '/helpers/Response.php';

class AuthController
{
    private Usuario $model;

    public function __construct()
    {
        $this->model = new Usuario();
    }

    public function login(): void
    {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['email']) || empty($data['senha'])) {
            Response::error('Email e senha são obrigatórios');
        }

        $usuario = $this->model->findByEmail($data['email']);

        if (!$usuario || !password_verify($data['senha'], $usuario['senha'])) {
            Response::error('Email ou senha incorretos', 401);
        }

        $token = bin2hex(random_bytes(32));

        $_SESSION['token']      = $token;
        $_SESSION['usuario_id'] = $usuario['id'];
        $_SESSION['nome']       = $usuario['nome'];

        Response::success([
            'token' => $token,
            'nome'  => $usuario['nome'],
            'email' => $usuario['email'],
        ], 'Login realizado com sucesso');
    }

    public function logout(): void
    {
        session_destroy();
        Response::success(null, 'Logout realizado com sucesso');
    }

    public function me(): void
    {
        if (empty($_SESSION['usuario_id'])) {
            Response::error('Não autenticado', 401);
        }
        Response::success(['nome' => $_SESSION['nome']]);
    }
}
