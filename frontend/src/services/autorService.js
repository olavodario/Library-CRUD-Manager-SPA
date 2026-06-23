import axios from 'axios'

const BASE_URL = 'http://localhost/projetos/spa12/backend/index.php'
const api = axios.create({ baseURL: BASE_URL })

export const autorService = {
  getAll:  ()         => api.get('?resource=autores'),
  getById: (id)       => api.get(`?resource=autores&id=${id}`),
  create:  (data)     => api.post('?resource=autores', data),
  update:  (id, data) => api.put(`?resource=autores&id=${id}`, data),
  remove:  (id)       => api.delete(`?resource=autores&id=${id}`),
}