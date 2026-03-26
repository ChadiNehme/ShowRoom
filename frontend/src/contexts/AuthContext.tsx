import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { adminLogin as apiLogin } from '@/services/adminAPI'

interface AuthContextType {
  token: string | null
  adminName: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(null)
  const [adminName, setAdminName] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  // Load token from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('adminToken')
    const storedName = localStorage.getItem('adminName')
    if (storedToken) {
      setToken(storedToken)
      setAdminName(storedName)
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const data = await apiLogin(email, password)
      setToken(data.token)
      setAdminName(data.admin.name)
      localStorage.setItem('adminToken', data.token)
      localStorage.setItem('adminName', data.admin.name)
    } catch (error) {
      throw error
    }
  }

  const logout = () => {
    setToken(null)
    setAdminName(null)
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminName')
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        adminName,
        isAuthenticated: !!token,
        login,
        logout,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

