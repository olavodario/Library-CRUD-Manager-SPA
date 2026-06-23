<?php

require_once dirname(__DIR__) . '/config/database.php';

class Categoria
{
    private PDO $db;

    public function __construct()
    {
        $this->db = getConnection();
    }

    public function findAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM categorias ORDER BY nome ASC");
        return $stmt->fetchAll();
    }

    public function findById(int $id): array|false
    {
        $stmt = $this->db->prepare("SELECT * FROM categorias WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare("
            INSERT INTO categorias (nome, descricao)
            VALUES (:nome, :descricao)
        ");
        $stmt->execute([
            ':nome'     => $data['nome'],
            ':descricao' => $data['descricao'] ?? null,
        ]);
        return (int) $this->db->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $stmt = $this->db->prepare("
            UPDATE categorias
            SET nome = :nome, descricao = :descricao
            WHERE id = :id
        ");
        return $stmt->execute([
            ':nome'      => $data['nome'],
            ':descricao' => $data['descricao'] ?? null,
            ':id'        => $id,
        ]);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM categorias WHERE id = ?");
        return $stmt->execute([$id]);
    }
}