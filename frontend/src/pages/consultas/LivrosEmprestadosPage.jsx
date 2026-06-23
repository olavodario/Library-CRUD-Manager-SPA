import { useEffect, useState } from 'react'
import { emprestimoService } from '../../services/emprestimoService'

function StatusBadge({ status }) {
  const estilos = {
    ativo:    'bg-blue-50 text-blue-700',
    atrasado: 'bg-rose-50 text-rose-700',
  }
  const labels = {
    ativo:    'Ativo',
    atrasado: 'Atrasado',
  }
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${estilos[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {labels[status] ?? status}
    </span>
  )
}

function LivrosEmprestadosPage() {
  const [emprestimos, setEmprestimos] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)

  useEffect(() => {
    emprestimoService.livrosEmprestados()
      .then(res => setEmprestimos(res.data.data))
      .catch(() => setErro('Erro ao carregar livros emprestados'))
      .finally(() => setLoading(false))
  }, [])

  const hoje = new Date().toISOString().split('T')[0]

  if (loading) return <p className="text-[#444651]">Carregando...</p>
  if (erro)    return <p className="text-red-500">{erro}</p>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#00236f] font-serif">Livros Emprestados</h1>
        <p className="text-[#444651] mt-1">Todos os livros atualmente em posse de alunos.</p>
      </div>

      <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-[#eff4ff]">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Título</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Aluno</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Data Empréstimo</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Previsão Devolução</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody>
            {emprestimos.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="text-5xl mb-4">📚</div>
                    <p className="text-[#444651] font-medium">Nenhum livro emprestado no momento</p>
                  </div>
                </td>
              </tr>
            ) : (
              emprestimos.map((e, i) => (
                <tr key={e.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-[#f8f9ff]'} hover:bg-[#f0f4ff] transition-colors`}>
                  <td className="px-6 py-4 text-sm font-medium text-[#0b1c30]">{e.livro_titulo}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{e.aluno_nome}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{e.data_emprestimo}</td>
                  <td className={`px-6 py-4 text-sm font-medium ${e.data_prevista_devolucao < hoje ? 'text-rose-600' : 'text-[#444651]'}`}>
                    {e.data_prevista_devolucao}
                  </td>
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

export default LivrosEmprestadosPage
