<?php

require_once dirname(__DIR__) . '/config/database.php';

class Aluno
{
    private PDO $db;

    public function __construct()
    {
        $this->db = getConnection();
    }

    public function findAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM alunos ORDER BY nome ASC");
        return $stmt->fetchAll();
    }

    public function findById(int $id): array|false
    {
        $stmt = $this->db->prepare("SELECT * FROM alunos WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    public function findByMatricula(string $matricula): array|false
    {
        $stmt = $this->db->prepare("SELECT * FROM alunos WHERE matricula = ?");
        $stmt->execute([$matricula]);
        return $stmt->fetch();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare("
            INSERT INTO alunos (nome, matricula, turma, email, telefone)
            VALUES (:nome, :matricula, :turma, :email, :telefone)
        ");
        $stmt->execute([
            ':nome'      => $data['nome'],
            ':matricula' => $data['matricula'],
            ':turma'     => $data['turma'] ?? null,
            ':email'     => $data['email'] ?? null,
            ':telefone'  => $data['telefone'] ?? null,
        ]);
        return (int) $this->db->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $stmt = $this->db->prepare("
            UPDATE alunos
            SET nome = :nome, matricula = :matricula, turma = :turma, email = :email, telefone = :telefone
            WHERE id = :id
        ");
        return $stmt->execute([
            ':nome'      => $data['nome'],
            ':matricula' => $data['matricula'],
            ':turma'     => $data['turma'] ?? null,
            ':email'     => $data['email'] ?? null,
            ':telefone'  => $data['telefone'] ?? null,
            ':id'        => $id,
        ]);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM alunos WHERE id = ?");
        return $stmt->execute([$id]);
    }
}