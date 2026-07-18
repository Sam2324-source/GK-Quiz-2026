import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Clock, ChevronLeft, ChevronRight, CheckCircle, AlertCircle,
  Menu, X, Send, Loader2
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../utils/api'

interface Question {
  id: number
  questionText: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  difficulty: string
  topic: string
  selectedAnswer: string | null
}

interface Attempt {
  id: number
  startTime: string
  isCompleted: boolean
  answeredQuestions: number
}

export default function QuizPage() {
  const navigate = useNavigate()
  const [questions, setQuestions] = useState<Question[]>([])
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({})
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showPalette, setShowPalette] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const quizStartTimeRef = useRef(Date.now())
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const submitLockRef = useRef(false)
  const answerSaveTimers = useRef<Record<number, ReturnType<typeof setTimeout>>>({})

  const attemptId = Number(localStorage.getItem('attemptId'))

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        if (!attemptId) {
          toast.error('No quiz session found')
          navigate('/dashboard')
          return
        }
        const res = await api.get(`/quiz/questions/${attemptId}`)
        if (res.data.success) {
          const { questions: qs, attempt: att } = res.data.data
          setQuestions(qs)
          setAttempt(att)
          quizStartTimeRef.current = Date.now()

          const saved: Record<number, string> = {}
          qs.forEach((q: Question) => {
            if (q.selectedAnswer) saved[q.id] = q.selectedAnswer
          })
          setSelectedAnswers(saved)
        }
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to load questions')
        navigate('/dashboard')
      } finally {
        setLoading(false)
      }
    }
    fetchQuestions()
  }, [attemptId, navigate])

  useEffect(() => {
    if (loading || questions.length === 0) return
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current)
          handleAutoSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [loading, questions.length])

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    const handlePopState = () => {
      window.history.pushState(null, '', window.location.href)
    }
    window.history.pushState(null, '', window.location.href)
    window.addEventListener('popstate', handlePopState)
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('popstate', handlePopState)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [])

  const saveAnswerToServer = useCallback(async (questionId: number, selectedAnswer: string) => {
    try {
      await api.post('/quiz/answer', {
        attemptId,
        questionId,
        selectedAnswer
      })
    } catch {
      // silently fail, answer is saved locally
    }
  }, [attemptId])

  const handleSelectOption = (questionId: number, optionKey: string) => {
    const optionLetter = getOptionLetter(optionKey)
    setSelectedAnswers(prev => {
      const next = { ...prev, [questionId]: optionLetter }
      return next
    })
    if (answerSaveTimers.current[questionId]) {
      clearTimeout(answerSaveTimers.current[questionId])
    }
    answerSaveTimers.current[questionId] = setTimeout(() => {
      saveAnswerToServer(questionId, optionLetter)
    }, 300)
  }

  const handleAutoSubmit = useCallback(async () => {
    if (submitLockRef.current) return
    submitLockRef.current = true
    if (timerRef.current) clearInterval(timerRef.current)
    setSubmitting(true)
    try {
      const timeTaken = Math.round((Date.now() - quizStartTimeRef.current) / 1000)
      await api.post('/quiz/submit', { attemptId, timeTaken })
      localStorage.removeItem('attemptId')
      toast.success('Time up! Quiz submitted automatically.')
      navigate('/result')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Auto-submission failed')
      setSubmitting(false)
    }
  }, [attemptId, navigate])

  const handleSubmit = useCallback(async () => {
    if (submitLockRef.current) return
    submitLockRef.current = true
    if (timerRef.current) clearInterval(timerRef.current)
    setSubmitting(true)
    try {
      const timeTaken = Math.round((Date.now() - quizStartTimeRef.current) / 1000)
      await api.post('/quiz/submit', { attemptId, timeTaken })
      localStorage.removeItem('attemptId')
      toast.success('Quiz submitted successfully!')
      navigate('/result')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Submission failed')
      setSubmitting(false)
      submitLockRef.current = false
    }
  }, [attemptId, navigate])

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
  }

  const answeredCount = Object.keys(selectedAnswers).length
  const currentQuestion = questions[currentIndex]

  const getOptionLetter = (key: string) => {
    const map: Record<string, string> = { optionA: 'A', optionB: 'B', optionC: 'C', optionD: 'D' }
    return map[key] || key
  }

  const getOptionText = (key: string) => {
    const map: Record<string, string> = {
      optionA: currentQuestion?.optionA,
      optionB: currentQuestion?.optionB,
      optionC: currentQuestion?.optionC,
      optionD: currentQuestion?.optionD,
    }
    return map[key] || ''
  }

  const options = ['optionA', 'optionB', 'optionC', 'optionD']

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
      </div>
    )
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <p className="text-[#475569]">No questions available</p>
      </div>
    )
  }

  return (
    <div className="pt-20 min-h-screen bg-[#F8FAFC]">
      <div className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-[#E2E8F0] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setShowPalette(!showPalette)} className="md:hidden p-2 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] transition-all">
              {showPalette ? <X className="w-5 h-5 text-[#0F172A]" /> : <Menu className="w-5 h-5 text-[#0F172A]" />}
            </button>
            <span className="text-sm font-medium text-[#475569]">
              Question {currentIndex + 1} of {questions.length}
            </span>
          </div>

          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-lg font-bold ${timeLeft < 300 ? 'text-[#EF4444] animate-pulse bg-[#FEE2E2]' : 'text-[#0F172A] bg-[#F1F5F9]'}`}>
            <Clock className="w-5 h-5" />
            {formatTime(timeLeft)}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-[#475569] hidden sm:block">
              Answered: <span className="text-[#10B981] font-semibold">{answeredCount}</span>/{questions.length}
            </span>
            <button onClick={() => setShowConfirm(true)} disabled={submitting} className="btn-primary !py-2 !px-4 text-sm flex items-center gap-1">
              <Send className="w-4 h-4" /> Submit
            </button>
          </div>
        </div>

        <div className="h-1 bg-[#E2E8F0]">
          <div
            className="h-full bg-gradient-to-r from-[#2563EB] to-[#4F46E5] transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 flex gap-6 pt-4">
        <div className={`${showPalette ? 'fixed inset-0 z-40 bg-black/50 md:relative md:bg-transparent' : 'hidden'} md:block`}>
          <div className={`${showPalette ? 'absolute left-0 top-0 bottom-0 w-72 p-4 bg-white border-r border-[#E2E8F0] md:relative md:w-auto md:p-0 md:border-0' : ''}`}>
            <div className="card !p-4 sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto scrollbar-thin">
              <h3 className="text-sm font-semibold text-[#475569] mb-3">Question Palette</h3>
              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, i) => (
                  <button
                    key={q.id}
                    onClick={() => { setCurrentIndex(i); setShowPalette(false) }}
                    className={`w-10 h-10 rounded-lg text-sm font-medium transition-all duration-200 ${
                      i === currentIndex
                        ? 'bg-[#2563EB] text-white shadow-lg shadow-[#2563EB]/30'
                        : selectedAnswers[q.id]
                          ? 'bg-[#D1FAE5] text-[#10B981] border border-[#6EE7B7]'
                          : 'bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-4 text-xs text-[#94A3B8]">
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-[#2563EB]" /> Current</div>
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-[#D1FAE5] border border-[#6EE7B7]" /> Answered</div>
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-[#F1F5F9] border border-[#E2E8F0]" /> Unanswered</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          {currentQuestion && (
            <div className="card animate-fade-in">
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  currentQuestion.difficulty === 'EASY' ? 'bg-[#D1FAE5] text-[#10B981]' :
                  currentQuestion.difficulty === 'MEDIUM' ? 'bg-[#FEF3C7] text-[#F59E0B]' :
                  'bg-[#FEE2E2] text-[#EF4444]'
                }`}>
                  {currentQuestion.difficulty}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#DBEAFE] text-[#2563EB]">
                  {currentQuestion.topic?.replace(/_/g, ' ')}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A] mb-6 leading-relaxed">
                Q{currentIndex + 1}. {currentQuestion.questionText}
              </h2>

              <div className="space-y-3">
                {options.map((optKey) => {
                  const optionLetter = getOptionLetter(optKey)
                  const optionText = getOptionText(optKey)
                  const isSelected = selectedAnswers[currentQuestion.id] === optionLetter
                  return (
                    <button
                      key={optKey}
                      onClick={() => handleSelectOption(currentQuestion.id, optKey)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-3 ${
                        isSelected
                          ? 'border-[#2563EB] bg-[#EFF6FF] text-[#0F172A]'
                          : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#2563EB] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                        isSelected
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-[#F1F5F9] text-[#475569]'
                      }`}>
                        {optionLetter}
                      </span>
                      <span className="text-sm sm:text-base">{optionText}</span>
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center justify-between mt-8">
                <button
                  onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentIndex === 0}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <button
                  onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                  disabled={currentIndex === questions.length - 1}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="card max-w-md w-full animate-slide-up">
            <div className="text-center">
              <AlertCircle className="w-12 h-12 text-[#F59E0B] mx-auto mb-4" />
              <h3 className="text-xl font-bold text-[#0F172A] mb-2">Submit Quiz?</h3>
              <p className="text-[#475569] mb-2">
                You have answered <span className="text-[#10B981] font-semibold">{answeredCount}</span> out of{' '}
                <span className="font-semibold">{questions.length}</span> questions.
              </p>
              {answeredCount < questions.length && (
                <p className="text-[#F97316] text-sm mb-4">
                  <AlertCircle className="w-4 h-4 inline mr-1" />
                  {questions.length - answeredCount} question(s) are unanswered
                </p>
              )}
              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowConfirm(false)} className="flex-1 py-3 rounded-xl bg-white border border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9] transition-all font-medium">
                  Continue Quiz
                </button>
                <button onClick={handleSubmit} disabled={submitting} className="flex-1 btn-primary flex items-center justify-center gap-2">
                  {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : <><Send className="w-4 h-4" /> Submit</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
