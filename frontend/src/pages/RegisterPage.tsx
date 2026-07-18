import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus, Loader2, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../utils/api'

interface FormData {
  fullName: string
  grade: string
  schoolName: string
  email: string
  mobile: string
  password: string
  confirmPassword: string
  termsAccepted: boolean
}

interface Errors {
  [key: string]: string
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState<FormData>({
    fullName: '', grade: '', schoolName: '', email: '', mobile: '', password: '', confirmPassword: '', termsAccepted: false
  })
  const [errors, setErrors] = useState<Errors>({})
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validate = (): boolean => {
    const errs: Errors = {}
    if (!form.fullName.trim()) errs.fullName = 'Full name is required'
    else if (form.fullName.trim().length < 2) errs.fullName = 'Name must be at least 2 characters'
    if (!form.grade) errs.grade = 'Grade is required'
    if (!form.schoolName.trim()) errs.schoolName = 'School name is required'
    if (!form.email.trim()) errs.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email format'
    if (!form.mobile.trim()) errs.mobile = 'Mobile number is required'
    else if (!/^[6-9]\d{9}$/.test(form.mobile)) errs.mobile = 'Invalid 10-digit mobile number'
    if (!form.password) errs.password = 'Password is required'
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters'
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match'
    if (!form.termsAccepted) errs.termsAccepted = 'You must agree to the terms'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const res = await api.post('/auth/register', {
        fullName: form.fullName,
        grade: Number(form.grade),
        schoolName: form.schoolName,
        email: form.email,
        mobile: form.mobile,
        password: form.password,
        confirmPassword: form.confirmPassword,
        termsAccepted: form.termsAccepted
      })
      toast.success('Registration successful! Please login.')
      navigate('/login')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#4F46E5] flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gradient">Create Account</h1>
          <p className="text-[#475569] mt-2">Register for GK Quiz 2026</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#475569] mb-1">Full Name</label>
            <input type="text" name="fullName" value={form.fullName} onChange={handleChange} className="input-field" placeholder="Enter your full name" />
            {errors.fullName && <p className="text-[#EF4444] text-xs mt-1">{errors.fullName}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#475569] mb-1">Grade</label>
              <select name="grade" value={form.grade} onChange={handleChange} className="input-field">
                <option value="">Select</option>
                {[8,9,10,11,12].map(g => <option key={g} value={g}>Grade {g}</option>)}
              </select>
              {errors.grade && <p className="text-[#EF4444] text-xs mt-1">{errors.grade}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-[#475569] mb-1">School Name</label>
              <input type="text" name="schoolName" value={form.schoolName} onChange={handleChange} className="input-field" placeholder="School name" />
              {errors.schoolName && <p className="text-[#EF4444] text-xs mt-1">{errors.schoolName}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#475569] mb-1">Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} className="input-field" placeholder="you@example.com" />
            {errors.email && <p className="text-[#EF4444] text-xs mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#475569] mb-1">Mobile</label>
            <input type="tel" name="mobile" value={form.mobile} onChange={handleChange} className="input-field" placeholder="9876543210" maxLength={10} />
            {errors.mobile && <p className="text-[#EF4444] text-xs mt-1">{errors.mobile}</p>}
          </div>

          <div className="relative">
            <label className="block text-sm font-medium text-[#475569] mb-1">Password</label>
            <input type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} className="input-field pr-10" placeholder="Min 6 characters" />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-8 text-[#94A3B8] hover:text-[#0F172A] transition-colors">
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            {errors.password && <p className="text-[#EF4444] text-xs mt-1">{errors.password}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#475569] mb-1">Confirm Password</label>
            <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} className="input-field" placeholder="Re-enter password" />
            {errors.confirmPassword && <p className="text-[#EF4444] text-xs mt-1">{errors.confirmPassword}</p>}
          </div>

          <div className="flex items-start gap-3">
            <input type="checkbox" name="termsAccepted" checked={form.termsAccepted} onChange={handleChange} className="mt-1 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]/20" />
            <label className="text-sm text-[#475569]">
              I agree to the <a href="#" className="text-[#2563EB] hover:text-[#1D4ED8]">Terms & Conditions</a> and <a href="#" className="text-[#2563EB] hover:text-[#1D4ED8]">Privacy Policy</a>
            </label>
          </div>
          {errors.termsAccepted && <p className="text-[#EF4444] text-xs">{errors.termsAccepted}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Registering...</> : 'Register'}
          </button>

          <p className="text-center text-sm text-[#475569]">
            Already have an account? <Link to="/login" className="text-[#2563EB] hover:text-[#1D4ED8] font-medium">Login here</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
