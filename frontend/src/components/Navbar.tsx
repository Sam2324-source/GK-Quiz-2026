import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Trophy, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { student, logout, isAuthenticated } = useAuth()
  const location = useLocation()

  const isAdmin = location.pathname.startsWith('/admin')
  if (isAdmin) return null

  const isActive = (path: string) => location.pathname === path

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-[#E2E8F0] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#4F46E5] flex items-center justify-center group-hover:shadow-lg group-hover:shadow-[#2563EB]/30 transition-all duration-300">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gradient hidden sm:block">GK Quiz 2026</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <Link to="/" className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive('/') ? 'bg-[#2563EB] text-white' : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'}`}>Home</Link>
            {!isAuthenticated ? (
              <>
                <Link to="/register" className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive('/register') ? 'bg-[#2563EB] text-white' : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'}`}>Register</Link>
                <Link to="/login" className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive('/login') ? 'bg-[#2563EB] text-white' : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'}`}>Login</Link>
              </>
            ) : (
              <>
                <Link to="/dashboard" className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive('/dashboard') ? 'bg-[#2563EB] text-white' : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'}`}>Dashboard</Link>
                <button onClick={logout} className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium text-[#475569] hover:text-[#EF4444] hover:bg-[#F1F5F9] transition-all duration-200">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button onClick={() => setOpen(!open)} className="p-2 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] transition-all duration-200">
              {open ? <X className="w-5 h-5 text-[#0F172A]" /> : <Menu className="w-5 h-5 text-[#0F172A]" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-white border-t border-[#E2E8F0] animate-slide-up shadow-lg">
          <div className="px-4 py-3 space-y-1">
            <Link to="/" onClick={() => setOpen(false)} className="block px-4 py-2 rounded-lg text-sm font-medium text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-all">Home</Link>
            {!isAuthenticated ? (
              <>
                <Link to="/register" onClick={() => setOpen(false)} className="block px-4 py-2 rounded-lg text-sm font-medium text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-all">Register</Link>
                <Link to="/login" onClick={() => setOpen(false)} className="block px-4 py-2 rounded-lg text-sm font-medium text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-all">Login</Link>
              </>
            ) : (
              <>
                <Link to="/dashboard" onClick={() => setOpen(false)} className="block px-4 py-2 rounded-lg text-sm font-medium text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-all">Dashboard</Link>
                <button onClick={() => { logout(); setOpen(false) }} className="w-full text-left flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium text-[#475569] hover:text-[#EF4444] hover:bg-[#F1F5F9] transition-all">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
