<?php

require_once dirname(__DIR__) . '/config/database.php';

class Emprestimo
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
                e.id, e.livro_id, e.aluno_id,
                e.data_emprestimo, e.data_prevista_devolucao, e.data_devolucao,
                CASE
                    WHEN e.status = 'ativo' AND e.data_prevista_devolucao < CURDATE() THEN 'atrasado'
                    ELSE e.status
                END AS status,
                l.titulo AS livro_titulo,
                a.nome   AS aluno_nome
            FROM emprestimos e
            INNER JOIN livros l ON l.id = e.livro_id
            INNER JOIN alunos a ON a.id = e.aluno_id
            ORDER BY e.data_emprestimo DESC
        ");
        return $stmt->fetchAll();
    }

    public function findById(int $id): array|false
    {
        $stmt = $this->db->prepare("
            SELECT
                e.*,
                l.titulo AS livro_titulo,
                a.nome   AS aluno_nome
            FROM emprestimos e
            INNER JOIN livros l ON l.id = e.livro_id
            INNER JOIN alunos a ON a.id = e.aluno_id
            WHERE e.id = ?
        ");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    public function create(array $data): int
    {
        $this->db->beginTransaction();

        try {
            $stmt = $this->db->prepare("SELECT quantidade_disponivel FROM livros WHERE id = ? FOR UPDATE");
            $stmt->execute([$data['livro_id']]);
            $livro = $stmt->fetch();

            if (!$livro || $livro['quantidade_disponivel'] < 1) {
                throw new Exception('Não há exemplares disponíveis para este livro');
            }

            $dataEmprestimo = date('Y-m-d');
            $dataPrevista   = date('Y-m-d', strtotime('+14 days'));

            $stmt = $this->db->prepare("
                INSERT INTO emprestimos (livro_id, aluno_id, data_emprestimo, data_prevista_devolucao, status)
                VALUES (:livro_id, :aluno_id, :data_emprestimo, :data_prevista, 'ativo')
            ");
            $stmt->execute([
                ':livro_id'        => $data['livro_id'],
                ':aluno_id'        => $data['aluno_id'],
                ':data_emprestimo' => $dataEmprestimo,
                ':data_prevista'   => $dataPrevista,
            ]);
            $emprestimoId = (int) $this->db->lastInsertId();

            $stmt = $this->db->prepare("
                UPDATE livros SET quantidade_disponivel = quantidade_disponivel - 1 WHERE id = ?
            ");
            $stmt->execute([$data['livro_id']]);

            $this->db->commit();
            return $emprestimoId;

        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function devolver(int $id): bool
    {
        $emprestimo = $this->findById($id);

        if (!$emprestimo) {
            throw new Exception('Empréstimo não encontrado');
        }
        if ($emprestimo['status'] === 'devolvido') {
            throw new Exception('Este empréstimo já foi devolvido');
        }

        $this->db->beginTransaction();

        try {
            $stmt = $this->db->prepare("
                UPDATE emprestimos
                SET status = 'devolvido', data_devolucao = :data_devolucao
                WHERE id = :id
            ");
            $stmt->execute([
                ':data_devolucao' => date('Y-m-d'),
                ':id'             => $id,
            ]);

            $stmt = $this->db->prepare("
                UPDATE livros SET quantidade_disponivel = quantidade_disponivel + 1 WHERE id = ?
            ");
            $stmt->execute([$emprestimo['livro_id']]);

            $this->db->commit();
            return true;

        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM emprestimos WHERE id = ?");
        return $stmt->execute([$id]);
    }

    // ====== CONSULTAS ESPECIAIS ======

    public function livrosEmprestados(): array
    {
        $stmt = $this->db->query("
            SELECT
                e.id, e.data_emprestimo, e.data_prevista_devolucao, e.data_devolucao,
                CASE
                    WHEN e.status = 'ativo' AND e.data_prevista_devolucao < CURDATE() THEN 'atrasado'
                    ELSE e.status
                END AS status,
                l.titulo AS livro_titulo,
                a.nome   AS aluno_nome
            FROM emprestimos e
            INNER JOIN livros l ON l.id = e.livro_id
            INNER JOIN alunos a ON a.id = e.aluno_id
            WHERE e.status = 'ativo'
            ORDER BY e.data_prevista_devolucao ASC
        ");
        return $stmt->fetchAll();
    }

    public function livrosDisponiveis(): array
    {
        $stmt = $this->db->query("
            SELECT
                l.id, l.titulo, l.isbn, l.ano_publicacao,
                l.quantidade_total, l.quantidade_disponivel, l.foto_capa,
                au.nome AS autor_nome,
                e.nome  AS editora_nome
            FROM livros l
            LEFT JOIN autores   au ON au.id = l.autor_id
            LEFT JOIN editoras  e  ON e.id  = l.editora_id
            WHERE l.quantidade_disponivel > 0
            ORDER BY l.titulo ASC
        ");
        return $stmt->fetchAll();
    }

    public function alunosComEmprestimo(): array
    {
        $stmt = $this->db->query("
            SELECT
                a.id, a.nome, a.matricula, a.turma,
                COUNT(e.id) AS total_emprestimos_ativos,
                SUM(CASE WHEN e.data_prevista_devolucao < CURDATE() THEN 1 ELSE 0 END) AS tem_atraso
            FROM alunos a
            INNER JOIN emprestimos e ON e.aluno_id = a.id AND e.status = 'ativo'
            GROUP BY a.id, a.nome, a.matricula, a.turma
            ORDER BY a.nome ASC
        ");
        return $stmt->fetchAll();
    }

    public function dashboard(): array
    {
        $total_livros = (int) $this->db->query(
            "SELECT COALESCE(SUM(quantidade_total), 0) FROM livros"
        )->fetchColumn();

        $emprestimos_ativos = (int) $this->db->query(
            "SELECT COUNT(*) FROM emprestimos WHERE status = 'ativo'"
        )->fetchColumn();

        $devolucoes_atrasadas = (int) $this->db->query(
            "SELECT COUNT(*) FROM emprestimos WHERE status = 'ativo' AND data_prevista_devolucao < CURDATE()"
        )->fetchColumn();

        $total_alunos = (int) $this->db->query(
            "SELECT COUNT(*) FROM alunos"
        )->fetchColumn();

        $stmt = $this->db->query("
            SELECT
                e.id, e.data_emprestimo, e.data_prevista_devolucao,
                CASE
                    WHEN e.status = 'ativo' AND e.data_prevista_devolucao < CURDATE() THEN 'atrasado'
                    ELSE e.status
                END AS status,
                l.titulo AS livro_titulo,
                a.nome   AS aluno_nome
            FROM emprestimos e
            INNER JOIN livros l ON l.id = e.livro_id
            INNER JOIN alunos a ON a.id = e.aluno_id
            ORDER BY e.data_emprestimo DESC
            LIMIT 5
        ");
        $emprestimos_recentes = $stmt->fetchAll();

        return [
            'total_livros'         => $total_livros,
            'emprestimos_ativos'   => $emprestimos_ativos,
            'devolucoes_atrasadas' => $devolucoes_atrasadas,
            'total_alunos'         => $total_alunos,
            'emprestimos_recentes' => $emprestimos_recentes,
        ];
    }
}
