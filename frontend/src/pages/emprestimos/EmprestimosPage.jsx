import { useEffect, useState } from 'react'
import { emprestimoService } from '../../services/emprestimoService'
import { livroService } from '../../services/livroService'
import { alunoService } from '../../services/alunoService'

const INPUT_CLS = 'w-full border border-[#c5c5d3] rounded-lg px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#00236f]/30 focus:border-[#00236f] transition-colors bg-white'

function StatusBadge({ status }) {
  const estilos = {
    ativo:     'bg-blue-50 text-blue-700',
    devolvido: 'bg-emerald-50 text-emerald-700',
    atrasado:  'bg-rose-50 text-rose-700',
  }
  const labels = { ativo: 'Ativo', devolvido: 'Devolvido', atrasado: 'Atrasado' }
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${estilos[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {labels[status] ?? status}
    </span>
  )
}

const ABAS = [
  { key: 'todos',      label: 'Todos os Registros' },
  { key: 'ativos',     label: 'Emprestados' },
  { key: 'devolvidos', label: 'Devolvidos' },
]

function EmprestimosPage() {
  const [emprestimos, setEmprestimos] = useState([])
  const [livros, setLivros] = useState([])
  const [alunos, setAlunos] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)
  const [aba, setAba] = useState('todos')

  const [modalAberto, setModalAberto] = useState(false)
  const [form, setForm] = useState({ livro_id: '', aluno_id: '' })
  const [salvando, setSalvando] = useState(false)
  const [erroForm, setErroForm] = useState(null)

  const [busca, setBusca] = useState('')
  const [campoBusca, setCampoBusca] = useState('todos')
  const [filtroAtivo, setFiltroAtivo] = useState(false)

  function carregarEmprestimos() {
    emprestimoService.getAll()
      .then(res => setEmprestimos(res.data.data))
      .catch(() => setErro('Erro ao carregar empréstimos'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    carregarEmprestimos()
    livroService.getAll().then(res => setLivros(res.data.data))
    alunoService.getAll().then(res => setAlunos(res.data.data))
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

  const porAba = emprestimos.filter(e => {
    if (aba === 'ativos')     return e.status === 'ativo' || e.status === 'atrasado'
    if (aba === 'devolvidos') return e.status === 'devolvido'
    return true
  })

  const emprestimosFiltrados = filtroAtivo && busca.trim()
    ? porAba.filter(e => {
        const t = busca.toLowerCase()
        if (campoBusca === 'livro') return e.livro_titulo?.toLowerCase().includes(t)
        if (campoBusca === 'aluno') return e.aluno_nome?.toLowerCase().includes(t)
        if (campoBusca === 'data_emprestimo') return e.data_emprestimo?.toLowerCase().includes(t)
        if (campoBusca === 'data_prevista')   return e.data_prevista_devolucao?.toLowerCase().includes(t)
        if (campoBusca === 'status') return e.status?.toLowerCase().includes(t)
        return e.livro_titulo?.toLowerCase().includes(t) ||
               e.aluno_nome?.toLowerCase().includes(t)
      })
    : porAba

  const totalAtivos = emprestimos.filter(e => e.status === 'ativo' || e.status === 'atrasado').length

  function abrirModal() {
    setForm({ livro_id: '', aluno_id: '' })
    setErroForm(null)
    setModalAberto(true)
  }

  function fecharModal() { setModalAberto(false) }
  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }) }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.livro_id) return setErroForm('Selecione um livro')
    if (!form.aluno_id) return setErroForm('Selecione um aluno')
    setErroForm(null)
    setSalvando(true)
    emprestimoService.create(form)
      .then(() => {
        fecharModal()
        carregarEmprestimos()
        livroService.getAll().then(res => setLivros(res.data.data))
      })
      .catch(err => setErroForm(err.response?.data?.message ?? 'Erro ao registrar empréstimo'))
      .finally(() => setSalvando(false))
  }

  function handleDevolver(id) {
    if (!confirm('Confirmar devolução deste livro?')) return
    emprestimoService.devolver(id)
      .then(() => {
        carregarEmprestimos()
        livroService.getAll().then(res => setLivros(res.data.data))
      })
      .catch(() => alert('Erro ao registrar devolução'))
  }

  if (loading) return <p className="text-[#444651]">Carregando...</p>
  if (erro)    return <p className="text-red-500">{erro}</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#00236f] font-serif">Empréstimos e Devoluções</h1>
          <p className="text-[#444651] mt-1">Gerencie e acompanhe toda a atividade da biblioteca.</p>
        </div>
        <button onClick={abrirModal}
          className="inline-flex items-center gap-2 bg-[#00236f] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1e3a8a] active:scale-95 transition-all shadow-sm">
          + Novo Empréstimo
        </button>
      </div>

      <div className="bg-white border border-[#e5eeff] rounded-xl px-6 py-4 mb-6 inline-flex items-center gap-4 shadow-sm">
        <span className="text-xs uppercase font-semibold text-[#444651] tracking-wide">Empréstimos Ativos</span>
        <span className="text-2xl font-bold text-[#00236f]">{totalAtivos}</span>
      </div>

      {/* Barra de busca */}
      <div className="bg-white border border-[#e5eeff] rounded-xl p-4 mb-5 shadow-sm">
        <form onSubmit={aplicarBusca} className="flex items-center gap-3">
          <select
            value={campoBusca}
            onChange={e => setCampoBusca(e.target.value)}
            className="border border-[#c5c5d3] rounded-lg px-3 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#00236f]/30 focus:border-[#00236f] transition-colors bg-white shrink-0"
          >
            <option value="todos">Todos os campos</option>
            <option value="livro">Título do Livro</option>
            <option value="aluno">Nome do Aluno</option>
            <option value="data_emprestimo">Data de Empréstimo</option>
            <option value="data_prevista">Previsão de Devolução</option>
            <option value="status">Status</option>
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
            {emprestimosFiltrados.length} resultado{emprestimosFiltrados.length !== 1 ? 's' : ''} para <strong>"{busca}"</strong>
          </p>
        )}
      </div>

      {/* Abas */}
      <div className="flex gap-1 mb-5 border-b border-[#e5eeff]">
        {ABAS.map(a => (
          <button key={a.key} onClick={() => setAba(a.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              aba === a.key ? 'border-[#00236f] text-[#00236f]' : 'border-transparent text-[#444651] hover:text-[#0b1c30]'
            }`}>
            {a.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-[#eff4ff]">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Livro</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Aluno</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Empréstimo</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Previsão</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Devolução</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody>
            {emprestimosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="text-5xl mb-4">📋</div>
                    <p className="text-[#444651] font-medium">
                      {filtroAtivo ? 'Nenhum empréstimo encontrado' : 'Nenhum registro encontrado'}
                    </p>
                    {filtroAtivo && <p className="text-sm text-gray-400 mt-1">Tente outros termos ou clique em "Carregar Todos"</p>}
                  </div>
                </td>
              </tr>
            ) : (
              emprestimosFiltrados.map((e, i) => (
                <tr key={e.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-[#f8f9ff]'} hover:bg-[#f0f4ff] transition-colors`}>
                  <td className="px-6 py-4 text-sm font-medium text-[#0b1c30]">{e.livro_titulo}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{e.aluno_nome}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{e.data_emprestimo}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{e.data_prevista_devolucao}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{e.data_devolucao ?? '—'}</td>
                  <td className="px-6 py-4"><StatusBadge status={e.status} /></td>
                  <td className="px-6 py-4 text-right">
                    {(e.status === 'ativo' || e.status === 'atrasado') && (
                      <button onClick={() => handleDevolver(e.id)} className="text-[#00236f] hover:underline text-sm font-medium">
                        Devolver
                      </button>
                    )}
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
              <h2 className="text-xl font-bold text-[#00236f] font-serif">Novo Empréstimo</h2>
              <button onClick={fecharModal} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
            </div>
            {erroForm && <div className="bg-red-50 text-red-700 text-sm rounded-lg px-4 py-3 mb-4">{erroForm}</div>}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Livro <span className="text-red-500">*</span></label>
                <select name="livro_id" value={form.livro_id} onChange={handleChange} className={INPUT_CLS}>
                  <option value="">Selecione...</option>
                  {livros.map(l => (
                    <option key={l.id} value={l.id} disabled={l.quantidade_disponivel < 1}>
                      {l.titulo} ({l.quantidade_disponivel} disponível{l.quantidade_disponivel !== 1 ? 'eis' : ''})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Aluno <span className="text-red-500">*</span></label>
                <select name="aluno_id" value={form.aluno_id} onChange={handleChange} className={INPUT_CLS}>
                  <option value="">Selecione...</option>
                  {alunos.map(a => (
                    <option key={a.id} value={a.id}>{a.nome} — {a.matricula}</option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-[#444651]">
                A devolução prevista será calculada automaticamente para 14 dias a partir de hoje.
              </p>
              <div className="flex gap-3 justify-end mt-2">
                <button type="button" onClick={fecharModal}
                  className="inline-flex items-center gap-2 text-[#00236f] border border-[#00236f] px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#eff4ff] transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={salvando}
                  className="inline-flex items-center gap-2 bg-[#00236f] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1e3a8a] active:scale-95 transition-all shadow-sm disabled:opacity-50">
                  {salvando ? 'Salvando...' : 'Registrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default EmprestimosPage
