import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import api from '../utils/api'

interface Student {
  id: number
  fullName: string
  email: string
  mobile: string
  grade: number
  schoolName: string
  createdAt?: string
}

interface AuthContextType {
  student: Student | null
  token: string | null
  login: (credential: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [student, setStudent] = useState<Student | null>(null)
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  const fetchProfile = useCallback(async (authToken: string) => {
    try {
      const res = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${authToken}` }
      })
      setStudent(res.data.data)
    } catch {
      localStorage.removeItem('token')
      setToken(null)
      setStudent(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (token) {
      fetchProfile(token)
    } else {
      setLoading(false)
    }
  }, [token, fetchProfile])

  const login = async (credential: string, password: string) => {
    const res = await api.post('/auth/login', { credential, password })
    const responseData = res.data.data
    if (!responseData || !responseData.token) {
      throw new Error('Login failed: no token returned')
    }
    localStorage.setItem('token', responseData.token)
    setToken(responseData.token)
    setStudent(responseData.student)
    toast.success('Login successful!')
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('adminToken')
    setToken(null)
    setStudent(null)
    toast.success('Logged out successfully')
  }

  return (
    <AuthContext.Provider value={{ student, token, login, logout, isAuthenticated: !!token, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
