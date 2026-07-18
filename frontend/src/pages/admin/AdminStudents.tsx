import { useState, useEffect, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, FileQuestion, BarChart3, Settings,
  LogOut, Menu, X, Trophy, Search, ChevronLeft, ChevronRight,
  Eye, Trash2, Download, UserCheck, UserX, AlertTriangle
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../utils/api'

interface Student {
  id: number
  fullName: string
  email: string
  mobile: string
  grade: number
  schoolName: string
  createdAt: string
  _count: { attempts: number }
  attempts?: { id: number; score: number; percentage: number; isCompleted: boolean; createdAt: string; totalQuestions: number }[]
  certificates?: { certificateId: string; score: number; percentage: number }[]
}

interface StudentDetail extends Student {
  quizStatus: string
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

export default function AdminStudents() {
  const location = useLocation()
  const navigate = useNavigate()
  const [students, setStudents] = useState<Student[]>([])
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 20, totalPages: 0 })
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState({ name: '', school: '', grade: '', email: '', mobile: '' })

  // View Student Modal
  const [viewStudent, setViewStudent] = useState<StudentDetail | null>(null)
  const [viewLoading, setViewLoading] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)

  // Delete Confirmation
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchStudents = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(pagination.page), limit: '20' })
      const searchTerm = search.name || search.school || search.grade || search.email || search.mobile
      if (searchTerm) params.append('search', searchTerm)
      const res = await api.get(`/admin/students?${params}`)
      if (res.data.success) {
        setStudents(res.data.data.students || [])
        setPagination(res.data.data.pagination || { total: 0, page: 1, limit: 20, totalPages: 0 })
      }
    } catch { /* empty */ }
    setLoading(false)
  }

  useEffect(() => { fetchStudents() }, [pagination.page])

  const handleSearch = (e: FormEvent) => { e.preventDefault(); setPagination(p => ({ ...p, page: 1 })); fetchStudents() }

  const viewProfile = async (id: number) => {
    setViewLoading(true); setViewOpen(true)
    try {
      const res = await api.get(`/admin/students/${id}`)
      if (res.data.success) setViewStudent(res.data.data)
    } catch { toast.error('Failed to load student details') }
    setViewLoading(false)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/admin/students/${deleteTarget.id}`)
      toast.success('Student deleted successfully')
      setDeleteTarget(null)
      fetchStudents()
    } catch { toast.error('Failed to delete student') }
    setDeleting(false)
  }

  const downloadCert = (certId: string) => {
    window.open(`/api/certificate/generate/${certId}`, '_blank')
  }

  const handleLogout = () => { localStorage.removeItem('adminToken'); navigate('/admin') }

  const totalPages = pagination.totalPages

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
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-[#0F172A]">Students</h1>
              <p className="text-sm text-[#475569] mt-1">{pagination.total} registered students</p>
            </div>
            <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] transition-all">
              <Menu className="w-5 h-5 text-[#0F172A]" />
            </button>
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="card mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input type="text" placeholder="Search name..." value={search.name} onChange={e => setSearch(s => ({ ...s, name: e.target.value }))} className="input-field !py-2 text-sm" />
              <input type="text" placeholder="Search school..." value={search.school} onChange={e => setSearch(s => ({ ...s, school: e.target.value }))} className="input-field !py-2 text-sm" />
              <select value={search.grade} onChange={e => setSearch(s => ({ ...s, grade: e.target.value }))} className="input-field !py-2 text-sm">
                <option value="">All Grades</option>
                {[8,9,10,11,12].map(g => <option key={g} value={g}>Grade {g}</option>)}
              </select>
              <input type="text" placeholder="Search email..." value={search.email} onChange={e => setSearch(s => ({ ...s, email: e.target.value }))} className="input-field !py-2 text-sm" />
              <input type="text" placeholder="Search mobile..." value={search.mobile} onChange={e => setSearch(s => ({ ...s, mobile: e.target.value }))} className="input-field !py-2 text-sm" />
            </div>
            <button type="submit" className="btn-primary !py-2 mt-3 flex items-center gap-2 text-sm">
              <Search className="w-4 h-4" /> Search
            </button>
          </form>

          {/* Table */}
          <div className="card overflow-x-auto animate-fade-in">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0]">
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Name</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Grade</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">School</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Email</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Mobile</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Registered</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Quiz Status</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Score</th>
                  <th className="text-left py-3 px-3 text-[#475569] font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={9} className="py-8 text-center text-[#475569]">Loading...</td></tr>
                ) : students.length === 0 ? (
                  <tr><td colSpan={9} className="py-8 text-center text-[#475569]">No students found</td></tr>
                ) : students.map(s => (
                  <tr key={s.id} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-3 font-medium text-[#0F172A]">{s.fullName}</td>
                    <td className="py-3 px-3 text-[#475569]">{s.grade}</td>
                    <td className="py-3 px-3 text-[#475569] max-w-[150px] truncate">{s.schoolName}</td>
                    <td className="py-3 px-3 text-[#475569] text-xs">{s.email}</td>
                    <td className="py-3 px-3 text-[#475569] text-xs">{s.mobile}</td>
                    <td className="py-3 px-3 text-[#94A3B8] text-xs">{new Date(s.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 px-3">
                      {s._count.attempts > 0 ? (
                        <span className="flex items-center gap-1 text-xs text-[#10B981]"><UserCheck className="w-3 h-3" /> Attempted</span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-[#94A3B8]"><UserX className="w-3 h-3" /> Not Attempted</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-[#475569]">{s._count.attempts > 0 ? 'Yes' : '-'}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => viewProfile(s.id)} className="p-1.5 rounded-lg hover:bg-[#EFF6FF] text-[#2563EB] transition-all" title="View Profile">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteTarget({ id: s.id, name: s.fullName })}
                          className="p-1.5 rounded-lg hover:bg-[#FEE2E2] text-[#EF4444] transition-all" title="Delete Student">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button onClick={() => setPagination(p => ({ ...p, page: Math.max(1, p.page - 1) }))}
                disabled={pagination.page === 1}
                className="p-2 rounded-lg bg-white border border-[#E2E8F0] hover:bg-[#F1F5F9] transition-all disabled:opacity-30">
                <ChevronLeft className="w-4 h-4 text-[#0F172A]" />
              </button>
              <span className="text-sm text-[#475569]">Page {pagination.page} of {totalPages}</span>
              <button onClick={() => setPagination(p => ({ ...p, page: Math.min(totalPages, p.page + 1) }))}
                disabled={pagination.page === totalPages}
                className="p-2 rounded-lg bg-white border border-[#E2E8F0] hover:bg-[#F1F5F9] transition-all disabled:opacity-30">
                <ChevronRight className="w-4 h-4 text-[#0F172A]" />
              </button>
            </div>
          )}
        </main>
      </div>

      {/* View Student Modal */}
      {viewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in" onClick={() => setViewOpen(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#0F172A]">Student Profile</h2>
              <button onClick={() => setViewOpen(false)} className="p-1 rounded-lg hover:bg-[#F1F5F9]"><X className="w-5 h-5 text-[#475569]" /></button>
            </div>
            {viewLoading ? (
              <div className="p-8 text-center text-[#475569]">Loading...</div>
            ) : viewStudent ? (
              <div className="p-6 space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-xs text-[#94A3B8]">Name</label><p className="text-[#0F172A] font-medium">{viewStudent.fullName}</p></div>
                  <div><label className="text-xs text-[#94A3B8]">Grade</label><p className="text-[#0F172A] font-medium">{viewStudent.grade}</p></div>
                  <div><label className="text-xs text-[#94A3B8]">School</label><p className="text-[#0F172A] font-medium">{viewStudent.schoolName}</p></div>
                  <div><label className="text-xs text-[#94A3B8]">Email</label><p className="text-[#0F172A] font-medium">{viewStudent.email}</p></div>
                  <div><label className="text-xs text-[#94A3B8]">Mobile</label><p className="text-[#0F172A] font-medium">{viewStudent.mobile}</p></div>
                  <div><label className="text-xs text-[#94A3B8]">Registered</label><p className="text-[#0F172A] font-medium">{new Date(viewStudent.createdAt).toLocaleDateString()}</p></div>
                  <div><label className="text-xs text-[#94A3B8]">Quiz Status</label>
                    <p className={`font-medium ${viewStudent.quizStatus === 'Completed' ? 'text-[#10B981]' : viewStudent.quizStatus === 'In Progress' ? 'text-[#F59E0B]' : 'text-[#94A3B8]'}`}>
                      {viewStudent.quizStatus}
                    </p>
                  </div>
                </div>

                {/* Attempt History */}
                {viewStudent.attempts && viewStudent.attempts.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-[#0F172A] mb-3">Quiz Attempts</h3>
                    <div className="space-y-3">
                      {viewStudent.attempts.map(a => (
                        <div key={a.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-sm font-medium text-[#0F172A]">{a.score}/{a.totalQuestions}</span>
                              <span className="text-sm text-[#475569] ml-2">{a.percentage}%</span>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded-full ${a.isCompleted ? 'bg-[#D1FAE5] text-[#10B981]' : 'bg-[#FEF3C7] text-[#F59E0B]'}`}>
                              {a.isCompleted ? 'Completed' : 'In Progress'}
                            </span>
                          </div>
                          <p className="text-xs text-[#94A3B8] mt-1">{new Date(a.createdAt).toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Certificate */}
                {viewStudent.certificates && viewStudent.certificates.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-[#0F172A] mb-3">Certificate</h3>
                    {viewStudent.certificates.map(c => (
                      <div key={c.certificateId} className="p-3 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-[#0F172A]">{c.certificateId}</p>
                          <p className="text-xs text-[#475569]">Score: {c.score} | {c.percentage}%</p>
                        </div>
                        <button onClick={() => downloadCert(c.certificateId)}
                          className="flex items-center gap-1 text-sm text-[#2563EB] hover:underline">
                          <Download className="w-4 h-4" /> Download
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 text-center text-[#EF4444]">Failed to load student details</div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in" onClick={() => setDeleteTarget(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-[#FEE2E2] flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-[#EF4444]" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">Delete Student</h2>
                  <p className="text-sm text-[#475569]">This action cannot be undone</p>
                </div>
              </div>
              <p className="text-[#0F172A] mb-6">
                Are you sure you want to permanently delete <strong>{deleteTarget.name}</strong>? This will remove all quiz attempts, answers, and certificates for this student.
              </p>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setDeleteTarget(null)} className="btn-outline !py-2 !px-4 text-sm">Cancel</button>
                <button onClick={confirmDelete} disabled={deleting}
                  className="bg-[#EF4444] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#DC2626] transition-all disabled:opacity-50 flex items-center gap-2">
                  {deleting ? 'Deleting...' : <><Trash2 className="w-4 h-4" /> Delete</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
