import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Navbar from './components/Navbar.jsx'
import LoginPage from './pages/login/LoginPage.jsx'
import PainelPage from './pages/painel/PainelPage.jsx'
import EditorasPage from './pages/editoras/EditorasPage.jsx'
import AutoresPage from './pages/autores/AutoresPage.jsx'
import CategoriasPage from './pages/categorias/CategoriasPage.jsx'
import LivrosPage from './pages/livros/LivrosPage.jsx'
import AlunosPage from './pages/alunos/AlunosPage.jsx'
import EmprestimosPage from './pages/emprestimos/EmprestimosPage.jsx'
import LivrosEmprestadosPage from './pages/consultas/LivrosEmprestadosPage.jsx'
import LivrosDisponiveisPage from './pages/consultas/LivrosDisponiveisPage.jsx'
import AlunosComEmprestimoPage from './pages/consultas/AlunosComEmprestimoPage.jsx'
import HistoricoPage from './pages/consultas/HistoricoPage.jsx'
import CatalogoPage from './pages/catalogo/CatalogoPage.jsx'

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#f8f9ff]">
      <Navbar />
      <main className="max-w-[1280px] mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  )
}

function Protegida({ children }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/painel" replace />} />

      <Route path="/painel"      element={<Protegida><PainelPage /></Protegida>} />
      <Route path="/livros"      element={<Protegida><LivrosPage /></Protegida>} />
      <Route path="/autores"     element={<Protegida><AutoresPage /></Protegida>} />
      <Route path="/editoras"    element={<Protegida><EditorasPage /></Protegida>} />
      <Route path="/categorias"  element={<Protegida><CategoriasPage /></Protegida>} />
      <Route path="/alunos"      element={<Protegida><AlunosPage /></Protegida>} />
      <Route path="/emprestimos" element={<Protegida><EmprestimosPage /></Protegida>} />

      <Route path="/consultas/livros-emprestados" element={<Protegida><LivrosEmprestadosPage /></Protegida>} />
      <Route path="/consultas/livros-disponiveis" element={<Protegida><LivrosDisponiveisPage /></Protegida>} />
      <Route path="/consultas/alunos-emprestimos" element={<Protegida><AlunosComEmprestimoPage /></Protegida>} />
      <Route path="/consultas/historico"          element={<Protegida><HistoricoPage /></Protegida>} />
      <Route path="/catalogo"                     element={<Protegida><CatalogoPage /></Protegida>} />
    </Routes>
  )
}

export default App
