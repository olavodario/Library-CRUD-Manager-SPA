import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const BASE_URL = 'http://localhost/projetos/spa12/backend/index.php'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('spa12_token')
    const nome  = localStorage.getItem('spa12_nome')
    if (token && nome) {
      setUsuario({ token, nome })
    }
    setCarregando(false)
  }, [])

  async function login(email, senha) {
    const res = await axios.post(
      `${BASE_URL}?resource=auth&action=login`,
      { email, senha },
      { withCredentials: true }
    )
    const { token, nome } = res.data.data
    localStorage.setItem('spa12_token', token)
    localStorage.setItem('spa12_nome', nome)
    setUsuario({ token, nome })
  }

  function logout() {
    axios.post(`${BASE_URL}?resource=auth&action=logout`, {}, { withCredentials: true })
    localStorage.removeItem('spa12_token')
    localStorage.removeItem('spa12_nome')
    setUsuario(null)
  }

  return (
    <AuthContext.Provider value={{ usuario, login, logout, carregando }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}