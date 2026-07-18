import { useState, useEffect, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, FileQuestion, BarChart3, Settings,
  LogOut, Menu, Trophy, Plus, Trash2, Edit, Upload, X, ChevronDown, ChevronUp, Loader2
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../utils/api'

interface Question {
  id: number
  questionText: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  correctAnswer: string
  difficulty: string
  topic: string
}

const navItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/leaderboard', label: 'Leaderboard', icon: Trophy },
  { path: '/admin/students', label: 'Students', icon: Users },
  { path: '/admin/questions', label: 'Questions', icon: FileQuestion },
  { path: '/admin/results', label: 'Results', icon: BarChart3 },
  { path: '/admin/quiz-config', label: 'Quiz Config', icon: Settings },
]

const emptyQuestion = { questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'A', difficulty: 'MEDIUM', topic: '' }

const optionLabels = ['A', 'B', 'C', 'D']

export default function AdminQuestions() {
  const location = useLocation()
  const navigate = useNavigate()
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState(emptyQuestion)
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [filterDifficulty, setFilterDifficulty] = useState('')
  const [csvFile, setCsvFile] = useState<File | null>(null)

  const fetchQuestions = async () => {
    setLoading(true)
    try {
      const params = filterDifficulty ? `?difficulty=${filterDifficulty}` : ''
      const res = await api.get(`/admin/questions${params}`)
      setQuestions(res.data.data?.questions || [])
    } catch { /* empty */ }
    setLoading(false)
  }

  useEffect(() => { fetchQuestions() }, [filterDifficulty])

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.questionText.trim() || !form.optionA.trim() || !form.optionB.trim() || !form.optionC.trim() || !form.optionD.trim()) {
      toast.error('Please fill in all fields')
      return
    }
    try {
      if (editId !== null) {
        await api.put(`/admin/questions/${editId}`, form)
        toast.success('Question updated!')
      } else {
        await api.post('/admin/questions', form)
        toast.success('Question added!')
      }
      setShowModal(false)
      setEditId(null)
      setForm(emptyQuestion)
      fetchQuestions()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save question')
    }
  }

  const handleEdit = (q: Question) => {
    setEditId(q.id)
    setForm({ questionText: q.questionText, optionA: q.optionA, optionB: q.optionB, optionC: q.optionC, optionD: q.optionD, correctAnswer: q.correctAnswer, difficulty: q.difficulty, topic: q.topic })
    setShowModal(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this question?')) return
    try {
      await api.delete(`/admin/questions/${id}`)
      toast.success('Question deleted!')
      fetchQuestions()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    }
  }

  const handleCsvImport = async () => {
    if (!csvFile) return
    const formData = new FormData()
    formData.append('file', csvFile)
    try {
      await api.post('/admin/questions/import', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Questions imported successfully!')
      setCsvFile(null)
      fetchQuestions()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Import failed')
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
            <h1 className="text-3xl font-bold text-[#0F172A]">Questions ({questions.length})</h1>
            <div className="flex gap-2 flex-wrap">
              <label className="btn-outline !py-2 !px-4 text-sm flex items-center gap-1 cursor-pointer">
                <Upload className="w-4 h-4" /> Import CSV
                <input type="file" accept=".csv" className="hidden" onChange={(e) => setCsvFile(e.target.files?.[0] || null)} />
              </label>
              {csvFile && (
                <button onClick={handleCsvImport} className="btn-primary !py-2 !px-4 text-sm flex items-center gap-1">
                  <Upload className="w-4 h-4" /> Upload {csvFile.name}
                </button>
              )}
              <button onClick={() => { setEditId(null); setForm(emptyQuestion); setShowModal(true) }} className="btn-primary !py-2 !px-4 text-sm flex items-center gap-1">
                <Plus className="w-4 h-4" /> Add Question
              </button>
            </div>
          </div>

          {/* Filter */}
          <div className="flex gap-2 mb-4">
            <select value={filterDifficulty} onChange={e => setFilterDifficulty(e.target.value)} className="input-field !py-2 !w-auto text-sm">
              <option value="">All Difficulties</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </div>

          {/* Questions List */}
          <div className="space-y-3">
            {loading ? (
              <div className="card text-center py-8 text-[#475569]"><Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#2563EB]" /> Loading...</div>
            ) : questions.length === 0 ? (
              <div className="card text-center py-8 text-[#475569]">No questions found</div>
            ) : questions.map(q => (
              <div key={q.id} className="card !p-0 overflow-hidden">
                <div className="flex items-center gap-3 p-4 cursor-pointer" onClick={() => setExpandedId(expandedId === q.id ? null : q.id)}>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    q.difficulty === 'EASY' ? 'bg-[#D1FAE5] text-[#10B981]' :
                    q.difficulty === 'HARD' ? 'bg-[#FEE2E2] text-[#EF4444]' :
                    'bg-[#FEF3C7] text-[#F59E0B]'
                  }`}>{q.difficulty}</span>
                  <span className="flex-1 text-sm text-[#0F172A] truncate">{q.questionText}</span>
                  <span className="text-xs text-[#94A3B8] hidden sm:block">{q.topic}</span>
                  <div className="flex gap-1">
                    <button onClick={(e) => { e.stopPropagation(); handleEdit(q) }} className="p-1.5 rounded-lg hover:bg-[#F1F5F9] transition-all"><Edit className="w-4 h-4 text-[#2563EB]" /></button>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(q.id) }} className="p-1.5 rounded-lg hover:bg-[#F1F5F9] transition-all"><Trash2 className="w-4 h-4 text-[#EF4444]" /></button>
                  </div>
                  {expandedId === q.id ? <ChevronUp className="w-4 h-4 text-[#94A3B8]" /> : <ChevronDown className="w-4 h-4 text-[#94A3B8]" />}
                </div>
                {expandedId === q.id && (
                  <div className="px-4 pb-4 border-t border-[#E2E8F0] pt-3 animate-fade-in">
                    <div className="space-y-2">
                      {optionLabels.map((letter, i) => {
                        const optKey = `option${letter}` as keyof typeof q
                        const optText = q[optKey] as string
                        const isCorrect = q.correctAnswer === letter
                        return (
                          <div key={i} className={`text-sm p-2 rounded-lg ${isCorrect ? 'bg-[#D1FAE5] text-[#10B981] border border-[#6EE7B7]' : 'bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0]'}`}>
                            {letter}. {optText} {isCorrect && '✓'}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="card max-w-lg w-full max-h-[90vh] overflow-y-auto scrollbar-thin animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#0F172A]">{editId !== null ? 'Edit Question' : 'Add Question'}</h2>
              <button onClick={() => { setShowModal(false); setEditId(null) }} className="p-2 rounded-lg hover:bg-[#F1F5F9] transition-all"><X className="w-5 h-5 text-[#0F172A]" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#475569] mb-1">Question</label>
                <textarea value={form.questionText} onChange={e => setForm(f => ({ ...f, questionText: e.target.value }))} className="input-field" rows={3} placeholder="Enter the question" />
              </div>
              {optionLabels.map((letter, i) => {
                const fieldName = `option${letter}` as 'optionA' | 'optionB' | 'optionC' | 'optionD'
                return (
                  <div key={fieldName}>
                    <label className="block text-sm font-medium text-[#475569] mb-1">
                      Option {letter} {form.correctAnswer === letter && <span className="text-[#10B981]">(Correct)</span>}
                    </label>
                    <div className="flex gap-2">
                      <input type="text" value={form[fieldName]} onChange={e => setForm(f => ({ ...f, [fieldName]: e.target.value }))} className="input-field" placeholder={`Option ${letter}`} />
                      <button type="button" onClick={() => setForm(f => ({ ...f, correctAnswer: letter }))} className={`px-3 rounded-xl text-sm font-medium transition-all ${form.correctAnswer === letter ? 'bg-[#10B981] text-white' : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'}`}>Correct</button>
                    </div>
                  </div>
                )
              })}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#475569] mb-1">Difficulty</label>
                  <select value={form.difficulty} onChange={e => setForm(f => ({ ...f, difficulty: e.target.value }))} className="input-field">
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#475569] mb-1">Topic</label>
                  <input type="text" value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} className="input-field" placeholder="e.g. GEOGRAPHY" />
                </div>
              </div>
              <button type="submit" className="btn-primary w-full">{editId !== null ? 'Update Question' : 'Add Question'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
