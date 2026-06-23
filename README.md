# SPA12 — Sistema de Biblioteca Escolar

Sistema de gerenciamento de biblioteca desenvolvido como projeto do Curso Técnico de Informática (ETEC).

**Backend:** PHP puro + PDO | **Banco de dados:** MariaDB (XAMPP) | **Frontend:** React 18 + Vite 5 + Tailwind CSS 3

---

## Pré-requisitos

| Ferramenta | Versão mínima | Download |
|---|---|---|
| XAMPP | 8.x | [apachefriends.org](https://www.apachefriends.org) |
| Node.js | 18.x | [nodejs.org](https://nodejs.org) |

---

## Instalação e inicialização

### 1. Posicionar o projeto

O projeto deve estar em:

```
C:\xampp\htdocs\projetos\spa12\
```

Estrutura esperada:

```
spa12/
├── backend/
│   ├── config/
│   │   ├── database.php
│   │   └── spa12.sql       ← script do banco de dados
│   ├── controllers/
│   ├── models/
│   ├── helpers/
│   └── index.php
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
└── README.md
```

### 2. Iniciar o XAMPP

Abra o **XAMPP Control Panel** e clique em **Start** para:

- **Apache**
- **MySQL**

### 3. Criar o banco de dados

1. Acesse o phpMyAdmin em: `http://localhost/phpmyadmin`
2. Clique em **Novo** (na barra lateral esquerda)
3. Crie um banco chamado **`spa12`** com charset `utf8mb4_unicode_ci`
4. Selecione o banco `spa12` recém-criado
5. Clique na aba **SQL**
6. Copie e cole o conteúdo do arquivo `backend/config/spa12.sql` e execute

Ou, pela linha de comando (dentro do XAMPP):

```bash
mysql -u root -e "source C:/xampp/htdocs/projetos/spa12/backend/config/spa12.sql"
```

### 4. Verificar configuração do banco

O arquivo `backend/config/database.php` já vem configurado para o XAMPP padrão:

```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'spa12');
define('DB_USER', 'root');
define('DB_PASS', '');      // senha em branco — padrão do XAMPP
```

Se você alterou a senha do MySQL no XAMPP, edite o campo `DB_PASS`.

### 5. Instalar dependências do frontend

Abra um terminal na pasta do projeto e execute:

```bash
cd frontend
npm install
```

### 6. Iniciar o servidor de desenvolvimento

Ainda dentro da pasta `frontend`:

```bash
npm run dev
```

O terminal exibirá:

```
  VITE v5.x.x  ready in ...ms

  ➜  Local:   http://localhost:5173/
```

---

## Acessando o sistema

| URL | Descrição |
|---|---|
| `http://localhost:5173` | Frontend (interface do sistema) |
| `http://localhost/projetos/spa12/backend/index.php` | API backend |

### Login padrão

| Campo | Valor |
|---|---|
| E-mail | `admin@spa12.com` |
| Senha | `admin123` |

---

## Funcionalidades

### Módulos CRUD
| Módulo | Descrição |
|---|---|
| **Livros** | Cadastro com ISBN, capa via Open Library API, categorias múltiplas |
| **Autores** | Nome, data de nascimento, nacionalidade |
| **Editoras** | Nome, cidade, telefone |
| **Categorias** | Nome e descrição |
| **Alunos** | Matrícula, turma, e-mail, telefone |
| **Empréstimos** | Registro de empréstimo e devolução com prazo de 14 dias |

Todas as páginas possuem **barra de busca com filtro por campo** e botões **Buscar** / **Carregar Todos**.

### Painel (Dashboard)
- Total de livros, empréstimos ativos, devoluções em atraso e total de alunos
- Tabela dos 5 empréstimos mais recentes

### Catálogo
- Busca geral pelo acervo com filtro de disponibilidade
- Exibe capa, autor, editora, categorias e status (Disponível / Todos emprestados)

### Status automático de atraso
O sistema detecta empréstimos **atrasados automaticamente** comparando a data prevista de devolução com a data atual — sem necessidade de atualização manual no banco.

### Tema escuro
Clique no ícone de lua/sol na barra de navegação para alternar entre tema claro e escuro. A preferência é salva no navegador.

---

## Estrutura das tabelas

```
editoras        — id, nome, cidade, telefone
autores         — id, nome, data_nascimento, nacionalidade
categorias      — id, nome, descricao
livros          — id, titulo, isbn, ano_publicacao, quantidade_total,
                   quantidade_disponivel, foto_capa, autor_id, editora_id
livro_categoria — livro_id, categoria_id  (N:N)
alunos          — id, nome, matricula, turma, email, telefone
emprestimos     — id, livro_id, aluno_id, data_emprestimo,
                   data_prevista_devolucao, data_devolucao, status
```

---

## Solução de problemas

**Tela branca ou erro de rede no frontend**
- Verifique se o Apache está rodando no XAMPP
- Confirme que o frontend está acessando `http://localhost:5173`

**Erro "Banco de dados não encontrado"**
- Verifique se o MySQL está rodando no XAMPP
- Confirme que o banco `spa12` foi criado e o script SQL foi importado

**`npm install` falha**
- Verifique se o Node.js está instalado: `node -v`
- Delete a pasta `frontend/node_modules` e execute `npm install` novamente

**Login não funciona / sessão não mantida**
- O backend usa sessões PHP. Certifique-se de que o Apache está ativo e que a URL do backend está acessível em `http://localhost/projetos/spa12/backend/index.php`

---

## Tecnologias utilizadas

- **PHP 8** — API REST sem framework, com PDO e sessões nativas
- **MariaDB** — banco relacional via XAMPP
- **React 18** — interface com hooks e React Router DOM v6
- **Vite 5** — bundler e servidor de desenvolvimento
- **Tailwind CSS 3** — estilização utilitária com suporte a tema escuro
- **Axios** — requisições HTTP com suporte a cookies de sessão
- **Open Library Covers API** — busca de capas de livros pelo ISBN
