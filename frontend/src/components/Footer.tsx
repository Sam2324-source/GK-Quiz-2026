import { Link, useLocation } from 'react-router-dom'
import { Trophy, Mail, Phone, Shield } from 'lucide-react'

export default function Footer() {
  const location = useLocation()
  if (location.pathname.startsWith('/admin') || location.pathname === '/quiz') return null

  return (
    <footer className="bg-white border-t border-[#E2E8F0] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#4F46E5] flex items-center justify-center">
                <Trophy className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gradient">GK Quiz 2026</span>
            </Link>
            <p className="text-[#475569] text-sm leading-relaxed max-w-md">
              A premier General Knowledge competition for students in grades 8-12.
              Test your knowledge across multiple domains and earn certificates.
            </p>
          </div>

          <div>
            <h3 className="text-[#0F172A] font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="text-[#475569] hover:text-[#2563EB] transition-colors">Home</Link></li>
              <li><Link to="/register" className="text-[#475569] hover:text-[#2563EB] transition-colors">Register</Link></li>
              <li><Link to="/login" className="text-[#475569] hover:text-[#2563EB] transition-colors">Login</Link></li>
              <li><Link to="/admin" className="text-[#475569] hover:text-[#2563EB] transition-colors flex items-center gap-1"><Shield className="w-3 h-3" /> Admin</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[#0F172A] font-semibold mb-4">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-[#475569]">
                <Mail className="w-4 h-4 text-[#2563EB]" /> info@gkquiz2026.com
              </li>
              <li className="flex items-center gap-2 text-[#475569]">
                <Phone className="w-4 h-4 text-[#4F46E5]" /> +91 98765 43210
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#E2E8F0] mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[#94A3B8] text-sm">&copy; 2026 GK Quiz. All rights reserved.</p>
          <div className="flex items-center gap-4 text-sm">
            <a href="#" className="text-[#94A3B8] hover:text-[#2563EB] transition-colors">Privacy Policy</a>
            <a href="#" className="text-[#94A3B8] hover:text-[#2563EB] transition-colors">Terms & Conditions</a>
            <a href="#" className="text-[#94A3B8] hover:text-[#2563EB] transition-colors">FAQ</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
