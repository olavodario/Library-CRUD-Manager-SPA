import axios from 'axios'

const BASE_URL = 'http://localhost/projetos/spa12/backend/index.php'
const api = axios.create({ baseURL: BASE_URL })

export const livroService = {
  getAll:  ()         => api.get('?resource=livros'),
  getById: (id)       => api.get(`?resource=livros&id=${id}`),
  create:  (data)     => api.post('?resource=livros', data),
  update:  (id, data) => api.put(`?resource=livros&id=${id}`, data),
  remove:  (id)       => api.delete(`?resource=livros&id=${id}`),
}