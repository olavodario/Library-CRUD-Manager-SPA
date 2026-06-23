import { useEffect, useState } from 'react'
import { emprestimoService } from '../../services/emprestimoService'

function AlunosComEmprestimoPage() {
  const [alunos, setAlunos] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)

  useEffect(() => {
    emprestimoService.alunosComEmprestimo()
      .then(res => setAlunos(res.data.data))
      .catch(() => setErro('Erro ao carregar alunos com empréstimos'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-[#444651]">Carregando...</p>
  if (erro)    return <p className="text-red-500">{erro}</p>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#00236f] font-serif">Alunos com Empréstimos</h1>
        <p className="text-[#444651] mt-1">Alunos que possuem livros ativos na biblioteca.</p>
      </div>

      <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-[#eff4ff]">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Nome</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Matrícula</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Turma</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Empréstimos Ativos</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Situação</th>
            </tr>
          </thead>
          <tbody>
            {alunos.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="text-5xl mb-4">👥</div>
                    <p className="text-[#444651] font-medium">Nenhum aluno com empréstimo ativo</p>
                  </div>
                </td>
              </tr>
            ) : (
              alunos.map((a, i) => {
                const atrasado = parseInt(a.tem_atraso) > 0
                return (
                  <tr
                    key={a.id}
                    className={`${i % 2 === 0 ? 'bg-white' : 'bg-[#f8f9ff]'} hover:bg-[#f0f4ff] transition-colors ${atrasado ? 'border-l-2 border-rose-400' : ''}`}
                  >
                    <td className={`px-6 py-4 text-sm font-medium ${atrasado ? 'text-rose-700' : 'text-[#0b1c30]'}`}>
                      {a.nome}
                    </td>
                    <td className="px-6 py-4 text-sm text-[#444651]">{a.matricula}</td>
                    <td className="px-6 py-4 text-sm text-[#444651]">{a.turma ?? '—'}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-[#0b1c30]">{a.total_emprestimos_ativos}</td>
                    <td className="px-6 py-4">
                      {atrasado ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
                          Com atraso
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700">
                          Em dia
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AlunosComEmprestimoPage
