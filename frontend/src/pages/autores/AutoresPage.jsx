import { useEffect, useState } from 'react'
import { autorService } from '../../services/autorService'

const INPUT_CLS = 'w-full border border-[#c5c5d3] rounded-lg px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#00236f]/30 focus:border-[#00236f] transition-colors bg-white'

function AutoresPage() {
  const [autores, setAutores] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)
  const [modalAberto, setModalAberto] = useState(false)
  const [form, setForm] = useState({ nome: '', data_nascimento: '', nacionalidade: '' })
  const [salvando, setSalvando] = useState(false)
  const [editandoId, setEditandoId] = useState(null)

  const [busca, setBusca] = useState('')
  const [campoBusca, setCampoBusca] = useState('todos')
  const [filtroAtivo, setFiltroAtivo] = useState(false)

  function carregarAutores() {
    autorService.getAll()
      .then(res => setAutores(res.data.data))
      .catch(() => setErro('Erro ao carregar autores'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { carregarAutores() }, [])

  function aplicarBusca(e) {
    e.preventDefault()
    setFiltroAtivo(true)
  }

  function carregarTodos() {
    setBusca('')
    setCampoBusca('todos')
    setFiltroAtivo(false)
  }

  const autoresFiltrados = filtroAtivo && busca.trim()
    ? autores.filter(a => {
        const t = busca.toLowerCase()
        if (campoBusca === 'nome')          return a.nome?.toLowerCase().includes(t)
        if (campoBusca === 'nascimento')    return a.data_nascimento?.toLowerCase().includes(t)
        if (campoBusca === 'nacionalidade') return a.nacionalidade?.toLowerCase().includes(t)
        return a.nome?.toLowerCase().includes(t) ||
               a.nacionalidade?.toLowerCase().includes(t) ||
               a.data_nascimento?.toLowerCase().includes(t)
      })
    : autores

  function abrirModal() {
    setForm({ nome: '', data_nascimento: '', nacionalidade: '' })
    setEditandoId(null)
    setModalAberto(true)
  }

  function abrirModalEdicao(autor) {
    setForm({ nome: autor.nome, data_nascimento: autor.data_nascimento ?? '', nacionalidade: autor.nacionalidade ?? '' })
    setEditandoId(autor.id)
    setModalAberto(true)
  }

  function fecharModal() { setModalAberto(false) }
  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }) }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.nome.trim()) return alert('Nome é obrigatório')
    setSalvando(true)
    const acao = editandoId ? autorService.update(editandoId, form) : autorService.create(form)
    acao
      .then(() => { fecharModal(); carregarAutores() })
      .catch(() => alert('Erro ao salvar autor'))
      .finally(() => setSalvando(false))
  }

  function handleExcluir(id) {
    if (!confirm('Tem certeza que deseja excluir este autor?')) return
    autorService.remove(id).then(carregarAutores).catch(() => alert('Erro ao excluir autor'))
  }

  if (loading) return <p className="text-[#444651]">Carregando...</p>
  if (erro)    return <p className="text-red-500">{erro}</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#00236f] font-serif">Autores</h1>
          <p className="text-[#444651] mt-1">Gerencie os autores do catálogo.</p>
        </div>
        <button onClick={abrirModal}
          className="inline-flex items-center gap-2 bg-[#00236f] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1e3a8a] active:scale-95 transition-all shadow-sm">
          + Novo Autor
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
            <option value="nascimento">Data de Nascimento</option>
            <option value="nacionalidade">Nacionalidade</option>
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
            {autoresFiltrados.length} resultado{autoresFiltrados.length !== 1 ? 's' : ''} para <strong>"{busca}"</strong>
          </p>
        )}
      </div>

      <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-[#eff4ff]">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Nome</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Nascimento</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Nacionalidade</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody>
            {autoresFiltrados.length === 0 ? (
              <tr>
                <td colSpan={4}>
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="text-5xl mb-4">✍️</div>
                    <p className="text-[#444651] font-medium">
                      {filtroAtivo ? 'Nenhum autor encontrado' : 'Nenhum autor cadastrado'}
                    </p>
                    {filtroAtivo
                      ? <p className="text-sm text-gray-400 mt-1">Tente outros termos ou clique em "Carregar Todos"</p>
                      : <p className="text-sm text-gray-400 mt-1">Clique em "+ Novo Autor" para adicionar</p>
                    }
                  </div>
                </td>
              </tr>
            ) : (
              autoresFiltrados.map((a, i) => (
                <tr key={a.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-[#f8f9ff]'} hover:bg-[#f0f4ff] transition-colors`}>
                  <td className="px-6 py-4 text-sm font-medium text-[#0b1c30]">{a.nome}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{a.data_nascimento ?? '—'}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{a.nacionalidade ?? '—'}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => abrirModalEdicao(a)} className="text-[#00236f] hover:underline text-sm mr-4">Editar</button>
                    <button onClick={() => handleExcluir(a.id)} className="text-red-600 hover:underline text-sm">Excluir</button>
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
                {editandoId ? 'Editar Autor' : 'Novo Autor'}
              </h2>
              <button onClick={fecharModal} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Nome <span className="text-red-500">*</span></label>
                <input type="text" name="nome" value={form.nome} onChange={handleChange} placeholder="Ex: Machado de Assis" className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Data de Nascimento</label>
                <input type="date" name="data_nascimento" value={form.data_nascimento} onChange={handleChange} className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Nacionalidade</label>
                <input type="text" name="nacionalidade" value={form.nacionalidade} onChange={handleChange} placeholder="Ex: Brasileira" className={INPUT_CLS} />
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

export default AutoresPage
