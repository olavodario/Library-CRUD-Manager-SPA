import axios from 'axios'

const BASE_URL = 'http://localhost/projetos/spa12/backend/index.php'
const api = axios.create({ baseURL: BASE_URL })

export const alunoService = {
  getAll:  ()         => api.get('?resource=alunos'),
  getById: (id)       => api.get(`?resource=alunos&id=${id}`),
  create:  (data)     => api.post('?resource=alunos', data),
  update:  (id, data) => api.put(`?resource=alunos&id=${id}`, data),
  remove:  (id)       => api.delete(`?resource=alunos&id=${id}`),
}