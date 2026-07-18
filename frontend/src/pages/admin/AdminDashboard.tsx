import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, FileQuestion, BarChart3, Settings,
  LogOut, Menu, X, Trophy, TrendingUp
} from 'lucide-react'
import api from '../../utils/api'

interface Stats {
  totalRegistrations: number
  totalParticipants: number
  highestScore: { score: number; student: { fullName: string; grade: number } } | null
  averageScore: number
  averagePercentage?: number
  gradeWiseCounts?: Record<string, number>
  totalQuestions?: number
}

const navItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/leaderboard', label: 'Leaderboard', icon: Trophy },
  { path: '/admin/students', label: 'Students', icon: Users },
  { path: '/admin/questions', label: 'Questions', icon: FileQuestion },
  { path: '/admin/results', label: 'Results', icon: BarChart3 },
  { path: '/admin/quiz-config', label: 'Quiz Config', icon: Settings },
]

export default function AdminDashboard() {
  const location = useLocation()
  const navigate = useNavigate()
  const [stats, setStats] = useState<Stats | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/dashboard')
        if (res.data.success) setStats(res.data.data)
      } catch { /* empty */ }
    }
    fetchStats()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    navigate('/admin')
  }

  return (
    <div className="min-h-screen pt-16 bg-[#F8FAFC]">
      {/* Mobile Sidebar Toggle */}
      <div className="fixed top-16 left-0 right-0 z-30 md:hidden bg-white border-b border-[#E2E8F0] px-4 py-2">
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] transition-all">
          {sidebarOpen ? <X className="w-5 h-5 text-[#0F172A]" /> : <Menu className="w-5 h-5 text-[#0F172A]" />}
        </button>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`fixed md:sticky top-16 left-0 z-20 w-64 h-[calc(100vh-4rem)] bg-white border-r border-[#E2E8F0] p-4 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
          <div className="flex items-center gap-2 mb-8 px-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4F46E5] to-[#2563EB] flex items-center justify-center">
              <Trophy className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-[#0F172A]">Admin Panel</span>
          </div>

          <nav className="space-y-1">
            {navItems.map(item => (
              <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  location.pathname === item.path
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
                }`}>
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            ))}
          </nav>

          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#EF4444] hover:bg-[#FEE2E2] transition-all mt-8">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && <div className="fixed inset-0 z-10 bg-black/50 md:hidden" onClick={() => setSidebarOpen(false)} />}

        {/* Main Content */}
        <main className="flex-1 p-6 md:p-8">
          <h1 className="text-3xl font-bold text-[#0F172A] mb-8">Dashboard Overview</h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="card animate-fade-in">
              <Users className="w-8 h-8 text-[#2563EB] mb-3" />
              <div className="text-3xl font-bold text-[#0F172A]">{stats?.totalRegistrations || 0}</div>
              <div className="text-sm text-[#475569]">Total Registrations</div>
            </div>
            <div className="card animate-fade-in" style={{ animationDelay: '100ms' }}>
              <TrendingUp className="w-8 h-8 text-[#10B981] mb-3" />
              <div className="text-3xl font-bold text-[#0F172A]">{stats?.totalParticipants || 0}</div>
              <div className="text-sm text-[#475569]">Total Participants</div>
            </div>
            <div className="card animate-fade-in" style={{ animationDelay: '200ms' }}>
              <Trophy className="w-8 h-8 text-[#F59E0B] mb-3" />
              <div className="text-3xl font-bold text-[#0F172A]">{stats?.highestScore?.score || 0}</div>
              <div className="text-sm text-[#475569]">Highest Score</div>
            </div>
            <div className="card animate-fade-in" style={{ animationDelay: '300ms' }}>
              <BarChart3 className="w-8 h-8 text-[#4F46E5] mb-3" />
              <div className="text-3xl font-bold text-[#0F172A]">{stats?.averageScore || 0}</div>
              <div className="text-sm text-[#475569]">Average Score</div>
            </div>
          </div>

          {/* Grade-wise Chart */}
          {stats?.gradeWiseCounts && Object.keys(stats.gradeWiseCounts).length > 0 && (
            <div className="card">
              <h2 className="text-xl font-semibold text-[#0F172A] mb-6">Grade-wise Participation</h2>
              <div className="space-y-4">
                {Object.entries(stats.gradeWiseCounts).map(([grade, count]) => {
                  const max = Math.max(...Object.values(stats.gradeWiseCounts!))
                  const pct = max > 0 ? (Number(count) / max) * 100 : 0
                  return (
                    <div key={grade}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-[#475569]">{grade}</span>
                        <span className="text-[#0F172A] font-medium">{count} students</span>
                      </div>
                      <div className="h-3 bg-[#E2E8F0] rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-[#2563EB] to-[#4F46E5] rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
