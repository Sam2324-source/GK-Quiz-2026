import { useState, useEffect, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, FileQuestion, BarChart3, Settings,
  LogOut, Menu, X, Trophy, Search, ChevronLeft, ChevronRight,
  Download, FileSpreadsheet, Medal, Clock, Award, TrendingUp
} from 'lucide-react'
import api from '../../utils/api'

interface LeaderboardEntry {
  rank: number
  student: { id: number; fullName: string; grade: number; schoolName: string; email: string; mobile: string }
  score: number
  percentage: number
  timeTaken: number
  submittedAt: string
  certificateId: string | null
}

interface Pagination {
  total: number; page: number; limit: number; totalPages: number
}

const navItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/leaderboard', label: 'Leaderboard', icon: Trophy },
  { path: '/admin/students', label: 'Students', icon: Users },
  { path: '/admin/questions', label: 'Questions', icon: FileQuestion },
  { path: '/admin/results', label: 'Results', icon: BarChart3 },
  { path: '/admin/quiz-config', label: 'Quiz Config', icon: Settings },
]

export default function AdminLeaderboard() {
  const location = useLocation()
  const navigate = useNavigate()
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 20, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [gradeFilter, setGradeFilter] = useState('')
  const [sortBy, setSortBy] = useState('score')
  const [sortOrder, setSortOrder] = useState('desc')

  const fetchLeaderboard = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(pagination.page),
        limit: '20',
        sortBy,
        sortOrder,
      })
      if (search) params.append('search', search)
      if (gradeFilter) params.append('grade', gradeFilter)
      const res = await api.get(`/admin/leaderboard?${params}`)
      if (res.data.success) {
        setEntries(res.data.data.leaderboard || [])
        setPagination(res.data.data.pagination || { total: 0, page: 1, limit: 20, totalPages: 0 })
      }
    } catch { /* empty */ }
    setLoading(false)
  }

  useEffect(() => { fetchLeaderboard() }, [pagination.page, sortBy, sortOrder])

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    setPagination(p => ({ ...p, page: 1 }))
    fetchLeaderboard()
  }

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(o => o === 'desc' ? 'asc' : 'desc')
    } else {
      setSortBy(field); setSortOrder('desc')
    }
    setPagination(p => ({ ...p, page: 1 }))
  }

  const exportCSV = async () => {
    try {
      const headers: Record<string, string> = { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }
      const res = await api.get('/admin/leaderboard/export/csv', { headers, responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a'); a.href = url; a.download = 'gk_quiz_leaderboard.csv'; a.click()
    } catch { /* empty */ }
  }

  const exportExcel = async () => {
    try {
      const headers: Record<string, string> = { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }
      const res = await api.get('/admin/leaderboard/export/excel', { headers, responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a'); a.href = url; a.download = 'gk_quiz_leaderboard.xlsx'; a.click()
    } catch { /* empty */ }
  }

  const handleLogout = () => { localStorage.removeItem('adminToken'); navigate('/admin') }

  const SortIcon = ({ field }: { field: string }) => (
    <span className="ml-1 inline-block text-xs opacity-50">
      {sortBy === field ? (sortOrder === 'desc' ? '\u25BC' : '\u25B2') : '\u25B4\u25BE'}
    </span>
  )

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
            <div>
              <h1 className="text-3xl font-bold text-[#0F172A]">Leaderboard</h1>
              <p className="text-sm text-[#475569] mt-1">{pagination.total} participants ranked</p>
            </div>
            <div className="flex gap-2">
              <button onClick={exportCSV} className="btn-outline !py-2 !px-4 text-sm flex items-center gap-1">
                <Download className="w-4 h-4" /> CSV
              </button>
              <button onClick={exportExcel} className="btn-outline !py-2 !px-4 text-sm flex items-center gap-1">
                <FileSpreadsheet className="w-4 h-4" /> Excel
              </button>
            </div>
          </div>

          {/* Top 3 Cards */}
          {!loading && entries.length >= 3 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {[1, 0, 2].map(idx => {
                const e = entries[idx]; const colors = ['bg-[#FEF3C7] border-[#F59E0B]', 'bg-[#F1F5F9] border-[#94A3B8]', 'bg-[#FEF2F2] border-[#EF4444]']
                const medals = [<Award key="g" className="w-6 h-6 text-[#F59E0B]" />, <Medal key="s" className="w-6 h-6 text-[#94A3B8]" />, <Medal key="b" className="w-6 h-6 text-[#EF4444]" />]
                return (
                  <div key={idx} className={`card border-2 ${colors[idx]} animate-fade-in`} style={{ animationDelay: `${idx * 150}ms` }}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl font-bold text-[#0F172A]">#{e ? e.rank : '-'}</span>
                      {medals[idx]}
                    </div>
                    <div className="text-lg font-semibold text-[#0F172A]">{e?.student.fullName || '-'}</div>
                    <div className="text-sm text-[#475569]">Grade {e?.student.grade || '-'} | {e?.student.schoolName || '-'}</div>
                    <div className="mt-3 flex gap-4 text-sm">
                      <span className="font-bold text-[#2563EB]">{e?.score || 0}/50</span>
                      <span className="font-bold text-[#10B981]">{e?.percentage || 0}%</span>
                      <span className="text-[#475569] flex items-center gap-1"><Clock className="w-3 h-3" />{e ? `${Math.floor(e.timeTaken / 60)}m ${e.timeTaken % 60}s` : '-'}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Search & Filter */}
          <form onSubmit={handleSearch} className="card mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search name, school, email..." className="input-field !py-2 text-sm" />
              <select value={gradeFilter} onChange={e => setGradeFilter(e.target.value)} className="input-field !py-2 text-sm">
                <option value="">All Grades</option>
                {[8,9,10,11,12].map(g => <option key={g} value={g}>Grade {g}</option>)}
              </select>
              <button type="submit" className="btn-primary !py-2 flex items-center gap-2 text-sm justify-center">
                <Search className="w-4 h-4" /> Search
              </button>
            </div>
          </form>

          {/* Table */}
          <div className="card overflow-x-auto animate-fade-in">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0]">
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Rank</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Student Name</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Grade</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">School</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium cursor-pointer" onClick={() => handleSort('score')}>
                    Score <SortIcon field="score" />
                  </th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium cursor-pointer" onClick={() => handleSort('percentage')}>
                    % <SortIcon field="percentage" />
                  </th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium cursor-pointer" onClick={() => handleSort('timeTaken')}>
                    Time <SortIcon field="timeTaken" />
                  </th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium cursor-pointer" onClick={() => handleSort('submittedAt')}>
                    Submitted <SortIcon field="submittedAt" />
                  </th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Certificate</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={9} className="py-8 text-center text-[#475569]">Loading...</td></tr>
                ) : entries.length === 0 ? (
                  <tr><td colSpan={9} className="py-8 text-center text-[#475569]">No leaderboard data yet</td></tr>
                ) : entries.map(e => (
                  <tr key={`${e.student.id}-${e.submittedAt}`} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                        e.rank === 1 ? 'bg-[#FEF3C7] text-[#F59E0B]' :
                        e.rank === 2 ? 'bg-[#F1F5F9] text-[#64748B]' :
                        e.rank === 3 ? 'bg-[#FEF2F2] text-[#EF4444]' : 'text-[#475569]'
                      }`}>{e.rank}</span>
                    </td>
                    <td className="py-3 px-3 text-[#0F172A] font-medium">{e.student.fullName}</td>
                    <td className="py-3 px-3 text-[#475569]">{e.student.grade}</td>
                    <td className="py-3 px-3 text-[#475569] max-w-[150px] truncate">{e.student.schoolName}</td>
                    <td className="py-3 px-3 font-semibold text-[#0F172A]">{e.score}/50</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        e.percentage >= 80 ? 'bg-[#D1FAE5] text-[#10B981]' :
                        e.percentage >= 50 ? 'bg-[#FEF3C7] text-[#F59E0B]' : 'bg-[#FEE2E2] text-[#EF4444]'
                      }`}>{e.percentage}%</span>
                    </td>
                    <td className="py-3 px-3 text-[#475569]">{Math.floor(e.timeTaken / 60)}m {e.timeTaken % 60}s</td>
                    <td className="py-3 px-3 text-[#94A3B8] text-xs">{new Date(e.submittedAt).toLocaleDateString()}</td>
                    <td className="py-3 px-3">
                      {e.certificateId ? (
                        <span className="text-[#10B981] text-xs font-medium">Issued</span>
                      ) : (
                        <span className="text-[#94A3B8] text-xs">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button onClick={() => setPagination(p => ({ ...p, page: Math.max(1, p.page - 1) }))}
                disabled={pagination.page === 1}
                className="p-2 rounded-lg bg-white border border-[#E2E8F0] hover:bg-[#F1F5F9] transition-all disabled:opacity-30">
                <ChevronLeft className="w-4 h-4 text-[#0F172A]" />
              </button>
              <span className="text-sm text-[#475569]">Page {pagination.page} of {pagination.totalPages}</span>
              <button onClick={() => setPagination(p => ({ ...p, page: Math.min(p.totalPages, p.page + 1) }))}
                disabled={pagination.page === pagination.totalPages}
                className="p-2 rounded-lg bg-white border border-[#E2E8F0] hover:bg-[#F1F5F9] transition-all disabled:opacity-30">
                <ChevronRight className="w-4 h-4 text-[#0F172A]" />
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
