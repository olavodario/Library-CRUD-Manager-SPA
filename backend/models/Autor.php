<?php

require_once dirname(__DIR__) . '/config/database.php';

class Autor
{
    private PDO $db;

    public function __construct()
    {
        $this->db = getConnection();
    }

    public function findAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM autores ORDER BY nome ASC");
        return $stmt->fetchAll();
    }

    public function findById(int $id): array|false
    {
        $stmt = $this->db->prepare("SELECT * FROM autores WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare("
            INSERT INTO autores (nome, data_nascimento, nacionalidade)
            VALUES (:nome, :data_nascimento, :nacionalidade)
        ");
        $stmt->execute([
            ':nome'            => $data['nome'],
            ':data_nascimento' => $data['data_nascimento'] ?? null,
            ':nacionalidade'   => $data['nacionalidade'] ?? null,
        ]);
        return (int) $this->db->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $stmt = $this->db->prepare("
            UPDATE autores
            SET nome = :nome, data_nascimento = :data_nascimento, nacionalidade = :nacionalidade
            WHERE id = :id
        ");
        return $stmt->execute([
            ':nome'            => $data['nome'],
            ':data_nascimento' => $data['data_nascimento'] ?? null,
            ':nacionalidade'   => $data['nacionalidade'] ?? null,
            ':id'              => $id,
        ]);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM autores WHERE id = ?");
        return $stmt->execute([$id]);
    }
}