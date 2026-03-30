import React, { useState, useEffect, useMemo } from 'react'
import {
  Dumbbell, Play, Timer, Award, ChevronRight, Zap, Info,
  ShieldCheck, ArrowLeft, X, CheckCircle2, RotateCcw, Activity, Pause
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import PatientSidebar, { PatientSidebarTrigger } from '@/components/PatientSidebar'
import { useSidebar } from '@/context/SidebarContext'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useNavigate } from 'react-router-dom'
import NotificationBell from '@/components/NotificationBell'
import { useAuth } from '@/context/AuthContext'
import { useHealthTrackers } from '@/hooks/useHealthTrackers'
import { cn } from '@/lib/utils'

/* ─── Icon registry ─────────────────────────────────────────────────────────── */
const ICON_MAP = {
  Zap: Zap, Dumbbell: Dumbbell,
  ShieldCheck: ShieldCheck, Timer: Timer, Award: Award,
}

/* ─── Color config ──────────────────────────────────────────────────────────── */
const COLOR = {
  blue:   { bg: 'bg-blue-50',   text: 'text-blue-600',   border: 'border-blue-100',   bar: 'bg-blue-500',   ring: 'text-blue-500'   },
  indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100', bar: 'bg-indigo-500', ring: 'text-indigo-500' },
  cyan:   { bg: 'bg-cyan-50',   text: 'text-cyan-600',   border: 'border-cyan-100',   bar: 'bg-cyan-500',   ring: 'text-cyan-500'   },
}

/* ─── Exercise card ─────────────────────────────────────────────────────────── */
const ExerciseCard = ({ exercise, onClick, progress = 0 }) => {
  const { title, level, duration_minutes, icon_name, color_theme } = exercise
  const Icon  = ICON_MAP[icon_name] || Zap
  const c     = COLOR[color_theme] || COLOR.blue

  return (
    <div
      onClick={onClick}
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex items-center justify-between group cursor-pointer hover:shadow-lg hover:border-slate-300 transition-all duration-200 relative overflow-hidden"
    >
      <div className={`absolute top-0 left-0 right-0 h-[3px] ${c.bar}`} />

      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center border shrink-0', c.bg, c.border)}>
          <Icon className={cn('w-5 h-5', c.text)} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={cn('text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest border', c.bg, c.text, c.border)}>
              {level}
            </span>
            <div className="flex items-center gap-1 text-slate-400">
              <Timer className="w-3 h-3" />
              <span className="text-[10px] font-bold uppercase tracking-widest">{duration_minutes} min</span>
            </div>
          </div>
          <h3 className="text-[13px] sm:text-[14px] font-bold text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors truncate">
            {title}
          </h3>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        {progress > 0 && (
          <div className="hidden sm:flex flex-col items-end">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Done</p>
            <p className="text-[12px] font-bold text-slate-900">{progress}×</p>
          </div>
        )}
        <div className="w-9 h-9 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all">
          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════════════════ */
const ExerciseTraining = () => {
  const { isCollapsed } = useSidebar()
  const isDesktop       = useMediaQuery('(min-width: 1280px)')
  const navigate        = useNavigate()
  const { user }        = useAuth()
  const { exercises, exerciseProgress, exerciseSettings, logExercise, isLoading } = useHealthTrackers()

  const [activeExercise, setActiveExercise] = useState(null)
  const [timeLeft,       setTimeLeft]       = useState(0)
  const [isTimerActive,  setIsTimerActive]  = useState(false)
  const [isDone,         setIsDone]         = useState(false)

  const dailyLogs         = useMemo(() => exerciseProgress?.daily_logs || [], [exerciseProgress])
  const totalMinutesToday = exerciseProgress?.total_minutes_today ?? dailyLogs.reduce((sum, l) => sum + (parseInt(l.duration_performed || l.duration) || 0), 0)
  const goalMinutes       = exerciseSettings?.daily_goal_minutes || 15
  const goalProgress      = Math.min(100, Math.round((totalMinutesToday / goalMinutes) * 100))

  const sessionInfo = useMemo(() => {
    if (!exerciseSettings) return null
    const hour  = new Date().getHours()
    const mHour = parseInt((exerciseSettings.morning_time || '09:00:00').split(':')[0])
    const eHour = parseInt((exerciseSettings.evening_time || '20:00:00').split(':')[0])
    const mTime = exerciseSettings.morning_time || '09:00'
    const eTime = exerciseSettings.evening_time || '20:00'
    if (hour < mHour)               return { label: 'Upcoming: Morning', time: mTime, active: false }
    if (hour >= mHour && hour < 12) return { label: 'Active: Morning',   time: mTime, active: true  }
    if (hour >= 12 && hour < eHour) return { label: 'Upcoming: Evening', time: eTime, active: false }
    if (hour >= eHour && hour < 23) return { label: 'Active: Evening',   time: eTime, active: true  }
    return { label: 'Session ends', time: 'Tomorrow', active: false }
  }, [exerciseSettings])

  useEffect(() => {
    let iv = null
    if (isTimerActive && timeLeft > 0) {
      iv = setInterval(() => setTimeLeft(p => p - 1), 1000)
    } else if (timeLeft === 0 && isTimerActive) {
      setIsTimerActive(false)
      handleComplete()
    }
    return () => clearInterval(iv)
  }, [isTimerActive, timeLeft])

  const startExercise = (ex) => {
    setActiveExercise(ex)
    setTimeLeft((ex.duration_minutes || ex.time) * 60)
    setIsTimerActive(true)
    setIsDone(false)
  }

  const handleComplete = async () => {
    setIsDone(true)
    try {
      await logExercise({
        exercise_id: activeExercise.id,
        duration:    activeExercise.duration_minutes || activeExercise.time,
        reps:        null,
        status:      'completed'
      })
    } catch (e) { console.error('Failed to log exercise', e) }
  }

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`

  const activeColor = COLOR[activeExercise?.color_theme] || COLOR.blue
  const ActiveIcon  = ICON_MAP[activeExercise?.icon_name] || Zap
  const totalSecs   = (activeExercise?.duration_minutes || activeExercise?.time || 1) * 60
  const circumference = 2 * Math.PI * 60

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <PatientSidebar />

      <main className={cn(
        'flex-1 flex flex-col min-w-0 relative h-screen transition-all duration-300',
        isDesktop ? (isCollapsed ? 'ml-[100px]' : 'ml-[300px]') : 'ml-0'
      )}>
        {/* Dot grid */}
        <div className="absolute inset-0 pointer-events-none opacity-30"
          style={{ backgroundImage: 'radial-gradient(#e2e8f0 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }} />

        {/* ═══ HEADER ══════════════════════════════════════════════════════ */}
        <header className="z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200 shrink-0">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-14 sm:h-16 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <PatientSidebarTrigger />
                <div className="min-w-0">
                  <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-none">Therapy Training</h1>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5 hidden sm:flex items-center gap-2">
                    <span className="text-blue-600 font-semibold flex items-center gap-1">
                      <Activity className="w-3 h-3" /> Oral Rehabilitation
                    </span>
                    <span className="text-slate-300">·</span>
                    <span>Patient Portal</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <NotificationBell color="blue" />
                <div
                  className="flex items-center gap-2.5 pl-1 pr-2 sm:pr-3 py-1 rounded-lg border border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50/30 transition-all cursor-pointer"
                  onClick={() => navigate('/patient/profile')}
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-sm">
                    {user?.full_name?.charAt(0)}
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-semibold text-slate-800 leading-none">{user?.full_name?.split(' ')[0]}</p>
                    <p className="text-[9px] font-medium text-blue-600 mt-0.5">Patient</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ═══ CONTENT ═════════════════════════════════════════════════════ */}
        <div className="flex-1 overflow-y-auto relative z-10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-20 space-y-6">

            {/* ── Goal card ── */}
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 sm:p-8 text-white relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-blue-500" />

              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/10 border border-white/15 rounded-xl flex items-center justify-center shrink-0">
                    <Award className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.18em]">
                        Protocol compliance
                      </p>
                      {sessionInfo && (
                        <span className={cn(
                          'px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider border',
                          sessionInfo.active
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                            : 'bg-slate-700/50 text-slate-400 border-slate-600/30'
                        )}>
                          {sessionInfo.label} · {sessionInfo.time}
                        </span>
                      )}
                    </div>
                    <h2 className="text-[20px] sm:text-[24px] font-extrabold tracking-tight">
                      {goalMinutes}-minute protocol
                    </h2>
                  </div>
                </div>

                {/* Progress */}
                <div className="sm:text-right space-y-2">
                  <p className="text-[11px] font-medium text-slate-400">
                    {totalMinutesToday}/{goalMinutes} min completed
                  </p>
                  <div className="flex items-center gap-3 sm:justify-end">
                    <div className="flex-1 sm:w-32 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${goalProgress}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className="h-full bg-blue-500 rounded-full"
                      />
                    </div>
                    <span className="text-[12px] font-bold text-blue-400 shrink-0">{goalProgress}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Section header ── */}
            <div className="flex items-center justify-between px-0.5">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.18em]">
                Active protocol nodes
              </p>
              <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                <RotateCcw className="w-3 h-3" /> Auto-synced
              </div>
            </div>

            {/* ── Exercise list ── */}
            {exercises.length === 0 && !isLoading ? (
              <div className="bg-white border border-dashed border-slate-200 rounded-xl p-10 flex flex-col items-center gap-3 text-center">
                <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center">
                  <Dumbbell className="w-5 h-5 text-slate-300" />
                </div>
                <p className="text-[12px] font-bold text-slate-400">No exercises assigned yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {exercises.map(ex => {
                  const count = dailyLogs.filter(l => (l.exercise_id || l.id) === ex.id).length
                  return (
                    <ExerciseCard
                      key={ex.id}
                      exercise={ex}
                      progress={count}
                      onClick={() => startExercise(ex)}
                    />
                  )
                })}
              </div>
            )}

            {/* ── Safety warning ── */}
            <div className="flex items-start gap-4 p-5 bg-white border border-amber-200 rounded-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-400" />
              <div className="w-8 h-8 bg-amber-50 border border-amber-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                <Info className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <h3 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider mb-1.5">
                  Physio safety warning
                </h3>
                <p className="text-[12px] text-slate-600 font-medium leading-relaxed">
                  Stop immediately if you experience sharp pain exceeding 4/10. Your clinician will be automatically notified if stress thresholds are exceeded.
                </p>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* ═══ TRAINING MODAL ══════════════════════════════════════════════════ */}
      <AnimatePresence>
        {activeExercise && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => !isTimerActive && setActiveExercise(null)}
              className="absolute inset-0 bg-slate-900/75 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              transition={{ duration: 0.15 }}
              className="relative w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden"
            >
              {/* Top bar */}
              <div className={`h-[3px] w-full ${activeColor.bar}`} />

              {/* Modal header */}
              <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center border', activeColor.bg, activeColor.border)}>
                    <ActiveIcon className={cn('w-4 h-4', activeColor.text)} />
                  </div>
                  <div>
                    <h3 className="text-[14px] font-bold text-slate-900 leading-tight">{activeExercise.title}</h3>
                    <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">
                      {activeExercise.level} · {activeExercise.duration_minutes || activeExercise.time} min
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveExercise(null)}
                  className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors shrink-0 mt-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-6">
                {!isDone ? (
                  <div className="space-y-6">

                    {/* Timer ring */}
                    <div className="flex justify-center">
                      <div className="relative w-44 h-44">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 136 136">
                          <circle cx="68" cy="68" r="60" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-100" />
                          <motion.circle
                            cx="68" cy="68" r="60" fill="none"
                            stroke="currentColor" strokeWidth="10" strokeLinecap="round"
                            strokeDasharray={circumference}
                            animate={{ strokeDashoffset: circumference * (1 - timeLeft / totalSecs) }}
                            className={activeColor.ring}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-[36px] font-extrabold text-slate-900 font-mono leading-none tracking-tight">
                            {formatTime(timeLeft)}
                          </span>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                            Remaining
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-col gap-2.5">
                      <button
                        onClick={() => setIsTimerActive(p => !p)}
                        className={cn(
                          'w-full h-11 rounded-xl text-[13px] font-bold flex items-center justify-center gap-2 transition-all shadow-sm',
                          isTimerActive
                            ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20'
                            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20'
                        )}
                      >
                        {isTimerActive
                          ? <><Pause className="w-4 h-4 fill-current" />Pause</>
                          : <><Play  className="w-4 h-4 fill-current ml-0.5" />Resume</>
                        }
                      </button>
                      <button
                        onClick={handleComplete}
                        className="w-full h-9 rounded-xl text-[11px] font-semibold text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all"
                      >
                        Skip to completion
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Completion state */
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center text-center py-4"
                  >
                    <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-center mb-4">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                    </div>
                    <h4 className="text-[18px] font-extrabold text-slate-900 tracking-tight mb-1">Exercise complete</h4>
                    <p className="text-[12px] text-slate-500 font-medium leading-relaxed max-w-[240px] mb-6">
                      Your rehabilitation data has been synchronised with your clinic profile.
                    </p>

                    {/* Summary strip */}
                    <div className="w-full grid grid-cols-2 gap-3 mb-6">
                      {[
                        { label: 'Duration', value: `${activeExercise.duration_minutes || activeExercise.time} min` },
                        { label: 'Protocol',  value: activeExercise.level },
                      ].map(s => (
                        <div key={s.label} className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">{s.label}</p>
                          <p className="text-[14px] font-extrabold text-slate-900">{s.value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2.5 w-full">
                      <button
                        onClick={() => startExercise(activeExercise)}
                        className="flex-1 h-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 text-[11px] font-bold uppercase tracking-wider hover:bg-slate-100 transition-all flex items-center justify-center gap-2"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Repeat
                      </button>
                      <button
                        onClick={() => setActiveExercise(null)}
                        className="flex-1 h-10 rounded-xl bg-slate-900 text-white text-[11px] font-bold uppercase tracking-wider hover:bg-blue-600 transition-all"
                      >
                        Done
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ExerciseTraining