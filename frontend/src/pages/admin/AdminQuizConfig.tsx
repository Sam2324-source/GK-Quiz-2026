import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, FileQuestion, BarChart3, Settings,
  LogOut, Trophy, Calendar, Clock, Save, Loader2
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../utils/api'

interface QuizConfig {
  quizDate: string
  startTime: string
  endTime: string
  duration: number
  totalQuestions: number
}

const navItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/leaderboard', label: 'Leaderboard', icon: Trophy },
  { path: '/admin/students', label: 'Students', icon: Users },
  { path: '/admin/questions', label: 'Questions', icon: FileQuestion },
  { path: '/admin/results', label: 'Results', icon: BarChart3 },
  { path: '/admin/quiz-config', label: 'Quiz Config', icon: Settings },
]

export default function AdminQuizConfig() {
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [config, setConfig] = useState<QuizConfig>({
    quizDate: '', startTime: '', endTime: '', duration: 25, totalQuestions: 50
  })

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await api.get('/quiz/config')
        if (res.data.success) {
          const data = res.data.data
          setConfig({
            quizDate: data.quizDate ? data.quizDate.split('T')[0] : '',
            startTime: data.startTime || '',
            endTime: data.endTime || '',
            duration: data.duration || 25,
            totalQuestions: data.totalQuestions || 50
          })
        }
      } catch { /* empty */ }
      setLoading(false)
    }
    fetchConfig()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.post('/admin/quiz/configure', {
        quizDate: config.quizDate,
        startTime: `${config.quizDate}T${config.startTime}`,
        endTime: `${config.quizDate}T${config.endTime}`
      })
      toast.success('Quiz configuration saved!')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save')
    } finally {
      setSaving(false)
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
          <h1 className="text-3xl font-bold text-[#0F172A] mb-8">Quiz Configuration</h1>

          {loading ? (
            <div className="card text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto text-[#2563EB]" /></div>
          ) : (
            <div className="max-w-2xl">
              {/* Current Config */}
              <div className="card mb-6">
                <h2 className="text-lg font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-[#2563EB]" /> Current Configuration
                </h2>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
                    <div className="text-[#475569] mb-1">Quiz Date</div>
                    <div className="text-[#0F172A] font-medium">{config.quizDate ? new Date(config.quizDate).toLocaleDateString() : 'Not set'}</div>
                  </div>
                  <div className="bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
                    <div className="text-[#475569] mb-1">Start Time</div>
                    <div className="text-[#0F172A] font-medium">{config.startTime || 'Not set'}</div>
                  </div>
                  <div className="bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
                    <div className="text-[#475569] mb-1">End Time</div>
                    <div className="text-[#0F172A] font-medium">{config.endTime || 'Not set'}</div>
                  </div>
                  <div className="bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
                    <div className="text-[#475569] mb-1">Duration</div>
                    <div className="text-[#0F172A] font-medium">{config.duration} minutes</div>
                  </div>
                </div>
              </div>

              {/* Edit Config */}
              <div className="card">
                <h2 className="text-lg font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#4F46E5]" /> Update Configuration
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#475569] mb-1">Quiz Date</label>
                    <input type="date" value={config.quizDate} onChange={e => setConfig(c => ({ ...c, quizDate: e.target.value }))} className="input-field" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#475569] mb-1">Start Time</label>
                      <input type="time" value={config.startTime} onChange={e => setConfig(c => ({ ...c, startTime: e.target.value }))} className="input-field" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#475569] mb-1">End Time</label>
                      <input type="time" value={config.endTime} onChange={e => setConfig(c => ({ ...c, endTime: e.target.value }))} className="input-field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#475569] mb-1">Duration (minutes)</label>
                      <input type="number" value={config.duration} onChange={e => setConfig(c => ({ ...c, duration: Number(e.target.value) }))} className="input-field" min={1} max={120} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#475569] mb-1">Total Questions</label>
                      <input type="number" value={config.totalQuestions} onChange={e => setConfig(c => ({ ...c, totalQuestions: Number(e.target.value) }))} className="input-field" min={1} max={200} />
                    </div>
                  </div>
                  <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
                    {saving ? <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</> : <><Save className="w-5 h-5" /> Save Configuration</>}
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
