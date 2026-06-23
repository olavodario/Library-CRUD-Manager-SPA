import { useEffect, useState } from 'react'
import { categoriaService } from '../../services/categoriaService'

const INPUT_CLS = 'w-full border border-[#c5c5d3] rounded-lg px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#00236f]/30 focus:border-[#00236f] transition-colors bg-white'

function CategoriasPage() {
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)
  const [modalAberto, setModalAberto] = useState(false)
  const [form, setForm] = useState({ nome: '', descricao: '' })
  const [salvando, setSalvando] = useState(false)
  const [editandoId, setEditandoId] = useState(null)

  const [busca, setBusca] = useState('')
  const [campoBusca, setCampoBusca] = useState('todos')
  const [filtroAtivo, setFiltroAtivo] = useState(false)

  function carregarCategorias() {
    categoriaService.getAll()
      .then(res => setCategorias(res.data.data))
      .catch(() => setErro('Erro ao carregar categorias'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { carregarCategorias() }, [])

  function aplicarBusca(e) {
    e.preventDefault()
    setFiltroAtivo(true)
  }

  function carregarTodos() {
    setBusca('')
    setCampoBusca('todos')
    setFiltroAtivo(false)
  }

  const categoriasFiltradas = filtroAtivo && busca.trim()
    ? categorias.filter(c => {
        const t = busca.toLowerCase()
        if (campoBusca === 'nome')    return c.nome?.toLowerCase().includes(t)
        if (campoBusca === 'descricao') return c.descricao?.toLowerCase().includes(t)
        return c.nome?.toLowerCase().includes(t) ||
               c.descricao?.toLowerCase().includes(t)
      })
    : categorias

  function abrirModal() {
    setForm({ nome: '', descricao: '' })
    setEditandoId(null)
    setModalAberto(true)
  }

  function abrirModalEdicao(categoria) {
    setForm({ nome: categoria.nome, descricao: categoria.descricao ?? '' })
    setEditandoId(categoria.id)
    setModalAberto(true)
  }

  function fecharModal() { setModalAberto(false) }
  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }) }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.nome.trim()) return alert('Nome é obrigatório')
    setSalvando(true)
    const acao = editandoId ? categoriaService.update(editandoId, form) : categoriaService.create(form)
    acao
      .then(() => { fecharModal(); carregarCategorias() })
      .catch(() => alert('Erro ao salvar categoria'))
      .finally(() => setSalvando(false))
  }

  function handleExcluir(id) {
    if (!confirm('Tem certeza que deseja excluir esta categoria?')) return
    categoriaService.remove(id).then(carregarCategorias).catch(() => alert('Erro ao excluir categoria'))
  }

  if (loading) return <p className="text-[#444651]">Carregando...</p>
  if (erro)    return <p className="text-red-500">{erro}</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#00236f] font-serif">Categorias</h1>
          <p className="text-[#444651] mt-1">Gerencie as categorias do catálogo.</p>
        </div>
        <button onClick={abrirModal}
          className="inline-flex items-center gap-2 bg-[#00236f] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1e3a8a] active:scale-95 transition-all shadow-sm">
          + Nova Categoria
        </button>
      </div>

      {/* Barra de busca */}
      <div className="bg-white border border-[#e5eeff] rounded-xl p-4 mb-6 shadow-sm">
        <form onSubmit={aplicarBusca} className="flex items-center gap-3">
          <select
            value={campoBusca}
            onChange={e => setCampoBusca(e.target.value)}
            className="border border-[#c5c5d3] rounded-lg px-3 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#00236f]/30 focus:border-[#00236f] transition-colors bg-white shrink-0"
          >
            <option value="todos">Todos os campos</option>
            <option value="nome">Nome</option>
            <option value="descricao">Descrição</option>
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
        {filtroAtivo && busca.trim() && (
          <p className="text-xs text-[#444651] mt-2">
            {categoriasFiltradas.length} resultado{categoriasFiltradas.length !== 1 ? 's' : ''} para <strong>"{busca}"</strong>
          </p>
        )}
      </div>

      <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-[#eff4ff]">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Nome</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Descrição</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody>
            {categoriasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={3}>
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="text-5xl mb-4">🏷️</div>
                    <p className="text-[#444651] font-medium">
                      {filtroAtivo ? 'Nenhuma categoria encontrada' : 'Nenhuma categoria cadastrada'}
                    </p>
                    {filtroAtivo
                      ? <p className="text-sm text-gray-400 mt-1">Tente outros termos ou clique em "Carregar Todos"</p>
                      : <p className="text-sm text-gray-400 mt-1">Clique em "+ Nova Categoria" para adicionar</p>
                    }
                  </div>
                </td>
              </tr>
            ) : (
              categoriasFiltradas.map((c, i) => (
                <tr key={c.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-[#f8f9ff]'} hover:bg-[#f0f4ff] transition-colors`}>
                  <td className="px-6 py-4 text-sm font-medium text-[#0b1c30]">{c.nome}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{c.descricao ?? '—'}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => abrirModalEdicao(c)} className="text-[#00236f] hover:underline text-sm mr-4">Editar</button>
                    <button onClick={() => handleExcluir(c.id)} className="text-red-600 hover:underline text-sm">Excluir</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalAberto && (
        <div className="fixed inset-0 bg-[#0b1c30]/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#00236f] font-serif">
                {editandoId ? 'Editar Categoria' : 'Nova Categoria'}
              </h2>
              <button onClick={fecharModal} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Nome <span className="text-red-500">*</span></label>
                <input type="text" name="nome" value={form.nome} onChange={handleChange} placeholder="Ex: Ficção Científica" className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Descrição</label>
                <textarea name="descricao" value={form.descricao} onChange={handleChange}
                  placeholder="Breve descrição da categoria" rows={3}
                  className={INPUT_CLS + ' resize-none'} />
              </div>
              <div className="flex gap-3 justify-end mt-2">
                <button type="button" onClick={fecharModal}
                  className="inline-flex items-center gap-2 text-[#00236f] border border-[#00236f] px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#eff4ff] transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={salvando}
                  className="inline-flex items-center gap-2 bg-[#00236f] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1e3a8a] active:scale-95 transition-all shadow-sm disabled:opacity-50">
                  {salvando ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default CategoriasPage
