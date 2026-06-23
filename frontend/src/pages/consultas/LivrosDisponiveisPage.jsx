import { useEffect, useState } from 'react'
import { emprestimoService } from '../../services/emprestimoService'

function LivrosDisponiveisPage() {
  const [livros, setLivros] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)

  useEffect(() => {
    emprestimoService.livrosDisponiveis()
      .then(res => setLivros(res.data.data))
      .catch(() => setErro('Erro ao carregar livros disponíveis'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-[#444651]">Carregando...</p>
  if (erro)    return <p className="text-red-500">{erro}</p>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#00236f] font-serif">Livros Disponíveis</h1>
        <p className="text-[#444651] mt-1">Livros com exemplares disponíveis para empréstimo.</p>
      </div>

      <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-[#eff4ff]">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Capa</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Título</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Autor</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Editora</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Disponíveis</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#444651] uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody>
            {livros.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="text-5xl mb-4">📚</div>
                    <p className="text-[#444651] font-medium">Nenhum livro disponível no momento</p>
                  </div>
                </td>
              </tr>
            ) : (
              livros.map((l, i) => (
                <tr key={l.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-[#f8f9ff]'} hover:bg-[#f0f4ff] transition-colors`}>
                  <td className="px-6 py-4">
                    {l.foto_capa ? (
                      <img src={l.foto_capa} alt={l.titulo} className="w-9 h-12 object-cover rounded" />
                    ) : (
                      <div className="w-9 h-12 bg-[#eff4ff] rounded flex items-center justify-center text-sm">📖</div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-[#0b1c30]">{l.titulo}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{l.autor_nome ?? '—'}</td>
                  <td className="px-6 py-4 text-sm text-[#444651]">{l.editora_nome ?? '—'}</td>
                  <td className="px-6 py-4 text-sm text-[#0b1c30] font-medium">
                    {l.quantidade_disponivel} / {l.quantidade_total}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700">
                      Disponível
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default LivrosDisponiveisPage
