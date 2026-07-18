import { useState, useEffect, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, FileQuestion, BarChart3, Settings,
  LogOut, Trophy, Search, Download, FileSpreadsheet
} from 'lucide-react'
import api from '../../utils/api'

interface Result {
  id: number
  student: { id: number; fullName: string; grade: number; schoolName: string; email: string; mobile: string }
  score: number
  totalQuestions: number
  percentage: number
  timeTaken: number
  createdAt: string
}

const navItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/leaderboard', label: 'Leaderboard', icon: Trophy },
  { path: '/admin/students', label: 'Students', icon: Users },
  { path: '/admin/questions', label: 'Questions', icon: FileQuestion },
  { path: '/admin/results', label: 'Results', icon: BarChart3 },
  { path: '/admin/quiz-config', label: 'Quiz Config', icon: Settings },
]

export default function AdminResults() {
  const location = useLocation()
  const navigate = useNavigate()
  const [results, setResults] = useState<Result[]>([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const fetchResults = async () => {
    setLoading(true)
    try {
      const params = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : ''
      const res = await api.get(`/results/all${params}`)
      if (res.data.success) {
        setResults(res.data.data.results || [])
      }
    } catch { /* empty */ }
    setLoading(false)
  }

  useEffect(() => { fetchResults() }, [searchTerm])

  const handleSearch = (e: FormEvent) => { e.preventDefault(); fetchResults() }

  const exportCSV = () => {
    const headers = ['Name', 'Grade', 'School', 'Email', 'Score', 'Total', 'Percentage', 'Time (s)', 'Date']
    const rows = results.map(r => [
      r.student?.fullName || '',
      r.student?.grade || '',
      r.student?.schoolName || '',
      r.student?.email || '',
      r.score, r.totalQuestions, r.percentage, r.timeTaken,
      new Date(r.createdAt).toLocaleDateString()
    ])
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'quiz_results.csv'; a.click()
  }

  const exportExcel = async () => {
    try {
      const res = await api.get('/admin/results/export', { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url; a.download = 'quiz_results.xlsx'; a.click()
    } catch {
      exportCSV()
    }
  }

  const handleLogout = () => { localStorage.removeItem('adminToken'); navigate('/admin') }

  return (
    <div className="min-h-screen pt-16 bg-[#F8FAFC]">
      <div className="flex">
        <aside className={`fixed md:sticky top-16 left-0 z-20 w-64 h-[calc(100vh-4rem)] bg-white border-r border-[#E2E8F0] p-4 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
          <div className="flex items-center gap-2 mb-8 px-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4F46E5] to-[#2563EB] flex items-center justify-center"><Trophy className="w-4 h-4 text-white" /></div>
            <span className="font-bold text-[#0F172A]">Admin Panel</span>
          </div>
          <nav className="space-y-1">
            {navItems.map(item => (
              <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${location.pathname === item.path ? 'bg-[#2563EB] text-white shadow-sm' : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'}`}>
                <item.icon className="w-5 h-5" /> {item.label}
              </Link>
            ))}
          </nav>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#EF4444] hover:bg-[#FEE2E2] transition-all mt-8">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </aside>

        {sidebarOpen && <div className="fixed inset-0 z-10 bg-black/50 md:hidden" onClick={() => setSidebarOpen(false)} />}

        <main className="flex-1 p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between mb-8 gap-4">
            <h1 className="text-3xl font-bold text-[#0F172A]">Results</h1>
            <div className="flex gap-2">
              <button onClick={exportCSV} className="btn-outline !py-2 !px-4 text-sm flex items-center gap-1">
                <Download className="w-4 h-4" /> CSV
              </button>
              <button onClick={exportExcel} className="btn-outline !py-2 !px-4 text-sm flex items-center gap-1">
                <FileSpreadsheet className="w-4 h-4" /> Excel
              </button>
            </div>
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex gap-2 mb-6">
            <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search by name, school, email..."
              className="input-field flex-1 !py-2 text-sm" />
            <button type="submit" className="btn-primary !py-2 flex items-center gap-1 text-sm">
              <Search className="w-4 h-4" /> Search
            </button>
          </form>

          {/* Table */}
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0]">
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Name</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Grade</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Score</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Percentage</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Time</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="py-8 text-center text-[#475569]">Loading...</td></tr>
                ) : results.length === 0 ? (
                  <tr><td colSpan={6} className="py-8 text-center text-[#475569]">No results found</td></tr>
                ) : results.map(r => (
                  <tr key={r.id} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-3 text-[#0F172A]">{r.student?.fullName}</td>
                    <td className="py-3 px-3 text-[#475569]">{r.student?.grade || '-'}</td>
                    <td className="py-3 px-3 text-[#0F172A] font-semibold">{r.score}/{r.totalQuestions}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        r.percentage >= 80 ? 'bg-[#D1FAE5] text-[#10B981]' :
                        r.percentage >= 50 ? 'bg-[#FEF3C7] text-[#F59E0B]' :
                        'bg-[#FEE2E2] text-[#EF4444]'
                      }`}>{r.percentage}%</span>
                    </td>
                    <td className="py-3 px-3 text-[#475569]">{Math.floor(r.timeTaken / 60)}m {r.timeTaken % 60}s</td>
                    <td className="py-3 px-3 text-[#94A3B8] text-xs">{new Date(r.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  )
}
