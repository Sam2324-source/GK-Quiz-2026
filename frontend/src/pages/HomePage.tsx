import { useState, useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen, Globe, Atom, Cpu, Brain, Leaf, Trophy, BookText,
  Scale, DollarSign, Newspaper, ChevronDown, ChevronUp, CheckCircle,
  Users, Clock, FileQuestion, Target, Award, ScrollText,
  ArrowRight, Sparkles
} from 'lucide-react'

function AnimateOnScroll({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

function CountUp({ end, duration = 2000, suffix = '' }: { end: number; duration?: number; suffix?: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStarted(true) },
      { threshold: 0.5 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!started) return
    const step = end / (duration / 16)
    const timer = setInterval(() => {
      setCount(prev => {
        if (prev + step >= end) { clearInterval(timer); return end }
        return prev + step
      })
    }, 16)
    return () => clearInterval(timer)
  }, [started, end, duration])

  return <span ref={ref}>{Math.round(count)}{suffix}</span>
}

const topics = [
  { icon: BookText, name: 'Indian History', color: 'from-amber-500 to-orange-600' },
  { icon: Globe, name: 'World History', color: 'from-blue-500 to-indigo-600' },
  { icon: Globe, name: 'Geography', color: 'from-green-500 to-emerald-600' },
  { icon: Atom, name: 'Science', color: 'from-cyan-500 to-blue-600' },
  { icon: Cpu, name: 'Technology', color: 'from-purple-500 to-violet-600' },
  { icon: Brain, name: 'AI', color: 'from-pink-500 to-rose-600' },
  { icon: Leaf, name: 'Environment', color: 'from-green-500 to-teal-600' },
  { icon: Trophy, name: 'Sports', color: 'from-yellow-500 to-amber-600' },
  { icon: BookOpen, name: 'Literature', color: 'from-red-500 to-pink-600' },
  { icon: Scale, name: 'Constitution', color: 'from-indigo-500 to-blue-600' },
  { icon: DollarSign, name: 'Economy', color: 'from-emerald-500 to-green-600' },
  { icon: Newspaper, name: 'Current Affairs', color: 'from-blue-500 to-purple-600' },
]

const stats = [
  { icon: Users, value: 5, suffix: '', label: 'Grades (8-12)' },
  { icon: FileQuestion, value: 50, suffix: '', label: 'Questions' },
  { icon: Clock, value: 25, suffix: ' min', label: 'Time Limit' },
  { icon: Target, value: 1, suffix: '', label: 'Attempt Allowed' },
  { icon: Award, value: 4, suffix: ' Options', label: 'MCQ Format' },
  { icon: ScrollText, value: 1, suffix: '', label: 'Certificate' },
]

const rules = [
  'The quiz consists of 50 Multiple Choice Questions (MCQs)',
  'Total time allowed is 25 minutes',
  'Each question has 4 options, out of which only one is correct',
  'There is no negative marking',
  'Students from grades 8 to 12 are eligible',
  'Only one attempt is allowed per student',
  'The quiz must be completed in a single session',
  'Results will be available immediately after submission',
  'Certificates will be awarded based on performance',
  'Any form of malpractice will lead to disqualification',
]

const faqs = [
  { q: 'Who is eligible to participate?', a: 'Students currently studying in grades 8 to 12 (academic year 2025-26) from any recognized school in India are eligible to participate.' },
  { q: 'Is there any registration fee?', a: 'No, participation in the GK Quiz 2026 is completely free of charge. Register with your school details and start competing.' },
  { q: 'How many questions are there?', a: 'The quiz contains 50 Multiple Choice Questions covering a wide range of topics including History, Geography, Science, Technology, Current Affairs, and more.' },
  { q: 'What is the time limit?', a: 'You have 25 minutes to complete all 50 questions. The timer starts once you begin the quiz and auto-submits when time runs out.' },
  { q: 'Can I go back to previous questions?', a: 'Yes, you can navigate between questions using the question palette. You can change your answers at any time before final submission.' },
  { q: 'Is there negative marking?', a: 'No, there is no negative marking. You are encouraged to attempt all questions even if you are unsure about the answer.' },
  { q: 'When will results be declared?', a: 'Results are displayed immediately after you submit the quiz. Certificates will be made available for download from your dashboard.' },
  { q: 'Can I take the quiz on mobile?', a: 'Yes, the quiz platform is fully responsive and works on desktops, tablets, and smartphones. However, we recommend using a desktop or laptop for the best experience.' },
  { q: 'What if I face technical issues during the quiz?', a: 'If you face any technical issues, please contact us immediately at info@gkquiz2026.com or call +91 98765 43210. Your progress is saved automatically.' },
  { q: 'How is the score calculated?', a: 'Each correct answer carries equal marks. Your total score is the number of correct answers out of 50. There is no negative marking for incorrect answers.' },
]

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#2563EB] to-[#4F46E5]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute top-40 right-1/4 w-4 h-4 bg-white/30 rounded-full animate-float" style={{ animationDelay: '1s' }} />
          <div className="absolute bottom-40 left-1/4 w-3 h-3 bg-white/30 rounded-full animate-float" style={{ animationDelay: '3s' }} />
          <div className="absolute top-1/3 right-1/3 w-2 h-2 bg-white/30 rounded-full animate-float" style={{ animationDelay: '0.5s' }} />
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-8 animate-fade-in">
            <Sparkles className="w-4 h-4 text-[#F59E0B]" />
            <span className="text-sm text-white/90">2026 Edition</span>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black mb-6 animate-fade-in">
            <span className="text-white">General Knowledge</span>
            <br />
            <span className="text-white">Quiz 2026</span>
          </h1>

          <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto animate-fade-in font-medium" style={{ animationDelay: '0.2s' }}>
            Test Your Knowledge. Challenge Yourself. Learn Beyond the Classroom.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <Link to="/register" className="px-8 py-4 rounded-xl font-semibold text-[#2563EB] bg-white hover:bg-white/90 transition-all duration-300 flex items-center gap-2 text-lg shadow-lg shadow-black/20">
              Register Now <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/login" className="px-8 py-4 rounded-xl font-semibold text-white border-2 border-white/40 hover:bg-white/10 transition-all duration-300 text-lg">
              Login
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <AnimateOnScroll>
            <div className="card text-center">
              <h2 className="text-3xl sm:text-4xl font-bold text-gradient mb-6">About the Competition</h2>
              <p className="text-[#475569] text-lg leading-relaxed">
                The General Knowledge Quiz 2026 is a prestigious inter-school competition designed to promote
                awareness and critical thinking among young students. Covering a wide spectrum of topics from
                history, geography, and science to current affairs and technology, this quiz provides a platform
                for students to showcase their knowledge and compete with peers from across the nation.
              </p>
            </div>
          </AnimateOnScroll>
        </div>
      </section>

      {/* Topics Section */}
      <section className="py-20 px-4 bg-[#F1F5F9]">
        <div className="max-w-7xl mx-auto">
          <AnimateOnScroll>
            <h2 className="text-3xl sm:text-4xl font-bold text-center text-gradient mb-4">Topics Covered</h2>
            <p className="text-[#475569] text-center mb-12 max-w-2xl mx-auto">Test your knowledge across a diverse range of subjects</p>
          </AnimateOnScroll>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {topics.map((topic, i) => (
              <AnimateOnScroll key={topic.name} delay={i * 50}>
                <div className="card flex flex-col items-center text-center p-4 cursor-default group">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${topic.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
                    <topic.icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-sm font-medium text-[#0F172A]">{topic.name}</span>
                </div>
              </AnimateOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <AnimateOnScroll>
            <h2 className="text-3xl sm:text-4xl font-bold text-center text-gradient mb-12">Quiz at a Glance</h2>
          </AnimateOnScroll>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {stats.map((stat, i) => (
              <AnimateOnScroll key={stat.label} delay={i * 100}>
                <div className="card text-center">
                  <stat.icon className="w-8 h-8 text-[#2563EB] mx-auto mb-3" />
                  <div className="text-3xl font-bold text-[#0F172A] mb-1">
                    <CountUp end={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-sm text-[#475569]">{stat.label}</div>
                </div>
              </AnimateOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Rules Section */}
      <section className="py-20 px-4 bg-[#F1F5F9]">
        <div className="max-w-4xl mx-auto">
          <AnimateOnScroll>
            <h2 className="text-3xl sm:text-4xl font-bold text-center text-gradient mb-12">Rules & Guidelines</h2>
          </AnimateOnScroll>
          <div className="card">
            <div className="grid gap-3">
              {rules.map((rule, i) => (
                <AnimateOnScroll key={i} delay={i * 50}>
                  <div className="flex items-start gap-3 py-2">
                    <CheckCircle className="w-5 h-5 text-[#10B981] mt-0.5 flex-shrink-0" />
                    <span className="text-[#475569]">{rule}</span>
                  </div>
                </AnimateOnScroll>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <AnimateOnScroll>
            <h2 className="text-3xl sm:text-4xl font-bold text-center text-gradient mb-12">Frequently Asked Questions</h2>
          </AnimateOnScroll>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <AnimateOnScroll key={i} delay={i * 50}>
                <div className="card !p-0 overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-5 text-left"
                  >
                    <span className="font-medium text-[#0F172A] pr-4">{faq.q}</span>
                    {openFaq === i ? (
                      <ChevronUp className="w-5 h-5 text-[#2563EB] flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-[#94A3B8] flex-shrink-0" />
                    )}
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-5 text-[#475569] leading-relaxed animate-fade-in border-t border-[#E2E8F0] pt-4">
                      {faq.a}
                    </div>
                  )}
                </div>
              </AnimateOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-4 bg-[#F1F5F9]">
        <div className="max-w-3xl mx-auto">
          <AnimateOnScroll>
            <div className="card text-center">
              <h2 className="text-3xl sm:text-4xl font-bold text-gradient mb-6">Get in Touch</h2>
              <p className="text-[#475569] mb-8">Have questions? We're here to help.</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0] flex items-center gap-3 justify-center">
                  <div className="w-10 h-10 rounded-lg bg-[#2563EB]/10 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-[#2563EB]" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs text-[#94A3B8]">Email</div>
                    <div className="text-sm text-[#0F172A]">info@gkquiz2026.com</div>
                  </div>
                </div>
                <div className="bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0] flex items-center gap-3 justify-center">
                  <div className="w-10 h-10 rounded-lg bg-[#4F46E5]/10 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-[#4F46E5]" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs text-[#94A3B8]">Phone</div>
                    <div className="text-sm text-[#0F172A]">+91 98765 43210</div>
                  </div>
                </div>
              </div>
            </div>
          </AnimateOnScroll>
        </div>
      </section>
    </div>
  )
}
