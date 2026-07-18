import { useState, useEffect, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import api from '../utils/api'

export default function AdminRoute({ children }: { children: ReactNode }) {
  const [validating, setValidating] = useState(true)
  const [valid, setValid] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    if (!token) {
      setValid(false)
      setValidating(false)
      return
    }
    api.get('/admin/dashboard')
      .then(() => {
        setValid(true)
        setValidating(false)
      })
      .catch(() => {
        localStorage.removeItem('adminToken')
        setValid(false)
        setValidating(false)
      })
  }, [])

  if (validating) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!valid) {
    return <Navigate to="/admin" replace />
  }

  return <>{children}</>
}
