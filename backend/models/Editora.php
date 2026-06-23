<?php

require_once dirname(__DIR__) . '/config/database.php';

class Editora
{
  private PDO $db;

  public function __construct()
  {
    $this->db = getConnection();
  }

  public function findAll(): array
  {
    $stmt = $this->db->query('SELECT * FROM editoras ORDER BY nome ASC');
    return $stmt->fetchAll();
  }

  #RESURCE
  public function findById(int $id): array|false
  {
    $stmt = $this->db->prepare('SELECT * FROM editoras WHERE id = ?');
    $stmt->execute([$id]);
    return $stmt->fetch();
  }

  #CREATE
  public function create(array $data): int {
    $stmt = $this->db->prepare("
      INSERT INTO editoras (nome, cidade, telefone)
      VALUES (:nome, :cidade, :telefone)
    ");
    $stmt->execute([
      ':nome' => $data['nome'],
      ':cidade' => $data['cidade'] ?? null,
      ':telefone' => $data['telefone'] ?? null
    ]);
    return $this->db->lastInsertId();
  }

  #UPDATE

  public function update(int $id, array $data): bool {
    $stmt = $this->db->prepare("
      UPDATE editoras
      SET nome = :nome, cidade = :cidade, telefone = :telefone
      WHERE id = :id
    ");
    return $stmt->execute([
      ':id' => $id,
      ':nome' => $data['nome'],
      ':cidade' => $data['cidade'] ?? null,
      ':telefone' => $data['telefone'] ?? null
    ]);
  }


  #DELETE

  public function delete(int $id): bool {
    $stmt = $this->db->prepare('DELETE FROM editoras WHERE id = ?');
    return $stmt->execute([$id]);
  }



}