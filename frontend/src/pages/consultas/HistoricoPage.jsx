import { useEffect, useState } from 'react'
import { emprestimoService } from '../../services/emprestimoService'

function StatusBadge({ status }) {
  const estilos = {
    ativo:     'bg-blue-50 text-blue-700',
    devolvido: 'bg-emerald-50 text-emerald-700',
    atrasado:  'bg-rose-50 text-rose-700',
  }
  const labels = {
    ativo:     'Ativo',
    devolvido: 'Devolvido',
    atrasado:  'Atrasado',
  }
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${estilos[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {labels[status] ?? status}
    </span>
  )
}

const FILTROS = [
  { key: 'todos',     label: 'Todos' },
  { key: 'ativo',     label: 'Ativos' },
  { key: 'devolvido', label: 'Devolvidos' },
  { key: 'atrasado',  label: 'Atrasados' },
]

function HistoricoPage() {
  const [emprestimos, setEmprestimos] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)
  const [filtro, setFiltro] = useState('todos')

  useEffect(() => {
    emprestimoService.getAll()
      .then(res => setEmprestimos(res.data.data))
      .catch(() => setErro('Erro ao carregar histórico'))
      .finally(() => setLoading(false))
  }, [])

  const filtrados = filtro === 'todos'
    ? emprestimos
    : emprestimos.filter(e => e.status === filtro)

  if (loading) return <p className="text-[#444651]">Carregando...</p>
  if (erro)    return <p className="text-red-500">{erro}</p>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#00236f] font-serif">Histórico de Empréstimos</h1>
        <p className="text-[#444651] mt-1">Registro completo de todas as movimentações da biblioteca.</p>
      </div>

      {/* Filtros por status */}
      <div className="flex gap-1 mb-5 border-b border-[#e5eeff]">
        {FILTROS.map(f => (
          <button
            key={f.key}
            onClick={() => setFiltro(f.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              filtro === f.key
                ? 'border-[#00236f] text-[#00236f]'
                : 'border-transparent text-[#444651] hover:text-[#0b1c30]'
            }`}
          >
            {f.label}
            <span className="ml-2 text-xs bg-[#eff4ff] text-[#444651] px-1.5 py-0.5 rounded-full">
              {f.key === 'todos' ? emprestimos.length : emprestimos.filter(e => e.status === f.key).length}
            </span>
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
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="text-5xl mb-4">📋</div>
                    <p className="text-[#444651] font-medium">Nenhum registro encontrado</p>
                    <p className="text-sm text-gray-400 mt-1">Altere o filtro para ver mais resultados</p>
                  </div>
                </td>
              </tr>
            ) : (
              filtrados.map((e, i) => (
                <tr key={e.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-[#f8f9ff]'} hover:bg-[#f0f4ff] transition-colors`}>
                  <td className="px-6 py-4 text-sm font-medium text-[#0b1c30]">{e.livro_titulo}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{e.aluno_nome}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{e.data_emprestimo}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{e.data_prevista_devolucao}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{e.data_devolucao ?? '—'}</td>
                  <td className="px-6 py-4"><StatusBadge status={e.status} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default HistoricoPage
