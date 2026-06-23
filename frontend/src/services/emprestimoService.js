import axios from 'axios'

const BASE_URL = 'http://localhost/projetos/spa12/backend/index.php'
const api = axios.create({ baseURL: BASE_URL })

export const emprestimoService = {
  getAll:              ()     => api.get('?resource=emprestimos'),
  create:              (data) => api.post('?resource=emprestimos', data),
  devolver:            (id)   => api.put(`?resource=emprestimos&id=${id}&action=devolver`),
  remove:              (id)   => api.delete(`?resource=emprestimos&id=${id}`),
  livrosEmprestados:   ()     => api.get('?resource=emprestimos&action=livros-emprestados'),
  livrosDisponiveis:   ()     => api.get('?resource=emprestimos&action=livros-disponiveis'),
  alunosComEmprestimo: ()     => api.get('?resource=emprestimos&action=alunos-com-emprestimo'),
  dashboard:           ()     => api.get('?resource=emprestimos&action=dashboard'),
}
