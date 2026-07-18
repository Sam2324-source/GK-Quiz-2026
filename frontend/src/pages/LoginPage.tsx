import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn, Loader2, Mail, Smartphone, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [mode, setMode] = useState<'email' | 'mobile'>('email')
  const [emailOrMobile, setEmailOrMobile] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!emailOrMobile.trim() || !password.trim()) {
      toast.error('Please fill in all fields')
      return
    }
    setLoading(true)
    try {
      await login(emailOrMobile, password)
      navigate('/dashboard')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen flex items-center justify-center">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#4F46E5] flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gradient">Welcome Back</h1>
          <p className="text-[#475569] mt-2">Login to your GK Quiz account</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-5">
          <div>
            <div className="flex gap-2 mb-4">
              <button type="button" onClick={() => { setMode('email'); setEmailOrMobile('') }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${mode === 'email' ? 'bg-[#2563EB] text-white' : 'bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F1F5F9]'}`}>
                <Mail className="w-4 h-4" /> Email
              </button>
              <button type="button" onClick={() => { setMode('mobile'); setEmailOrMobile('') }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${mode === 'mobile' ? 'bg-[#4F46E5] text-white' : 'bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F1F5F9]'}`}>
                <Smartphone className="w-4 h-4" /> Mobile
              </button>
            </div>

            <label className="block text-sm font-medium text-[#475569] mb-1">
              {mode === 'email' ? 'Email Address' : 'Mobile Number'}
            </label>
            <input
              type={mode === 'email' ? 'email' : 'tel'}
              value={emailOrMobile}
              onChange={(e) => setEmailOrMobile(e.target.value)}
              className="input-field"
              placeholder={mode === 'email' ? 'you@example.com' : '9876543210'}
              maxLength={mode === 'mobile' ? 10 : undefined}
            />
          </div>

          <div className="relative">
            <label className="block text-sm font-medium text-[#475569] mb-1">Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field pr-10"
              placeholder="Enter your password"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-8 text-[#94A3B8] hover:text-[#0F172A] transition-colors">
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Logging in...</> : 'Login'}
          </button>

          <p className="text-center text-sm text-[#475569]">
            Don't have an account? <Link to="/register" className="text-[#2563EB] hover:text-[#1D4ED8] font-medium">Register here</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
