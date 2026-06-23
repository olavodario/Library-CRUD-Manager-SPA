import axios from 'axios';

const BASE_URL = 'http://localhost/projetos/spa12/backend/index.php';

const api = axios.create({
  baseURL: BASE_URL
})

export const editoraService = {
  getAll: () => api.get('?resource=editoras'),
  getById: (id) => api.get(`?resource=editoras&id=${id}`),
  create: (data) => api.post('?resource=editoras', data),
  update: (id, data) => api.put(`?resource=editoras&id=${id}`, data),
  remove: (id) => api.delete(`?resource=editoras&id=${id}`),
}

