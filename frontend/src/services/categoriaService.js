import axios from 'axios'

const BASE_URL = 'http://localhost/projetos/spa12/backend/index.php'
const api = axios.create({ baseURL: BASE_URL })

export const categoriaService = {
  getAll:  ()         => api.get('?resource=categorias'),
  getById: (id)       => api.get(`?resource=categorias&id=${id}`),
  create:  (data)     => api.post('?resource=categorias', data),
  update:  (id, data) => api.put(`?resource=categorias&id=${id}`, data),
  remove:  (id)       => api.delete(`?resource=categorias&id=${id}`),
}