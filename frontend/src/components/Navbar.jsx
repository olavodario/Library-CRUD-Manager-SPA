import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../hooks/useTheme'

const mainLinks = [
  { to: '/painel',      label: 'Painel' },
  { to: '/livros',      label: 'Livros' },
  { to: '/autores',     label: 'Autores' },
  { to: '/editoras',    label: 'Editoras' },
  { to: '/categorias',  label: 'Categorias' },
  { to: '/alunos',      label: 'Alunos' },
  { to: '/emprestimos', label: 'Empréstimos' },
]


function Navbar() {
  const { usuario, logout } = useAuth()
  const { dark, toggle: toggleTheme } = useTheme()
  const navigate = useNavigate()

  const inicial = usuario?.nome ? usuario.nome.charAt(0).toUpperCase() : '?'

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const linkBase = 'px-3 py-2 rounded text-sm font-medium whitespace-nowrap transition-colors '
  const linkAtivo = 'bg-white/20 text-white'
  const linkInativo = 'text-white/70 hover:text-white hover:bg-white/10'

  return (
    <header className="bg-[#00236f] text-white shadow-sm h-16">
      <div className="max-w-[1280px] mx-auto px-6 flex items-center gap-4 h-full">

        {/* Logo */}
        <div className="flex items-center gap-2 font-bold text-lg font-serif tracking-tight shrink-0">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          SPA12
        </div>

        {/* Links principais */}
        <nav className="flex items-center gap-0.5 flex-1 overflow-x-auto">
          {mainLinks.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => linkBase + (isActive ? linkAtivo : linkInativo)}
            >
              {link.label}
            </NavLink>
          ))}

        </nav>

        {/* Tema */}
        <button
          onClick={toggleTheme}
          title={dark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
          className="shrink-0 text-white/70 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10"
        >
          {dark ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="2"/>
              <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>

        {/* Usuário */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold select-none">
              {inicial}
            </div>
            <span className="text-white/80 text-sm hidden lg:block">{usuario?.nome}</span>
          </div>
          <button
            onClick={handleLogout}
            className="text-white/70 hover:text-white text-sm transition-colors"
          >
            Sair
          </button>
        </div>

      </div>
    </header>
  )
}

export default Navbar
