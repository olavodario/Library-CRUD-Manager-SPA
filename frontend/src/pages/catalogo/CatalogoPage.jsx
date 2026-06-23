import { useEffect, useState } from 'react'
import { livroService } from '../../services/livroService'

const INPUT_CLS = 'w-full border border-[#c5c5d3] rounded-lg px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#00236f]/30 focus:border-[#00236f] transition-colors bg-white'

function StatusBadge({ disponivel, total }) {
  if (disponivel > 0) {
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700">
        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 inline-block"></span>
        Disponível
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 inline-block"></span>
      Todos emprestados
    </span>
  )
}

function CatalogoPage() {
  const [livros, setLivros] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)

  const [busca, setBusca] = useState('')
  const [campoBusca, setCampoBusca] = useState('todos')
  const [filtroAtivo, setFiltroAtivo] = useState(false)
  const [filtroStatus, setFiltroStatus] = useState('todos')

  useEffect(() => {
    livroService.getAll()
      .then(res => setLivros(res.data.data))
      .catch(() => setErro('Erro ao carregar o catálogo'))
      .finally(() => setLoading(false))
  }, [])

  function aplicarBusca(e) {
    e.preventDefault()
    setFiltroAtivo(true)
  }

  function carregarTodos() {
    setBusca('')
    setCampoBusca('todos')
    setFiltroAtivo(false)
    setFiltroStatus('todos')
  }

  const livrosFiltrados = livros
    .filter(l => {
      if (filtroStatus === 'disponivel') return l.quantidade_disponivel > 0
      if (filtroStatus === 'emprestado') return l.quantidade_disponivel === 0
      return true
    })
    .filter(l => {
      if (!filtroAtivo || !busca.trim()) return true
      const t = busca.toLowerCase()
      if (campoBusca === 'titulo')    return l.titulo?.toLowerCase().includes(t)
      if (campoBusca === 'isbn')      return l.isbn?.toLowerCase().includes(t)
      if (campoBusca === 'autor')     return l.autor_nome?.toLowerCase().includes(t)
      if (campoBusca === 'editora')   return l.editora_nome?.toLowerCase().includes(t)
      if (campoBusca === 'categoria') return l.categorias?.some(c => c.nome?.toLowerCase().includes(t))
      return (
        l.titulo?.toLowerCase().includes(t) ||
        l.isbn?.toLowerCase().includes(t) ||
        l.autor_nome?.toLowerCase().includes(t) ||
        l.editora_nome?.toLowerCase().includes(t) ||
        l.categorias?.some(c => c.nome?.toLowerCase().includes(t))
      )
    })

  const totalDisponivel = livros.filter(l => l.quantidade_disponivel > 0).length
  const totalEmprestado = livros.filter(l => l.quantidade_disponivel === 0).length

  if (loading) return <p className="text-[#444651]">Carregando catálogo...</p>
  if (erro)    return <p className="text-red-500">{erro}</p>

  return (
    <div>
      {/* Cabeçalho */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#00236f] font-serif">Catálogo da Biblioteca</h1>
        <p className="text-[#444651] mt-1">Consulte a disponibilidade de qualquer livro do acervo.</p>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-[#e5eeff] rounded-xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-[#444651] uppercase tracking-wide mb-1">Total no Acervo</p>
          <p className="text-3xl font-bold text-[#00236f]">{livros.length}</p>
        </div>
        <div className="bg-white border border-[#e5eeff] rounded-xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-[#444651] uppercase tracking-wide mb-1">Com Exemplares Disponíveis</p>
          <p className="text-3xl font-bold text-teal-600">{totalDisponivel}</p>
        </div>
        <div className="bg-white border border-[#e5eeff] rounded-xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-[#444651] uppercase tracking-wide mb-1">Todos Emprestados</p>
          <p className="text-3xl font-bold text-rose-600">{totalEmprestado}</p>
        </div>
      </div>

      {/* Barra de busca */}
      <div className="bg-white border border-[#e5eeff] rounded-xl p-4 mb-6 shadow-sm">
        <form onSubmit={aplicarBusca} className="flex items-center gap-3 mb-3">
          <select
            value={campoBusca}
            onChange={e => setCampoBusca(e.target.value)}
            className="border border-[#c5c5d3] rounded-lg px-3 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#00236f]/30 focus:border-[#00236f] transition-colors bg-white shrink-0"
          >
            <option value="todos">Todos os campos</option>
            <option value="titulo">Título</option>
            <option value="isbn">ISBN</option>
            <option value="autor">Autor</option>
            <option value="editora">Editora</option>
            <option value="categoria">Categoria</option>
          </select>
          <input
            type="text"
            value={busca}
            onChange={e => setBusca(e.target.value)}
            placeholder="Digite o termo de busca..."
            className={INPUT_CLS + ' flex-1'}
          />
          <button type="submit"
            className="inline-flex items-center gap-2 bg-[#00236f] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1e3a8a] active:scale-95 transition-all shadow-sm whitespace-nowrap">
            Buscar
          </button>
          <button type="button" onClick={carregarTodos}
            className="inline-flex items-center gap-2 text-[#00236f] border border-[#00236f] px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#eff4ff] transition-colors whitespace-nowrap">
            Carregar Todos
          </button>
        </form>

        {/* Filtro por disponibilidade */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#444651] uppercase tracking-wide">Situação:</span>
          {[
            { key: 'todos',      label: 'Todos' },
            { key: 'disponivel', label: 'Disponível' },
            { key: 'emprestado', label: 'Todos emprestados' },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFiltroStatus(f.key)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                filtroStatus === f.key
                  ? 'bg-[#00236f] text-white'
                  : 'bg-[#eff4ff] text-[#444651] hover:bg-[#e5eeff]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {(filtroAtivo && busca.trim()) && (
          <p className="text-xs text-[#444651] mt-2">
            {livrosFiltrados.length} resultado{livrosFiltrados.length !== 1 ? 's' : ''} para <strong>"{busca}"</strong>
          </p>
        )}
      </div>

      {/* Resultado: tabela */}
      {livrosFiltrados.length === 0 ? (
        <div className="bg-white border border-[#e5eeff] rounded-xl shadow-sm">
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-[#444651] font-medium">Nenhum livro encontrado</p>
            <p className="text-sm text-gray-400 mt-1">Tente outros termos ou ajuste os filtros</p>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-[#eff4ff]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Capa</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Título / Autor</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Editora</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Categorias</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">ISBN</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Exemplares</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Situação</th>
              </tr>
            </thead>
            <tbody>
              {livrosFiltrados.map((l, i) => (
                <tr key={l.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-[#f8f9ff]'} hover:bg-[#f0f4ff] transition-colors`}>
                  <td className="px-6 py-4">
                    {l.foto_capa ? (
                      <img src={l.foto_capa} alt={l.titulo} className="w-10 h-14 object-cover rounded shadow-sm" />
                    ) : (
                      <div className="w-10 h-14 bg-[#eff4ff] rounded flex items-center justify-center text-sm">📖</div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-[#0b1c30]">{l.titulo}</p>
                    <p className="text-xs text-[#444651] mt-0.5">{l.autor_nome ?? '—'}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{l.editora_nome ?? '—'}</td>
                  <td className="px-6 py-4">
                    {l.categorias?.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {l.categorias.map(c => (
                          <span key={c.id} className="px-2 py-0.5 rounded-full text-xs bg-[#eff4ff] text-[#00236f] font-medium">
                            {c.nome}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{l.isbn ?? '—'}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`font-semibold ${l.quantidade_disponivel > 0 ? 'text-teal-700' : 'text-rose-600'}`}>
                      {l.quantidade_disponivel}
                    </span>
                    <span className="text-[#444651]"> / {l.quantidade_total}</span>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge disponivel={l.quantidade_disponivel} total={l.quantidade_total} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default CatalogoPage
