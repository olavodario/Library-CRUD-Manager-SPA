import { useEffect, useState } from 'react'
import { emprestimoService } from '../../services/emprestimoService'
import { livroService } from '../../services/livroService'

function Card({ titulo, valor, cor, icone }) {
  return (
    <div className="bg-white border border-[#e5eeff] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-[#444651] uppercase tracking-wide mb-1">{titulo}</p>
          <p className={`text-3xl font-bold ${cor}`}>{valor}</p>
        </div>
        <span className="text-2xl">{icone}</span>
      </div>
    </div>
  )
}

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

function PainelPage() {
  const [dados, setDados] = useState(null)
  const [loadingDash, setLoadingDash] = useState(true)
  const [erroDash, setErroDash] = useState(null)

  const [todosLivros, setTodosLivros] = useState([])
  const [busca, setBusca] = useState('')

  useEffect(() => {
    emprestimoService.dashboard()
      .then(res => setDados(res.data.data))
      .catch(() => setErroDash('Erro ao carregar dados do painel'))
      .finally(() => setLoadingDash(false))

    livroService.getAll()
      .then(res => setTodosLivros(res.data.data))
      .catch(() => {})
  }, [])

  const livrosFiltrados = busca.trim().length >= 2
    ? todosLivros.filter(l => l.titulo.toLowerCase().includes(busca.toLowerCase()))
    : []

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#00236f] font-serif">Painel</h1>
        <p className="text-[#444651] mt-1">Visão geral da biblioteca escolar.</p>
      </div>

      {/* Cards indicadores */}
      {loadingDash ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white border border-[#e5eeff] rounded-xl p-6 h-24 animate-pulse" />
          ))}
        </div>
      ) : erroDash ? (
        <p className="text-red-500 mb-8">{erroDash}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card titulo="Total de Livros"        valor={dados.total_livros}         cor="text-[#00236f]" icone="📚" />
          <Card titulo="Empréstimos Ativos"     valor={dados.emprestimos_ativos}   cor="text-blue-600"  icone="🔄" />
          <Card titulo="Devoluções Atrasadas"   valor={dados.devolucoes_atrasadas} cor="text-rose-600"  icone="⚠️" />
          <Card titulo="Alunos Cadastrados"     valor={dados.total_alunos}         cor="text-teal-600"  icone="👥" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Empréstimos Recentes */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold text-[#00236f] font-serif mb-4">Empréstimos Recentes</h2>
          <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-sm">
            {loadingDash ? (
              <div className="p-8 text-center text-[#444651]">Carregando...</div>
            ) : !dados?.emprestimos_recentes?.length ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="text-4xl mb-3">📋</div>
                <p className="text-[#444651] font-medium">Nenhum empréstimo registrado</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-[#eff4ff]">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Livro</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Aluno</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Vencimento</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dados.emprestimos_recentes.map((e, i) => (
                    <tr key={e.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-[#f8f9ff]'} hover:bg-[#f0f4ff] transition-colors`}>
                      <td className="px-6 py-4 text-sm font-medium text-[#0b1c30]">{e.livro_titulo}</td>
                      <td className="px-6 py-4 text-sm text-[#444651]">{e.aluno_nome}</td>
                      <td className="px-6 py-4 text-sm text-[#444651]">{e.data_prevista_devolucao}</td>
                      <td className="px-6 py-4"><StatusBadge status={e.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Busca rápida */}
        <div>
          <h2 className="text-xl font-bold text-[#00236f] font-serif mb-4">Busca Rápida de Livros</h2>
          <div className="bg-white border border-[#e5eeff] rounded-xl p-5 shadow-sm">
            <input
              type="text"
              value={busca}
              onChange={e => setBusca(e.target.value)}
              placeholder="Digite o título do livro..."
              className="w-full border border-[#c5c5d3] rounded-lg px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#00236f]/30 focus:border-[#00236f] transition-colors bg-white"
            />

            {busca.trim().length > 0 && busca.trim().length < 2 && (
              <p className="text-xs text-[#444651] mt-2">Digite ao menos 2 caracteres...</p>
            )}

            {livrosFiltrados.length > 0 && (
              <ul className="mt-3 divide-y divide-[#e5eeff]">
                {livrosFiltrados.slice(0, 8).map(l => (
                  <li key={l.id} className="py-3 flex items-center gap-3">
                    {l.foto_capa ? (
                      <img src={l.foto_capa} alt={l.titulo} className="w-8 h-11 object-cover rounded shrink-0" />
                    ) : (
                      <div className="w-8 h-11 bg-[#eff4ff] rounded flex items-center justify-center text-xs shrink-0">📖</div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0b1c30] truncate">{l.titulo}</p>
                      <p className="text-xs text-[#444651]">{l.autor_nome}</p>
                      <span className={`text-xs font-medium ${l.quantidade_disponivel > 0 ? 'text-teal-700' : 'text-rose-600'}`}>
                        {l.quantidade_disponivel > 0 ? `${l.quantidade_disponivel} disponível(eis)` : 'Indisponível'}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {busca.trim().length >= 2 && livrosFiltrados.length === 0 && (
              <div className="mt-4 text-center text-sm text-[#444651]">
                Nenhum livro encontrado.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PainelPage
