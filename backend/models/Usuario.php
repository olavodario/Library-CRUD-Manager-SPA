<?php

require_once dirname(__DIR__) . '/config/database.php';

class Usuario
{
    private PDO $db;

    public function __construct()
    {
        $this->db = getConnection();
    }

    public function findByEmail(string $email): array|false
    {
        $stmt = $this->db->prepare("SELECT * FROM usuarios WHERE email = ?");
        $stmt->execute([$email]);
        return $stmt->fetch();
    }
}

