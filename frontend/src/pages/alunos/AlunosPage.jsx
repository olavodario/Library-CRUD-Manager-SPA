import { useEffect, useState } from 'react'
import { alunoService } from '../../services/alunoService'

const INPUT_CLS = 'w-full border border-[#c5c5d3] rounded-lg px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#00236f]/30 focus:border-[#00236f] transition-colors bg-white'

function AlunosPage() {
  const [alunos, setAlunos] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)
  const [modalAberto, setModalAberto] = useState(false)
  const [form, setForm] = useState({ nome: '', matricula: '', turma: '', email: '', telefone: '' })
  const [salvando, setSalvando] = useState(false)
  const [editandoId, setEditandoId] = useState(null)
  const [erroForm, setErroForm] = useState(null)

  const [busca, setBusca] = useState('')
  const [campoBusca, setCampoBusca] = useState('todos')
  const [filtroAtivo, setFiltroAtivo] = useState(false)

  function carregarAlunos() {
    alunoService.getAll()
      .then(res => setAlunos(res.data.data))
      .catch(() => setErro('Erro ao carregar alunos'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { carregarAlunos() }, [])

  function aplicarBusca(e) {
    e.preventDefault()
    setFiltroAtivo(true)
  }

  function carregarTodos() {
    setBusca('')
    setCampoBusca('todos')
    setFiltroAtivo(false)
  }

  const alunosFiltrados = filtroAtivo && busca.trim()
    ? alunos.filter(a => {
        const t = busca.toLowerCase()
        if (campoBusca === 'nome')      return a.nome?.toLowerCase().includes(t)
        if (campoBusca === 'matricula') return a.matricula?.toLowerCase().includes(t)
        if (campoBusca === 'turma')     return a.turma?.toLowerCase().includes(t)
        if (campoBusca === 'email')     return a.email?.toLowerCase().includes(t)
        if (campoBusca === 'telefone')  return a.telefone?.toLowerCase().includes(t)
        return a.nome?.toLowerCase().includes(t) ||
               a.matricula?.toLowerCase().includes(t) ||
               a.turma?.toLowerCase().includes(t) ||
               a.email?.toLowerCase().includes(t)
      })
    : alunos

  function abrirModal() {
    setForm({ nome: '', matricula: '', turma: '', email: '', telefone: '' })
    setEditandoId(null)
    setErroForm(null)
    setModalAberto(true)
  }

  function abrirModalEdicao(aluno) {
    setForm({ nome: aluno.nome, matricula: aluno.matricula, turma: aluno.turma ?? '', email: aluno.email ?? '', telefone: aluno.telefone ?? '' })
    setEditandoId(aluno.id)
    setErroForm(null)
    setModalAberto(true)
  }

  function fecharModal() { setModalAberto(false) }
  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }) }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.nome.trim())      return setErroForm('Nome é obrigatório')
    if (!form.matricula.trim()) return setErroForm('Matrícula é obrigatória')
    setErroForm(null)
    setSalvando(true)
    const acao = editandoId ? alunoService.update(editandoId, form) : alunoService.create(form)
    acao
      .then(() => { fecharModal(); carregarAlunos() })
      .catch(err => setErroForm(err.response?.data?.message ?? 'Erro ao salvar aluno'))
      .finally(() => setSalvando(false))
  }

  function handleExcluir(id) {
    if (!confirm('Tem certeza que deseja excluir este aluno?')) return
    alunoService.remove(id).then(carregarAlunos).catch(() => alert('Erro ao excluir aluno'))
  }

  if (loading) return <p className="text-[#444651]">Carregando...</p>
  if (erro)    return <p className="text-red-500">{erro}</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#00236f] font-serif">Alunos</h1>
          <p className="text-[#444651] mt-1">Gerencie o acesso dos alunos à biblioteca.</p>
        </div>
        <button onClick={abrirModal}
          className="inline-flex items-center gap-2 bg-[#00236f] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1e3a8a] active:scale-95 transition-all shadow-sm">
          + Adicionar Aluno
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
            <option value="matricula">Matrícula</option>
            <option value="turma">Turma</option>
            <option value="email">Email</option>
            <option value="telefone">Telefone</option>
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
            {alunosFiltrados.length} resultado{alunosFiltrados.length !== 1 ? 's' : ''} para <strong>"{busca}"</strong>
          </p>
        )}
      </div>

      <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-[#eff4ff]">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Nome</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Matrícula</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Turma</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody>
            {alunosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="text-5xl mb-4">👥</div>
                    <p className="text-[#444651] font-medium">
                      {filtroAtivo ? 'Nenhum aluno encontrado' : 'Nenhum aluno cadastrado'}
                    </p>
                    {filtroAtivo
                      ? <p className="text-sm text-gray-400 mt-1">Tente outros termos ou clique em "Carregar Todos"</p>
                      : <p className="text-sm text-gray-400 mt-1">Clique em "+ Adicionar Aluno" para cadastrar</p>
                    }
                  </div>
                </td>
              </tr>
            ) : (
              alunosFiltrados.map((a, i) => (
                <tr key={a.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-[#f8f9ff]'} hover:bg-[#f0f4ff] transition-colors`}>
                  <td className="px-6 py-4 text-sm font-medium text-[#0b1c30]">{a.nome}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{a.matricula}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{a.turma ?? '—'}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{a.email ?? '—'}</td>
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#00236f] font-serif">
                {editandoId ? 'Editar Aluno' : 'Novo Aluno'}
              </h2>
              <button onClick={fecharModal} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
            </div>
            {erroForm && <div className="bg-red-50 text-red-700 text-sm rounded-lg px-4 py-3 mb-4">{erroForm}</div>}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Nome <span className="text-red-500">*</span></label>
                <input type="text" name="nome" value={form.nome} onChange={handleChange} placeholder="Ex: Maria Silva" className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Matrícula <span className="text-red-500">*</span></label>
                <input type="text" name="matricula" value={form.matricula} onChange={handleChange} placeholder="Ex: 2026-001" className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Turma</label>
                <input type="text" name="turma" value={form.turma} onChange={handleChange} placeholder="Ex: 9º Ano A" className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Email</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Ex: maria@escola.com" className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#444651] mb-1">Telefone</label>
                <input type="text" name="telefone" value={form.telefone} onChange={handleChange} placeholder="Ex: (16) 99999-9999" className={INPUT_CLS} />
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

export default AlunosPage
