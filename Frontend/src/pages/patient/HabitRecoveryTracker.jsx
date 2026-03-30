import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Flame, TrendingUp, Brain, CheckCircle,
  Zap, Wind, Activity, History, Info, Loader2, Sparkles,
  Smile, ChevronRight, Clock, Calendar, X
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useSidebar } from '@/context/SidebarContext'
import { useHealthTrackers } from '@/hooks/useHealthTrackers'
import * as api from '@/services/api'
import PatientSidebar, { PatientSidebarTrigger } from '@/components/PatientSidebar'
import NotificationBell from '@/components/NotificationBell'
import { toast } from 'sonner'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'
import { cn } from '@/lib/utils'

/* ─── Design tokens (matches PatientConsultations) ─────────────────────────── */
const ACCENTS = {
  amber:  { bg: 'bg-amber-50',   text: 'text-amber-600',   border: 'border-amber-100',   bar: 'bg-amber-500'   },
  rose:   { bg: 'bg-rose-50',    text: 'text-rose-600',    border: 'border-rose-100',    bar: 'bg-rose-500'    },
  emerald:{ bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100', bar: 'bg-emerald-500' },
  indigo: { bg: 'bg-indigo-50',  text: 'text-indigo-600',  border: 'border-indigo-100',  bar: 'bg-indigo-500'  },
  blue:   { bg: 'bg-blue-50',    text: 'text-blue-600',    border: 'border-blue-100',    bar: 'bg-blue-500'    },
}

/* ─── StatCard — exact pattern from Consultations ───────────────────────────── */
const StatCard = ({ title, value, subtext, icon: Icon, accent }) => {
  const t = ACCENTS[accent] || ACCENTS.amber
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-lg hover:border-slate-300 transition-all duration-200 group relative overflow-hidden">
      <div className={`absolute top-0 left-0 right-0 h-[3px] ${t.bar}`} />
      <div className="flex items-start justify-between mb-5">
        <div className={`w-10 h-10 rounded-lg ${t.bg} ${t.text} flex items-center justify-center ${t.border} border`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="flex items-baseline gap-1.5 mb-1">
        <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-none">{value}</h3>
      </div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-4">{title}</p>
      <div className="pt-3 border-t border-slate-100">
        <p className="text-[11px] text-slate-500 font-medium flex items-center gap-2">
          <span className={`w-1.5 h-1.5 rounded-full ${t.bar} opacity-50`} />
          {subtext}
        </p>
      </div>
    </div>
  )
}

/* ─── Section header — consistent with card headers ─────────────────────────── */
const CardHeader = ({ icon: Icon, label, action, accent = 'amber' }) => (
  <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/40">
    <div className="flex items-center gap-2">
      <Icon className={`w-3.5 h-3.5 ${ACCENTS[accent]?.text || 'text-amber-500'}`} />
      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.18em]">{label}</span>
    </div>
    {action}
  </div>
)

/* ─── Label ─────────────────────────────────────────────────────────────────── */
const FieldLabel = ({ children }) => (
  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-2 ml-0.5">{children}</p>
)

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════════════════ */
const HabitRecoveryTracker = () => {
  const { user } = useAuth()
  const { isCollapsed } = useSidebar()
  const navigate = useNavigate()
  const { analytics, habitAnalytics, logHabitEntry, isLoading, refresh } = useHealthTrackers()

  const [isSaving,          setIsSaving]          = useState(false)
  const [isSettingBaseline, setIsSettingBaseline] = useState(false)
  const [formData,          setFormData]          = useState({
    tobacco_count: '', areca_count: '',
    craving_level: '3', mood_score: '5', trigger_type: 'Stress'
  })
  const [baselineData, setBaselineData] = useState({
    tobacco_baseline: '10', areca_baseline: '5'
  })

  const stats   = habitAnalytics?.stats  || { current_avg: 0, reduction_percent: 0 }
  const streaks = analytics?.tobacco_free || { current_streak: 0, longest_streak: 0, consistency_score: 0 }
  const dailyLogs = habitAnalytics?.daily_logs   || []
  const history   = habitAnalytics?.interactions || []
  const hasBaseline = habitAnalytics?.has_baseline

  const chartData = useMemo(() =>
    dailyLogs.slice(-14).map(d => ({
      date:    new Date(d.log_date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
      tobacco: parseInt(d.tobacco) || 0,
      areca:   parseInt(d.areca)   || 0,
    })),
  [dailyLogs])

  const handleLog = async () => {
    if (!formData.tobacco_count && !formData.areca_count) {
      toast.error('Please enter usage counts (even if 0)')
      return
    }
    setIsSaving(true)
    try {
      await logHabitEntry({
        tobacco_count: parseInt(formData.tobacco_count) || 0,
        areca_count:   parseInt(formData.areca_count)   || 0,
        craving_level: parseInt(formData.craving_level),
        mood_score:    parseInt(formData.mood_score),
        trigger_type:  formData.trigger_type,
      })
      setFormData({ ...formData, tobacco_count: '', areca_count: '' })
      toast.success('Recovery log saved.')
    } catch { toast.error('Failed to save log') }
    finally   { setIsSaving(false) }
  }

  const handleSetBaseline = async () => {
    setIsSaving(true)
    try {
      await api.setBehaviorBaseline({
        patient_id:        user.id,
        tobacco_baseline:  parseInt(baselineData.tobacco_baseline) || 0,
        areca_baseline:    parseInt(baselineData.areca_baseline)   || 0,
      })
      toast.success('Baseline saved.')
      setIsSettingBaseline(false)
      refresh()
    } catch { toast.error('Failed to set baseline') }
    finally   { setIsSaving(false) }
  }

  const now = new Date()
  const todayLog = (habitAnalytics?.daily_logs || []).find(l => {
    const lDate = new Date(l.log_date)
    return lDate.getFullYear() === now.getFullYear() &&
           lDate.getMonth()    === now.getMonth()    &&
           lDate.getDate()     === now.getDate()
  })

  const dailyUsage = todayLog 
    ? (parseInt(todayLog.tobacco || 0) + parseInt(todayLog.areca || 0))
    : (parseInt(habitAnalytics?.daily?.tobacco || 0) + parseInt(habitAnalytics?.daily?.areca || 0))

  /* ── Loading ── */
  if (isLoading && !analytics) {
    return (
      <div className="flex h-screen bg-slate-50 overflow-hidden text-slate-900">
        <PatientSidebar />
        <main className={`flex-1 transition-all duration-300 ${isCollapsed ? 'xl:ml-[100px]' : 'xl:ml-[300px]'} flex flex-col items-center justify-center gap-4`}>
          <Loader2 className="w-7 h-7 animate-spin text-amber-500" />
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">Loading clinical data…</p>
        </main>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden text-slate-900">
      <PatientSidebar />

      <main className={`flex-1 transition-all duration-300 ${isCollapsed ? 'xl:ml-[100px]' : 'xl:ml-[300px]'} flex flex-col min-w-0 relative overflow-y-auto h-screen`}>

        {/* Subtle dot grid */}
        <div className="absolute inset-0 pointer-events-none opacity-30"
          style={{ backgroundImage: 'radial-gradient(#e2e8f0 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }} />

        {/* ═══ HEADER ═══════════════════════════════════════════════════════ */}
        <header className="sticky top-0 z-[100] bg-white/95 backdrop-blur-sm border-b border-slate-200 shrink-0">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-14 sm:h-16 flex items-center justify-between gap-3">

              <div className="flex items-center gap-3 min-w-0">
                <PatientSidebarTrigger />
                <div className="min-w-0">
                  <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-none">
                    Habit Recovery
                  </h1>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5 hidden sm:flex items-center gap-2">
                    <span className="text-amber-600 font-semibold flex items-center gap-1">
                      <Activity className="w-3 h-3" /> Protocol Monitoring
                    </span>
                    <span className="text-slate-300">·</span>
                    <span>Clinical Portal</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                {/* Recovery status pill */}
                <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Improving</span>
                </div>
                <NotificationBell color="amber" />
                <div
                  className="hidden sm:flex items-center gap-2.5 pl-1 pr-2 sm:pr-3 py-1 rounded-lg border border-slate-200 bg-white hover:border-amber-200 hover:bg-amber-50/30 transition-all cursor-pointer"
                  onClick={() => navigate('/patient/profile')}
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-amber-500 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-sm">
                    {user?.full_name?.charAt(0)}
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-semibold text-slate-800 leading-none">{user?.full_name?.split(' ')[0]}</p>
                    <p className="text-[9px] font-medium text-amber-600 mt-0.5">Patient</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ═══ CONTENT ══════════════════════════════════════════════════════ */}
        <div className="relative flex-1 max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-20 space-y-6">

          {/* ── Baseline banner ── */}
          {!hasBaseline && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-amber-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-500" />
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-amber-50 border border-amber-100 text-amber-600 rounded-lg flex items-center justify-center shrink-0">
                  <Info className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 leading-tight">Set your recovery baseline</p>
                  <p className="text-[12px] font-medium text-slate-500 mt-0.5">
                    We need your average usage before the protocol to track reduction.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSettingBaseline(true)}
                className="px-4 h-9 rounded-lg bg-amber-500 text-white text-[12px] font-bold hover:bg-amber-600 transition-all shrink-0 shadow-sm shadow-amber-500/20"
              >
                Set baseline
              </button>
            </motion.div>
          )}

          {/* ── Baseline modal ── */}
          <AnimatePresence>
            {isSettingBaseline && (
              <div
                className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
                onClick={() => setIsSettingBaseline(false)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="bg-white rounded-xl border border-slate-200 w-full max-w-md shadow-2xl overflow-hidden"
                  onClick={e => e.stopPropagation()}
                >
                  <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-500" />
                  <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-amber-50 border border-amber-100 text-amber-600 rounded-lg flex items-center justify-center">
                        <Info className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[14px] font-bold text-slate-900">Configure baseline</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">Average daily usage before recovery</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsSettingBaseline(false)}
                      className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <FieldLabel>Daily cigarettes</FieldLabel>
                        <input
                          type="number"
                          value={baselineData.tobacco_baseline}
                          onChange={e => setBaselineData({ ...baselineData, tobacco_baseline: e.target.value })}
                          className="w-full h-10 px-3.5 rounded-lg text-[14px] font-bold bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/10 transition-all"
                        />
                      </div>
                      <div>
                        <FieldLabel>Daily areca</FieldLabel>
                        <input
                          type="number"
                          value={baselineData.areca_baseline}
                          onChange={e => setBaselineData({ ...baselineData, areca_baseline: e.target.value })}
                          className="w-full h-10 px-3.5 rounded-lg text-[14px] font-bold bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/10 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 flex gap-2.5">
                    <button
                      onClick={() => setIsSettingBaseline(false)}
                      className="flex-1 h-9 rounded-lg text-[12px] font-semibold text-slate-500 bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSetBaseline}
                      disabled={isSaving}
                      className="flex-1 h-9 rounded-lg text-[12px] font-bold text-white bg-amber-500 hover:bg-amber-600 border border-amber-400 shadow-sm shadow-amber-500/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                    >
                      {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                      Save protocol
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* ── KPI Stats ── */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
          >
            <StatCard title="Daily Usage"    value={`${dailyUsage}`}                     subtext="Units in last 24h"         icon={Flame}     accent="rose"    />
            <StatCard title="Reduction"      value={`${stats.reduction_percent}%`}                       subtext="vs. baseline"              icon={TrendingUp} accent="emerald" />
            <StatCard title="Current Streak" value={`${streaks.current_streak || 0}d`}                    subtext="Consecutive clean logs"    icon={Zap}        accent="amber"   />
            <StatCard title="Consistency"    value={`${streaks.consistency_score || 0}%`}                 subtext="Protocol adherence"        icon={Brain}      accent="indigo"  />
          </motion.div>

          {/* ── Mastery highlight card ── */}
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 sm:p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-500" />

            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 text-[10px] font-bold uppercase tracking-[0.15em] border border-amber-500/20">
                  <Flame className="w-3 h-3" /> Recovery Mastery
                </span>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Consistency: {streaks.consistency_score}%
                  </h3>
                  <p className="text-slate-400 text-[13px] font-medium mt-2 leading-relaxed max-w-lg">
                    You've maintained zero usage for{' '}
                    <span className="text-amber-400 font-bold">{streaks.current_streak} days</span>.
                    Your adherence to the clinical protocol is{' '}
                    <span className="text-emerald-400 font-bold">optimal</span>.
                  </p>
                </div>
                <div className="flex items-center gap-6 pt-2">
                  <div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.15em] mb-1">Personal best</p>
                    <p className="text-xl font-extrabold">{streaks.longest_streak} days</p>
                  </div>
                  <div className="w-px h-8 bg-white/10" />
                  <div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.15em] mb-1">Clinic baseline</p>
                    <p className="text-xl font-extrabold text-amber-400">{habitAnalytics?.baseline?.tobacco_baseline || 10} units/d</p>
                  </div>
                </div>
              </div>

              {/* Progress ring */}
              <div className="shrink-0 relative w-32 h-32">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
                  <circle cx="64" cy="64" r="56" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
                  <motion.circle
                    cx="64" cy="64" r="56" fill="none"
                    stroke="#F59E0B" strokeWidth="10" strokeLinecap="round"
                    strokeDasharray={351.9}
                    initial={{ strokeDashoffset: 351.9 }}
                    animate={{ strokeDashoffset: 351.9 - (351.9 * (streaks.consistency_score / 100)) }}
                    transition={{ duration: 1.4, ease: 'easeOut' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
                  <Flame className="w-7 h-7 text-amber-500" />
                  <span className="text-sm font-extrabold text-white">{streaks.consistency_score}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Log + chart grid ── */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

            {/* Log form */}
            <div className="xl:col-span-5">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg hover:border-slate-300 transition-all duration-200 relative">
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-500" />
                <CardHeader icon={Zap} label="Log today's progress" accent="amber"
                  action={<span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{new Date().toLocaleDateString([], { weekday: 'long' })}</span>}
                />

                <div className="p-5 space-y-5">
                  {/* Cigarettes + Areca */}
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { key: 'tobacco_count', label: 'Cigarettes', icon: Wind, accent: 'amber' },
                      { key: 'areca_count',   label: 'Areca nut',  icon: Activity, accent: 'blue' },
                    ].map(({ key, label, icon: Icon, accent }) => (
                      <div key={key}>
                        <FieldLabel>{label}</FieldLabel>
                        <div className="relative group/inp">
                          <input
                            type="number"
                            value={formData[key]}
                            onChange={e => setFormData({ ...formData, [key]: e.target.value })}
                            placeholder="0"
                            className={cn(
                              'w-full h-14 px-3.5 pr-10 rounded-lg text-2xl font-extrabold text-slate-900',
                              'bg-slate-50 border border-slate-200',
                              'focus:outline-none transition-all',
                              accent === 'amber'
                                ? 'focus:border-amber-400 focus:ring-2 focus:ring-amber-500/10'
                                : 'focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10'
                            )}
                          />
                          <div className={cn(
                            'absolute right-3 top-1/2 -translate-y-1/2 transition-colors',
                            accent === 'amber'
                              ? 'text-slate-300 group-focus-within/inp:text-amber-500'
                              : 'text-slate-300 group-focus-within/inp:text-blue-500'
                          )}>
                            <Icon className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Divider */}
                  <div className="h-px bg-slate-100" />

                  {/* Craving slider */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <FieldLabel>Craving intensity</FieldLabel>
                      <span className="text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full uppercase">
                        {formData.craving_level}/10
                      </span>
                    </div>
                    <input
                      type="range" min="1" max="10"
                      value={formData.craving_level}
                      onChange={e => setFormData({ ...formData, craving_level: e.target.value })}
                      className="w-full accent-amber-500 h-1.5 rounded-full appearance-none cursor-pointer bg-slate-100"
                    />
                    <div className="flex justify-between mt-1">
                      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Stable</span>
                      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Intense</span>
                    </div>
                  </div>

                  {/* Trigger + Mood */}
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { key: 'trigger_type', label: 'Primary trigger', options: ['Stress','Social','Routine','Boredom'], accent: 'amber' },
                      {
                        key: 'mood_score', label: 'Mood level', accent: 'blue',
                        options: [
                          { value: '1', label: 'Depressed' },
                          { value: '3', label: 'Anxious' },
                          { value: '5', label: 'Neutral' },
                          { value: '7', label: 'Good' },
                          { value: '10', label: 'Excellent' },
                        ]
                      },
                    ].map(({ key, label, options, accent }) => (
                      <div key={key}>
                        <FieldLabel>{label}</FieldLabel>
                        <select
                          value={formData[key]}
                          onChange={e => setFormData({ ...formData, [key]: e.target.value })}
                          className={cn(
                            'w-full h-10 px-3 rounded-lg text-[12px] font-semibold text-slate-700',
                            'bg-slate-50 border border-slate-200',
                            'focus:outline-none transition-all',
                            accent === 'amber'
                              ? 'focus:border-amber-400 focus:ring-2 focus:ring-amber-500/10'
                              : 'focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10'
                          )}
                        >
                          {options.map(o =>
                            typeof o === 'string'
                              ? <option key={o} value={o}>{o}</option>
                              : <option key={o.value} value={o.value}>{o.label}</option>
                          )}
                        </select>
                      </div>
                    ))}
                  </div>

                  {/* CTA */}
                  <button
                    onClick={handleLog}
                    disabled={isSaving}
                    className={cn(
                      'w-full h-12 rounded-xl text-[13px] font-bold text-white',
                      'bg-amber-500 hover:bg-amber-600',
                      'shadow-sm shadow-amber-500/20',
                      'disabled:opacity-50 disabled:pointer-events-none',
                      'transition-all duration-150 active:scale-[0.99]',
                      'flex items-center justify-center gap-2'
                    )}
                  >
                    {isSaving
                      ? <><Loader2 className="w-4 h-4 animate-spin" />Saving…</>
                      : <><CheckCircle className="w-4 h-4" />Save recovery log</>
                    }
                  </button>
                </div>
              </div>
            </div>

            {/* Chart + timeline */}
            <div className="xl:col-span-7 space-y-5">

              {/* Bar chart */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg hover:border-slate-300 transition-all duration-200 relative">
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-500" />
                <CardHeader icon={TrendingUp} label="Clinical usage analysis" accent="amber"
                  action={<span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Last 14 days</span>}
                />
                <div className="p-5">
                  <div className="h-[240px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} barGap={4}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="date" axisLine={false} tickLine={false}
                          tick={{ fill: '#94A3B8', fontSize: 10, fontWeight: 700 }} dy={8} />
                        <YAxis axisLine={false} tickLine={false}
                          tick={{ fill: '#94A3B8', fontSize: 10, fontWeight: 700 }} />
                        <Tooltip
                          cursor={{ fill: '#F8FAFC' }}
                          contentStyle={{
                            borderRadius: '12px', border: '1px solid #E2E8F0',
                            boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                            padding: '10px 14px', fontSize: '12px', fontWeight: 700
                          }}
                        />
                        <Bar dataKey="tobacco" name="Cigarettes" fill="#F59E0B" radius={[4,4,0,0]} barSize={18} />
                        <Bar dataKey="areca"   name="Areca Nut"  fill="#E2E8F0" radius={[4,4,0,0]} barSize={18} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Interaction timeline */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg hover:border-slate-300 transition-all duration-200 relative">
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-slate-400" />
                <CardHeader icon={History} label="Interaction timeline" accent="blue"
                  action={
                    <span className="px-2 py-0.5 rounded-full bg-slate-900 text-white text-[9px] font-bold uppercase tracking-wider">
                      {history.length} entries
                    </span>
                  }
                />

                <div className="divide-y divide-slate-100">
                  {history.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center px-5">
                      <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center">
                        <History className="w-5 h-5 text-slate-300" />
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-slate-900">No entries yet</p>
                        <p className="text-[11px] font-medium text-slate-400 mt-0.5">Your first log will appear here</p>
                      </div>
                    </div>
                  ) : (
                    history.slice(0, 6).map((h, i) => {
                      const hasUsage = parseInt(h.tobacco) > 0
                      return (
                        <div key={i} className="flex items-center justify-between px-5 py-3.5 group hover:bg-slate-50 transition-colors cursor-default relative">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              'w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border',
                              hasUsage
                                ? 'bg-rose-50 text-rose-600 border-rose-100'
                                : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                            )}>
                              {hasUsage ? <Zap className="w-4 h-4" /> : <Smile className="w-4 h-4" />}
                            </div>
                            <div>
                              <p className="text-[13px] font-bold text-slate-900 leading-tight">
                                {hasUsage ? `${h.tobacco} cigarette${parseInt(h.tobacco) > 1 ? 's' : ''} logged` : 'Zero usage — clean day'}
                              </p>
                              <p className="text-[10px] font-medium text-slate-400 mt-0.5 flex items-center gap-2">
                                <Clock    className="w-3 h-3 text-amber-500" />
                                {new Date(h.log_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                <span className="text-slate-300">·</span>
                                <Calendar className="w-3 h-3 text-blue-400" />
                                {new Date(h.log_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right hidden sm:block">
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Craving</p>
                              <p className="text-[12px] font-bold text-slate-700">{h.craving_level || 3}/10</p>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[9px] font-bold uppercase tracking-wider border border-slate-200">
                              {h.trigger_type || 'Stress'}
                            </span>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default HabitRecoveryTracker