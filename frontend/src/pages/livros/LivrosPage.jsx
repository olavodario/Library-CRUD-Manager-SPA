import { useEffect, useState } from 'react'
import { livroService } from '../../services/livroService'
import { autorService } from '../../services/autorService'
import { editoraService } from '../../services/editoraService'
import { categoriaService } from '../../services/categoriaService'

const INPUT_CLS = 'w-full border border-[#c5c5d3] rounded-lg px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#00236f]/30 focus:border-[#00236f] transition-colors bg-white'

function StatusBadge({ disponivel }) {
  if (disponivel > 0) {
    return <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700">Disponível</span>
  }
  return <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">Emprestado</span>
}

function LivrosPage() {
  const [livros, setLivros] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)

  const [autores, setAutores] = useState([])
  const [editoras, setEditoras] = useState([])
  const [categorias, setCategorias] = useState([])

  const [modalAberto, setModalAberto] = useState(false)
  const [editandoId, setEditandoId] = useState(null)
  const [salvando, setSalvando] = useState(false)
  const [form, setForm] = useState({
    titulo: '', isbn: '', ano_publicacao: '',
    quantidade_total: 1, foto_capa: '',
    autor_id: '', editora_id: '', categorias: [],
  })

  const [buscandoCapa, setBuscandoCapa] = useState(false)
  const [capaMensagem, setCapaMensagem] = useState(null)

  const [busca, setBusca] = useState('')
  const [campoBusca, setCampoBusca] = useState('todos')
  const [filtroAtivo, setFiltroAtivo] = useState(false)

  function carregarLivros() {
    livroService.getAll()
      .then(res => setLivros(res.data.data))
      .catch(() => setErro('Erro ao carregar livros'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    carregarLivros()
    autorService.getAll().then(res => setAutores(res.data.data))
    editoraService.getAll().then(res => setEditoras(res.data.data))
    categoriaService.getAll().then(res => setCategorias(res.data.data))
  }, [])

  function aplicarBusca(e) {
    e.preventDefault()
    setFiltroAtivo(true)
  }

  function carregarTodos() {
    setBusca('')
    setCampoBusca('todos')
    setFiltroAtivo(false)
  }

  const livrosFiltrados = filtroAtivo && busca.trim()
    ? livros.filter(l => {
        const t = busca.toLowerCase()
        if (campoBusca === 'titulo')    return l.titulo?.toLowerCase().includes(t)
        if (campoBusca === 'isbn')      return l.isbn?.toLowerCase().includes(t)
        if (campoBusca === 'autor')     return l.autor_nome?.toLowerCase().includes(t)
        if (campoBusca === 'editora')   return l.editora_nome?.toLowerCase().includes(t)
        if (campoBusca === 'categoria') return l.categorias?.some(c => c.nome?.toLowerCase().includes(t))
        return l.titulo?.toLowerCase().includes(t) ||
               l.isbn?.toLowerCase().includes(t) ||
               l.autor_nome?.toLowerCase().includes(t) ||
               l.editora_nome?.toLowerCase().includes(t) ||
               l.categorias?.some(c => c.nome?.toLowerCase().includes(t))
      })
    : livros

  function abrirModal() {
    setForm({ titulo: '', isbn: '', ano_publicacao: '', quantidade_total: 1, foto_capa: '', autor_id: '', editora_id: '', categorias: [] })
    setEditandoId(null)
    setCapaMensagem(null)
    setModalAberto(true)
  }

  function abrirModalEdicao(livro) {
    setForm({
      titulo: livro.titulo,
      isbn: livro.isbn ?? '',
      ano_publicacao: livro.ano_publicacao ?? '',
      quantidade_total: livro.quantidade_total,
      foto_capa: livro.foto_capa ?? '',
      autor_id: livro.autor_id,
      editora_id: livro.editora_id,
      categorias: livro.categorias.map(c => c.id),
    })
    setEditandoId(livro.id)
    setCapaMensagem(null)
    setModalAberto(true)
  }

  function fecharModal() { setModalAberto(false) }
  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }) }

  function toggleCategoria(id) {
    setForm(prev => ({
      ...prev,
      categorias: prev.categorias.includes(id)
        ? prev.categorias.filter(c => c !== id)
        : [...prev.categorias, id],
    }))
  }

  async function buscarCapa() {
    const isbn = form.isbn.trim().replace(/[-\s]/g, '')
    if (!isbn) return setCapaMensagem('Informe o ISBN antes de buscar a capa.')
    setBuscandoCapa(true)
    setCapaMensagem(null)
    try {
      const res = await fetch(`https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`)
      if (res.ok) {
        const coverUrl = `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`
        setForm(prev => ({ ...prev, foto_capa: coverUrl }))
      } else {
        setCapaMensagem('Capa não encontrada para este ISBN.')
      }
    } catch {
      setCapaMensagem('Capa não encontrada para este ISBN.')
    } finally {
      setBuscandoCapa(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.titulo.trim())    return alert('Título é obrigatório')
    if (!form.autor_id)         return alert('Selecione um autor')
    if (!form.editora_id)       return alert('Selecione uma editora')
    if (form.quantidade_total < 1) return alert('Quantidade deve ser maior que zero')
    setSalvando(true)
    const acao = editandoId ? livroService.update(editandoId, form) : livroService.create(form)
    acao
      .then(() => { fecharModal(); carregarLivros() })
      .catch(() => alert('Erro ao salvar livro'))
      .finally(() => setSalvando(false))
  }

  function handleExcluir(id) {
    if (!confirm('Tem certeza que deseja excluir este livro?')) return
    livroService.remove(id).then(carregarLivros).catch(() => alert('Erro ao excluir livro'))
  }

  if (loading) return <p className="text-[#444651]">Carregando...</p>
  if (erro)    return <p className="text-red-500">{erro}</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#00236f] font-serif">Catálogo de Livros</h1>
          <p className="text-[#444651] mt-1">Gerencie o acervo da biblioteca.</p>
        </div>
        <button onClick={abrirModal}
          className="inline-flex items-center gap-2 bg-[#00236f] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1e3a8a] active:scale-95 transition-all shadow-sm">
          + Novo Livro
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
        {filtroAtivo && busca.trim() && (
          <p className="text-xs text-[#444651] mt-2">
            {livrosFiltrados.length} resultado{livrosFiltrados.length !== 1 ? 's' : ''} para <strong>"{busca}"</strong>
          </p>
        )}
      </div>

      <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-[#eff4ff]">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Livro</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Categorias</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">ISBN</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Disponível</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody>
            {livrosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="text-5xl mb-4">📚</div>
                    <p className="text-[#444651] font-medium">
                      {filtroAtivo ? 'Nenhum livro encontrado' : 'Nenhum livro cadastrado'}
                    </p>
                    {filtroAtivo
                      ? <p className="text-sm text-gray-400 mt-1">Tente outros termos ou clique em "Carregar Todos"</p>
                      : <p className="text-sm text-gray-400 mt-1">Clique em "+ Novo Livro" para adicionar</p>
                    }
                  </div>
                </td>
              </tr>
            ) : (
              livrosFiltrados.map((l, i) => (
                <tr key={l.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-[#f8f9ff]'} hover:bg-[#f0f4ff] transition-colors`}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {l.foto_capa ? (
                        <img src={l.foto_capa} alt={l.titulo} className="w-10 h-14 object-cover rounded shadow-sm" />
                      ) : (
                        <div className="w-10 h-14 bg-[#eff4ff] rounded flex items-center justify-center text-sm">📖</div>
                      )}
                      <div>
                        <p className="font-medium text-[#0b1c30]">{l.titulo}</p>
                        <p className="text-[#444651] text-xs">{l.autor_nome}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-[#444651]">
                    {l.categorias.length > 0 ? l.categorias.map(c => c.nome).join(', ') : '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{l.isbn ?? '—'}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{l.quantidade_disponivel} / {l.quantidade_total}</td>
                  <td className="px-6 py-4"><StatusBadge disponivel={l.quantidade_disponivel} /></td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => abrirModalEdicao(l)} className="text-[#00236f] hover:underline text-sm mr-4">Editar</button>
                    <button onClick={() => handleExcluir(l.id)} className="text-red-600 hover:underline text-sm">Excluir</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalAberto && (
        <div className="fixed inset-0 bg-[#0b1c30]/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#00236f] font-serif">
                {editandoId ? 'Editar Livro' : 'Novo Livro'}
              </h2>
              <button onClick={fecharModal} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Título <span className="text-red-500">*</span></label>
                <input type="text" name="titulo" value={form.titulo} onChange={handleChange} placeholder="Ex: Dom Casmurro" className={INPUT_CLS} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#444651] mb-1">ISBN</label>
                  <input type="text" name="isbn" value={form.isbn} onChange={handleChange} placeholder="Ex: 9788535902778" className={INPUT_CLS} />
                  <button type="button" onClick={buscarCapa} disabled={buscandoCapa}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#00236f] border border-[#00236f] px-3 py-1.5 rounded-lg hover:bg-[#eff4ff] transition-colors disabled:opacity-50">
                    {buscandoCapa ? 'Buscando...' : '🔍 Buscar Capa'}
                  </button>
                  {capaMensagem && <p className="text-xs text-rose-600 mt-1">{capaMensagem}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#444651] mb-1">Ano de Publicação</label>
                  <input type="number" name="ano_publicacao" value={form.ano_publicacao} onChange={handleChange} placeholder="Ex: 1899" className={INPUT_CLS} />
                </div>
              </div>

              {form.foto_capa && (
                <div className="flex items-center gap-3 p-3 bg-[#f8f9ff] rounded-lg border border-[#e5eeff]">
                  <img src={form.foto_capa} alt="Capa" className="w-12 h-16 object-cover rounded shadow-sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#444651] mb-1">Capa encontrada</p>
                    <input type="text" name="foto_capa" value={form.foto_capa} onChange={handleChange}
                      className="w-full text-xs border border-[#c5c5d3] rounded px-2 py-1 text-[#444651] focus:outline-none focus:border-[#00236f]" />
                  </div>
                  <button type="button" onClick={() => { setForm(prev => ({ ...prev, foto_capa: '' })); setCapaMensagem(null) }}
                    className="text-gray-400 hover:text-red-500 text-sm shrink-0">✕</button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#444651] mb-1">Autor <span className="text-red-500">*</span></label>
                  <select name="autor_id" value={form.autor_id} onChange={handleChange} className={INPUT_CLS}>
                    <option value="">Selecione...</option>
                    {autores.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#444651] mb-1">Editora <span className="text-red-500">*</span></label>
                  <select name="editora_id" value={form.editora_id} onChange={handleChange} className={INPUT_CLS}>
                    <option value="">Selecione...</option>
                    {editoras.map(e => <option key={e.id} value={e.id}>{e.nome}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Quantidade Total <span className="text-red-500">*</span></label>
                <input type="number" name="quantidade_total" min="1" value={form.quantidade_total} onChange={handleChange} className={INPUT_CLS} />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Categorias</label>
                <div className="flex flex-wrap gap-3 border border-[#c5c5d3] rounded-lg p-3 bg-white">
                  {categorias.length === 0 ? (
                    <span className="text-gray-400 text-sm">Nenhuma categoria cadastrada.</span>
                  ) : (
                    categorias.map(c => (
                      <label key={c.id} className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="checkbox" checked={form.categorias.includes(c.id)} onChange={() => toggleCategoria(c.id)} className="accent-[#00236f]" />
                        {c.nome}
                      </label>
                    ))
                  )}
                </div>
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

export default LivrosPage
