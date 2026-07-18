import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Trophy, Clock, CheckCircle, XCircle, MinusCircle,
  Printer, Download, Home, Loader2
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../utils/api'

interface AnswerDetail {
  questionId: number
  questionText: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  correctAnswer: string
  selectedAnswer: string | null
  isCorrect: boolean
  difficulty: string
  topic: string
}

interface ResultData {
  student: {
    fullName: string
    grade: number
    schoolName: string
  }
  attempt: {
    id: number
    score: number
    percentage: number
    totalQuestions: number
    answeredQuestions: number
    timeTaken: number
  }
  answers: AnswerDetail[]
  certificate: {
    certificateId: string
  } | null
}

export default function ResultPage() {
  const navigate = useNavigate()
  const [result, setResult] = useState<ResultData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await api.get('/results/my')
        if (res.data.success) {
          setResult(res.data.data)
        }
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to load results')
        navigate('/dashboard')
      } finally {
        setLoading(false)
      }
    }
    fetchResult()
  }, [navigate])

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}m ${sec}s`
  }

  const handleDownloadCertificate = async () => {
    if (!result?.attempt?.id) {
      toast.error('Certificate not available')
      return
    }
    try {
      const res = await api.get(`/certificate/generate/${result.attempt.id}`, {
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `GK_Quiz_2026_Certificate.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success('Certificate downloaded!')
    } catch {
      toast.error('Failed to download certificate')
    }
  }

  const getOptionText = (q: AnswerDetail, key: string) => {
    const map: Record<string, string> = {
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
    }
    return map[key] || ''
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
      </div>
    )
  }

  if (!result) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-20 px-4">
        <p className="text-[#475569] mb-4">No results found</p>
        <Link to="/dashboard" className="btn-primary">Go to Dashboard</Link>
      </div>
    )
  }

  const { attempt, answers } = result

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="card text-center mb-8 animate-fade-in">
          <Trophy className="w-16 h-16 text-[#F59E0B] mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-[#0F172A] mb-2">Quiz Results</h1>
          <div className="text-7xl font-black text-gradient my-6">
            {attempt.score}<span className="text-3xl text-[#94A3B8]">/{attempt.totalQuestions}</span>
          </div>
          <p className="text-2xl text-[#0F172A] font-semibold mb-2">{attempt.percentage}%</p>

          <div className="flex flex-wrap justify-center gap-6 mt-6">
            <div className="bg-[#F8FAFC] px-6 py-3 rounded-xl border border-[#E2E8F0] text-center">
              <CheckCircle className="w-5 h-5 text-[#10B981] mx-auto mb-1" />
              <div className="text-xl font-bold text-[#0F172A]">{attempt.score}</div>
              <div className="text-xs text-[#475569]">Correct</div>
            </div>
            <div className="bg-[#F8FAFC] px-6 py-3 rounded-xl border border-[#E2E8F0] text-center">
              <XCircle className="w-5 h-5 text-[#EF4444] mx-auto mb-1" />
              <div className="text-xl font-bold text-[#0F172A]">{attempt.totalQuestions - attempt.score}</div>
              <div className="text-xs text-[#475569]">Incorrect</div>
            </div>
            <div className="bg-[#F8FAFC] px-6 py-3 rounded-xl border border-[#E2E8F0] text-center">
              <Clock className="w-5 h-5 text-[#2563EB] mx-auto mb-1" />
              <div className="text-xl font-bold text-[#0F172A]">{formatTime(attempt.timeTaken)}</div>
              <div className="text-xs text-[#475569]">Time Taken</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <button onClick={handleDownloadCertificate} className="btn-primary flex items-center gap-2">
            <Download className="w-5 h-5" /> Download Certificate
          </button>
          <button onClick={() => window.print()} className="btn-outline flex items-center gap-2">
            <Printer className="w-5 h-5" /> Print Result
          </button>
          <Link to="/dashboard" className="btn-outline flex items-center gap-2">
            <Home className="w-5 h-5" /> Dashboard
          </Link>
        </div>

        <h2 className="text-2xl font-bold text-[#0F172A] mb-6">Detailed Breakdown</h2>
        <div className="space-y-4">
          {answers.map((item, i) => {
            const isCorrect = item.isCorrect
            const isUnanswered = !item.selectedAnswer
            const options = ['optionA', 'optionB', 'optionC', 'optionD']
            return (
              <div key={item.questionId} className="card animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    isCorrect ? 'bg-[#D1FAE5] text-[#10B981]' :
                    isUnanswered ? 'bg-[#F1F5F9] text-[#94A3B8]' :
                    'bg-[#FEE2E2] text-[#EF4444]'
                  }`}>
                    {isCorrect ? <CheckCircle className="w-5 h-5" /> :
                     isUnanswered ? <MinusCircle className="w-5 h-5" /> :
                     <XCircle className="w-5 h-5" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-[#0F172A] font-medium mb-3">Q{i + 1}. {item.questionText}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {options.map((optKey) => {
                        const optText = getOptionText(item, optKey)
                        const letter = optKey === 'optionA' ? 'A' : optKey === 'optionB' ? 'B' : optKey === 'optionC' ? 'C' : 'D'
                        const isCorrectOpt = item.correctAnswer === letter
                        const isSelectedOpt = item.selectedAnswer === letter
                        let cls = 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]'
                        if (isCorrectOpt) cls = 'bg-[#D1FAE5] text-[#10B981] border-[#6EE7B7]'
                        if (isSelectedOpt && !isCorrect) cls = 'bg-[#FEE2E2] text-[#EF4444] border-[#FCA5A5]'
                        return (
                          <div key={optKey} className={`p-2 rounded-lg border text-sm flex items-center gap-2 ${cls}`}>
                            <span className="font-semibold">{letter}.</span> {optText}
                            {isCorrectOpt && <CheckCircle className="w-4 h-4 ml-auto text-[#10B981]" />}
                            {isSelectedOpt && !isCorrect && !isCorrectOpt && <XCircle className="w-4 h-4 ml-auto text-[#EF4444]" />}
                          </div>
                        )
                      })}
                    </div>
                    {isUnanswered && <p className="text-sm text-[#94A3B8] mt-2 italic">Not Answered</p>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
