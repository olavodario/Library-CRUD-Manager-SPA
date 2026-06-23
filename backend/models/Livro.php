<?php

require_once dirname(__DIR__) . '/config/database.php';

class Livro
{
    private PDO $db;

    public function __construct()
    {
        $this->db = getConnection();
    }

    public function findAll(): array
    {
        $stmt = $this->db->query("
            SELECT
                l.*,
                a.nome AS autor_nome,
                e.nome AS editora_nome
            FROM livros l
            INNER JOIN autores a  ON a.id = l.autor_id
            INNER JOIN editoras e ON e.id = l.editora_id
            ORDER BY l.titulo ASC
        ");
        $livros = $stmt->fetchAll();

        foreach ($livros as &$livro) {
            $livro['categorias'] = $this->findCategorias($livro['id']);
        }

        return $livros;
    }

    public function findById(int $id): array|false
    {
        $stmt = $this->db->prepare("
            SELECT
                l.*,
                a.nome AS autor_nome,
                e.nome AS editora_nome
            FROM livros l
            INNER JOIN autores a  ON a.id = l.autor_id
            INNER JOIN editoras e ON e.id = l.editora_id
            WHERE l.id = ?
        ");
        $stmt->execute([$id]);
        $livro = $stmt->fetch();

        if ($livro) {
            $livro['categorias'] = $this->findCategorias($id);
        }

        return $livro;
    }

    private function findCategorias(int $livroId): array
    {
        $stmt = $this->db->prepare("
            SELECT c.id, c.nome
            FROM categorias c
            INNER JOIN livro_categoria lc ON lc.categoria_id = c.id
            WHERE lc.livro_id = ?
        ");
        $stmt->execute([$livroId]);
        return $stmt->fetchAll();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare("
            INSERT INTO livros
                (titulo, isbn, ano_publicacao, quantidade_total, quantidade_disponivel, foto_capa, autor_id, editora_id)
            VALUES
                (:titulo, :isbn, :ano_publicacao, :quantidade_total, :quantidade_disponivel, :foto_capa, :autor_id, :editora_id)
        ");
        $stmt->execute([
            ':titulo'                => $data['titulo'],
            ':isbn'                  => $data['isbn'] ?? null,
            ':ano_publicacao'        => $data['ano_publicacao'] ?? null,
            ':quantidade_total'      => $data['quantidade_total'],
            ':quantidade_disponivel' => $data['quantidade_total'], // nasce igual ao total
            ':foto_capa'             => $data['foto_capa'] ?? null,
            ':autor_id'              => $data['autor_id'],
            ':editora_id'            => $data['editora_id'],
        ]);

        $livroId = (int) $this->db->lastInsertId();

        if (!empty($data['categorias'])) {
            $this->syncCategorias($livroId, $data['categorias']);
        }

        return $livroId;
    }

    public function update(int $id, array $data): bool
    {
        $stmt = $this->db->prepare("
            UPDATE livros
            SET
                titulo = :titulo,
                isbn = :isbn,
                ano_publicacao = :ano_publicacao,
                quantidade_total = :quantidade_total,
                quantidade_disponivel = :quantidade_disponivel,
                foto_capa = :foto_capa,
                autor_id = :autor_id,
                editora_id = :editora_id
            WHERE id = :id
        ");
        $resultado = $stmt->execute([
            ':titulo'                => $data['titulo'],
            ':isbn'                  => $data['isbn'] ?? null,
            ':ano_publicacao'        => $data['ano_publicacao'] ?? null,
            ':quantidade_total'      => $data['quantidade_total'],
            ':quantidade_disponivel' => $data['quantidade_total'], // recalcula igual ao total
            ':foto_capa'             => $data['foto_capa'] ?? null,
            ':autor_id'              => $data['autor_id'],
            ':editora_id'            => $data['editora_id'],
            ':id'                    => $id,
        ]);

        if (isset($data['categorias'])) {
            $this->syncCategorias($id, $data['categorias']);
        }

        return $resultado;
    }

    private function syncCategorias(int $livroId, array $categoriaIds): void
    {
        $stmt = $this->db->prepare("DELETE FROM livro_categoria WHERE livro_id = ?");
        $stmt->execute([$livroId]);

        $stmt = $this->db->prepare("
            INSERT INTO livro_categoria (livro_id, categoria_id) VALUES (?, ?)
        ");
        foreach ($categoriaIds as $categoriaId) {
            $stmt->execute([$livroId, $categoriaId]);
        }
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM livros WHERE id = ?");
        return $stmt->execute([$id]);
    }
}