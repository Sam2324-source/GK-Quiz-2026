import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  User, GraduationCap, Building2, Mail, Phone, Play, Clock,
  FileText, AlertTriangle, CheckCircle, LogOut, Loader2
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

export default function StudentDashboard() {
  const { student, logout } = useAuth()
  const navigate = useNavigate()
  const [config, setConfig] = useState<any>(null)
  const [existingAttempt, setExistingAttempt] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [starting, setStarting] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [configRes, attemptRes] = await Promise.all([
          api.get('/quiz/config'),
          api.get('/results/my').catch(() => ({ data: { success: false } }))
        ])
        if (configRes.data.success) setConfig(configRes.data.data)
        if (attemptRes.data?.success && attemptRes.data.data?.attempt?.isCompleted) {
          setExistingAttempt(attemptRes.data.data.attempt)
        }
      } catch (err: any) {
        if (err.response?.status !== 404) {
          toast.error('Failed to load dashboard data')
        }
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const startQuiz = async () => {
    setStarting(true)
    try {
      const res = await api.post('/quiz/start')
      if (res.data.success) {
        localStorage.setItem('attemptId', String(res.data.data.attemptId))
        navigate('/quiz')
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Cannot start quiz')
    } finally {
      setStarting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
      </div>
    )
  }

  const now = new Date()
  const startTime = config ? new Date(config.startTime) : null
  const endTime = config ? new Date(config.endTime) : null
  const quizStarted = startTime && now >= startTime
  const quizEnded = endTime && now >= endTime

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#0F172A] mb-2">
            Welcome, <span className="text-gradient">{student?.fullName}</span>
          </h1>
          <p className="text-[#475569]">Manage your quiz participation from here</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Profile Card */}
          <div className="card">
            <h2 className="text-xl font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-[#2563EB]" /> Profile
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3 py-2 border-b border-[#E2E8F0]">
                <User className="w-4 h-4 text-[#94A3B8]" />
                <div>
                  <div className="text-xs text-[#94A3B8]">Name</div>
                  <div className="text-sm text-[#0F172A]">{student?.fullName}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 py-2 border-b border-[#E2E8F0]">
                <GraduationCap className="w-4 h-4 text-[#94A3B8]" />
                <div>
                  <div className="text-xs text-[#94A3B8]">Grade</div>
                  <div className="text-sm text-[#0F172A]">Grade {student?.grade}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 py-2 border-b border-[#E2E8F0]">
                <Building2 className="w-4 h-4 text-[#94A3B8]" />
                <div>
                  <div className="text-xs text-[#94A3B8]">School</div>
                  <div className="text-sm text-[#0F172A]">{student?.schoolName}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 py-2 border-b border-[#E2E8F0]">
                <Mail className="w-4 h-4 text-[#94A3B8]" />
                <div>
                  <div className="text-xs text-[#94A3B8]">Email</div>
                  <div className="text-sm text-[#0F172A]">{student?.email}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 py-2">
                <Phone className="w-4 h-4 text-[#94A3B8]" />
                <div>
                  <div className="text-xs text-[#94A3B8]">Mobile</div>
                  <div className="text-sm text-[#0F172A]">{student?.mobile}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quiz Status & Instructions */}
          <div className="space-y-6">
            {/* Quiz Status Card */}
            <div className="card">
              <h2 className="text-xl font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#4F46E5]" /> Quiz Status
              </h2>

              {existingAttempt ? (
                <div className="text-center py-6">
                  <CheckCircle className="w-16 h-16 text-[#10B981] mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-[#0F172A] mb-2">Quiz Completed!</h3>
                  <p className="text-[#475569] mb-4">You have already taken the quiz.</p>
                  <button onClick={() => navigate('/result')} className="btn-primary inline-flex items-center gap-2">
                    <FileText className="w-4 h-4" /> View Results
                  </button>
                </div>
              ) : quizEnded ? (
                <div className="text-center py-6">
                  <AlertTriangle className="w-16 h-16 text-[#F59E0B] mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-[#0F172A] mb-2">Quiz Has Ended</h3>
                  <p className="text-[#475569]">The quiz period is over.</p>
                </div>
              ) : quizStarted ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#10B981] to-[#059669] flex items-center justify-center mx-auto mb-3 animate-pulse">
                    <Play className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#0F172A] mb-2">Quiz is Live!</h3>
                  <p className="text-[#475569] mb-4">The quiz has started. You can begin now!</p>
                  <button onClick={startQuiz} disabled={starting} className="btn-primary inline-flex items-center gap-2">
                    {starting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
                    {starting ? 'Starting...' : 'Start Quiz'}
                  </button>
                </div>
              ) : (
                <div className="text-center py-6">
                  <Clock className="w-16 h-16 text-[#2563EB] mx-auto mb-3 animate-pulse-slow" />
                  <h3 className="text-lg font-semibold text-[#0F172A] mb-2">Quiz Has Not Started Yet</h3>
                  <p className="text-[#475569] mb-2">The quiz has not started yet.</p>
                  {startTime && (
                    <p className="text-sm text-[#2563EB]">
                      Scheduled: {startTime.toLocaleString()}
                    </p>
                  )}
                  <button disabled className="btn-primary mt-4 opacity-50 cursor-not-allowed inline-flex items-center gap-2">
                    <Play className="w-5 h-5" /> Start Quiz
                  </button>
                </div>
              )}
            </div>

            {/* Instructions */}
            <div className="card">
              <h2 className="text-xl font-semibold text-[#0F172A] mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#06B6D4]" /> Quiz Instructions
              </h2>
              <ul className="space-y-2 text-sm text-[#475569]">
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0" /> 50 MCQs to be answered in 25 minutes</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0" /> No negative marking</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0" /> You can navigate between questions using Previous/Next buttons</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0" /> Use the question palette to jump to any question</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0" /> Quiz auto-submits when time runs out</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0" /> Complete in a single session</li>
                <li className="flex items-start gap-2"><AlertTriangle className="w-4 h-4 text-[#F59E0B] mt-0.5 flex-shrink-0" /> Do not refresh or close the browser during quiz</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <button onClick={logout} className="flex items-center gap-2 px-6 py-3 rounded-xl border border-[#EF4444]/30 text-[#EF4444] hover:bg-[#EF4444]/10 transition-all duration-300">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </div>
    </div>
  )
}
