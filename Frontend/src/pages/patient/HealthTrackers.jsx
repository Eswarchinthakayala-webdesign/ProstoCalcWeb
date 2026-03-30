import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
    Activity, Flame, Pill, TrendingUp, History, Calendar, Clock,
    Plus, ChevronRight, ArrowLeft, Search, ArrowRight, Loader2,
    CheckCircle, AlertCircle, XCircle, Info, ShieldCheck, Sparkles, Lock,
    Zap, Brain, Smile, Wind
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
    LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
    Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts'
import { useAuth } from '@/context/AuthContext'
import { useSidebar } from '@/context/SidebarContext'
import { useHealthTrackers } from '@/hooks/useHealthTrackers'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import PatientSidebar, { PatientSidebarTrigger } from '@/components/PatientSidebar'
import NotificationBell from '@/components/NotificationBell'
import api from '@/services/api'

// ─── StatCard Component (matching PatientConsultations style) ───────────────────

const StatCard = ({ title, value, subtext, icon: Icon, accent }) => {
  const accents = {
    teal:   { bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-100', bar: 'bg-teal-500' },
    amber:  { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100', bar: 'bg-amber-500' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100', bar: 'bg-indigo-500' },
    emerald:{ bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100', bar: 'bg-emerald-500' },
    blue:   { bg: 'bg-blue-50',   text: 'text-blue-600',    border: 'border-blue-100',    bar: 'bg-blue-500' },
    rose:   { bg: 'bg-rose-50',   text: 'text-rose-600',    border: 'border-rose-100',    bar: 'bg-rose-500' },
  }
  const t = accents[accent] || accents.blue

  return (
    <motion.div 
      whileHover={{ scale: 1.01 }}
      className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-lg transition-all duration-200 group relative overflow-hidden"
    >
      <div className={`absolute top-0 left-0 right-0 h-[3px] ${t.bar}`} />
      
      <div className="flex items-start justify-between mb-4">
        <div className={`w-9 h-9 rounded-lg ${t.bg} ${t.text} flex items-center justify-center ${t.border} border`}>
          <Icon className="w-4.5 h-4.5" />
        </div>
      </div>

      <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-none mb-1 group-hover:text-blue-600 transition-colors uppercase">{value}</h3>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{title}</p>
      
      <div className="pt-2 border-t border-slate-50">
        <p className="text-[10px] text-slate-500 font-medium flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${t.bar} opacity-40`} />
          {subtext}
        </p>
      </div>
    </motion.div>
  )
}

// ─── TrackerCard Component (matching consultation card style) ───────────────────

const TrackerCard = ({ title, category, value, unit, icon: Icon, color, onClick, status = "OPTIMAL", lastSync }) => {
    const colorStyles = {
        blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100', bar: 'bg-blue-500', hover: 'hover:border-blue-300' },
        emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100', bar: 'bg-emerald-500', hover: 'hover:border-emerald-300' },
        amber: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100', bar: 'bg-amber-500', hover: 'hover:border-amber-300' },
        indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100', bar: 'bg-indigo-500', hover: 'hover:border-indigo-300' },
    }
    const c = colorStyles[color] || colorStyles.blue

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -4 }}
            onClick={onClick}
            className={`bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col relative overflow-hidden group cursor-pointer hover:shadow-lg ${c.hover} transition-all duration-200`}
        >
            <div className={`absolute top-0 left-0 right-0 h-[3px] ${c.bar}`} />
            
            <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg ${c.bg} ${c.text} flex items-center justify-center ${c.border} border shrink-0`}>
                        <Icon className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 leading-tight">{title}</h3>
                        <p className="text-[11px] font-medium text-slate-500 mt-0.5 flex items-center gap-1">
                            {category}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4 bg-slate-50/50 p-3 rounded-lg border border-slate-100/60">
                <div className="flex flex-col gap-1">
                    <span className="text-[9px] uppercase font-bold text-slate-400 flex items-center gap-1 tracking-wider">
                        <Calendar className="w-3 h-3" /> Last Sync
                    </span>
                    <span className="text-xs font-semibold text-slate-700">
                        {lastSync || 'No data'}
                    </span>
                </div>
                <div className="flex flex-col gap-1">
                    <span className="text-[9px] uppercase font-bold text-slate-400 flex items-center gap-1 tracking-wider">
                        <Activity className="w-3 h-3" /> Current
                    </span>
                    <span className="text-xs font-semibold text-slate-700">
                        <span className="text-lg">{value}</span> <span className="text-xs text-slate-400 ml-1">{unit}</span>
                    </span>
                </div>
            </div>

            <div className="flex justify-between items-center mt-auto">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1.5 ${c.bg} ${c.text} ${c.border}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${c.bar}`} />
                    {status}
                </span>
                <div className="flex items-center gap-1 text-slate-400 text-[11px] font-medium group-hover:text-blue-600 transition-colors">
                    View <ArrowRight className="w-3 h-3" />
                </div>
            </div>
        </motion.div>
    )
}

const ComplianceBar = ({ label, score, color, icon: Icon }) => {
    const colors = {
        emerald: "bg-emerald-500 text-emerald-600",
        indigo: "bg-indigo-500 text-indigo-600",
        amber: "bg-amber-500 text-amber-600",
        blue: "bg-blue-500 text-blue-600"
    }
    const c = colors[color] || colors.blue
    
    return (
        <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[11px] font-bold">
                <span className="text-slate-500 uppercase flex items-center gap-1.5">
                    <Icon className={`w-3 h-3 ${c.split(' ')[1]}`} />
                    {label}
                </span>
                <span className="text-slate-900">{score}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className={`h-full ${c.split(' ')[0]} rounded-full shadow-[0_0_8px_rgba(0,0,0,0.1)]`}
                />
            </div>
        </div>
    )
}

// ─── Dashboard Overview ─────────────────────────────────────────────────────────

const DashboardOverview = ({ analytics, mouthHistory, medications, onNavigate, navigate }) => {
    const { user } = useAuth()
    const complianceScore = useMemo(() => {
        if (!analytics) return 0;
        const med = analytics.medication_compliance?.consistency_score || 0;
        const physio = analytics.physio?.consistency_score || 0;
        const habit = analytics.tobacco_free?.consistency_score || 0;
        
        // Count how many trackers actually have data (active or historical)
        let total = 0;
        let count = 0;
        
        if (analytics.medication_compliance) { total += med; count++; }
        if (analytics.physio) { total += physio; count++; }
        if (analytics.tobacco_free) { total += habit; count++; }
        
        return count > 0 ? Math.round(total / count) : 0;
    }, [analytics]);

    const latestMouth = mouthHistory.length > 0 ? mouthHistory[mouthHistory.length - 1].value_mm : '--';
    const lastMouthDate = mouthHistory.length > 0 
        ? new Date(mouthHistory[mouthHistory.length - 1].entry_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : 'No data';
    
    const activeMeds = medications?.length || 0;
    const tobaccoStreak = analytics?.tobacco_free?.current_streak || 0;

    const getLastMedDate = () => {
        if (analytics?.medication_compliance?.last_sync_date) {
            return new Date(analytics.medication_compliance.last_sync_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
        if (!medications || medications.length === 0) return 'No data';
        const allLogs = medications.flatMap(m => m.logs || []);
        if (allLogs.length === 0) return 'No logs';
        const sorted = [...allLogs].sort((a, b) => new Date(b.log_date) - new Date(a.log_date));
        return new Date(sorted[0].log_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    const getHabitSyncDate = () => {
        if (analytics?.tobacco_free?.last_sync_date) {
            return new Date(analytics.tobacco_free.last_sync_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
        return 'Today'; // Default fallback
    }

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
        >
            {/* KPI Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                <StatCard 
                    title="Mouth Opening" 
                    value={latestMouth} 
                    subtext="Latest measurement" 
                    icon={Activity} 
                    accent="indigo" 
                />
                <StatCard 
                    title="Medication Adherence" 
                    value={`${analytics?.medication_compliance?.consistency_score || 0}%`} 
                    subtext="Consistency score" 
                    icon={Pill} 
                    accent="emerald" 
                />
                <StatCard 
                    title="Tobacco Free" 
                    value={tobaccoStreak} 
                    subtext="Days streak" 
                    icon={Flame} 
                    accent="amber" 
                />
                <StatCard 
                    title="Active Meds" 
                    value={activeMeds} 
                    subtext="Prescriptions" 
                    icon={ShieldCheck} 
                    accent="blue" 
                />
            </div>

            {/* Tracker Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                <TrackerCard 
                    title="Mouth Opening" 
                    category="Physio Stability" 
                    value={latestMouth} 
                    unit="mm" 
                    icon={Activity} 
                    color="indigo"
                    status={latestMouth > 35 ? "OPTIMAL" : "TRACKING"}
                    lastSync={lastMouthDate}
                    onClick={() => navigate('/patient/mouth-opening')}
                />
                <TrackerCard 
                    title="Medication Protocol" 
                    category="Prescription Adherence" 
                    value={analytics?.medication_compliance?.consistency_score || 0} 
                    unit="%" 
                    icon={Pill} 
                    color="emerald"
                    status={analytics?.medication_compliance?.consistency_score > 80 ? "OPTIMAL" : "MONITORING"}
                    lastSync={getLastMedDate()}
                    onClick={() => navigate('/patient/medication')}
                />
                <TrackerCard 
                    title="Tobacco Free" 
                    category="Recovery Habit" 
                    value={tobaccoStreak} 
                    unit="Days" 
                    icon={Flame} 
                    color="amber"
                    status={tobaccoStreak > 30 ? "EXCELLENT" : "TRACKING"}
                    lastSync={getHabitSyncDate()}
                    onClick={() => navigate('/patient/habit-tracker')}
                />
            </div>

            {/* Compliance Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full -mr-16 -mt-16 blur-3xl" />
                    <div className="flex items-center justify-between mb-8 relative z-10">
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-blue-600" />
                            Recovery Compliance Score
                        </h3>
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> Updated Live
                        </Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-center relative z-10">
                        {/* Circular Progress (SVG) */}
                        <div className="flex justify-center relative">
                            <div className="relative w-40 h-40">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle
                                        cx="80"
                                        cy="80"
                                        r="74"
                                        stroke="currentColor"
                                        strokeWidth="8"
                                        fill="transparent"
                                        className="text-slate-100"
                                    />
                                    <motion.circle
                                        cx="80"
                                        cy="80"
                                        r="74"
                                        stroke="currentColor"
                                        strokeWidth="10"
                                        strokeDasharray={465}
                                        initial={{ strokeDashoffset: 465 }}
                                        animate={{ strokeDashoffset: 465 - (465 * complianceScore) / 100 }}
                                        transition={{ duration: 1.5, ease: "easeOut" }}
                                        strokeLinecap="round"
                                        fill="transparent"
                                        className="text-blue-600 drop-shadow-[0_0_8px_rgba(37,99,235,0.4)]"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                    <span className="text-4xl font-black text-slate-900 leading-none">{complianceScore}<span className="text-xl text-slate-400">%</span></span>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase mt-1 tracking-widest">Global</span>
                                </div>
                            </div>
                        </div>

                        {/* Breakdown Metrics */}
                        <div className="space-y-4">
                            <ComplianceBar 
                                label="Medication" 
                                score={analytics?.medication_compliance?.consistency_score || 0} 
                                color="emerald" 
                                icon={Pill} 
                            />
                            <ComplianceBar 
                                label="Physiotherapy" 
                                score={analytics?.physio?.consistency_score || 0} 
                                color="indigo" 
                                icon={Activity} 
                            />
                            <ComplianceBar 
                                label="Recovery Habit" 
                                score={analytics?.tobacco_free?.consistency_score || 0} 
                                color="amber" 
                                icon={Flame} 
                            />
                        </div>
                    </div>
                </div>
                
                <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden group">
                    <div className="absolute bottom-0 right-0 w-40 h-40 bg-blue-500/10 rounded-full -mr-20 -mb-20 blur-3xl group-hover:bg-blue-500/20 transition-colors duration-500" />
                    
                    <div className="flex items-start gap-4 h-full flex-col relative z-10">
                        <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20">
                            <Sparkles className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">AI Recovery Insight</p>
                            <p className="text-lg font-medium leading-snug">
                                {complianceScore > 80 
                                    ? "Exceptional adherence! Your commitment significantly reduces post-operative risks. Maintain this momentum."
                                    : complianceScore > 50 
                                        ? "Good progress, but there's room for optimization in your physiotherapy routine to ensure faster stabilization."
                                        : "Standard recovery alert: Consistency in medication and physiotherapy is critical this week for optimal outcomes."}
                            </p>
                        </div>
                        <div className="mt-auto pt-4 flex items-center gap-2 border-t border-white/10 w-full">
                            <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/20 border-none">
                                {complianceScore > 50 ? "LOW RISK" : "OBSERVATION"}
                            </Badge>
                            <span className="text-[10px] font-medium text-slate-400">Analysis v2.1</span>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}

// ─── Mouth Opening Tracker View ───────────────────────────────────────────────

const MouthTrackerView = ({ history, onLog, onBack, isLoading }) => {
    const [val, setVal] = useState('')
    const [isSaving, setIsSaving] = useState(false)

    // Check if user has already logged entry today
    const today = new Date().toISOString().split('T')[0];
    const todayEntry = history.find(h => {
        const entryDate = new Date(h.entry_date).toISOString().split('T')[0];
        return entryDate === today;
    });
    const hasLoggedToday = !!todayEntry;

    const handleSave = async () => {
        if (!val || isNaN(val)) {
            toast.error("Please enter a valid numeric measurement.")
            return
        }
        if (hasLoggedToday) {
            toast.info("You've already logged your mouth opening today. Come back tomorrow!")
            return
        }
        setIsSaving(true)
        await onLog(val)
        setIsSaving(false)
        setVal('')
    }

    const chartData = useMemo(() => {
        return history.slice(-14).map(h => ({
            date: new Date(h.entry_date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
            value: h.value_mm
        }))
    }, [history]);

    const stats = useMemo(() => {
        if (history.length === 0) return { avg: 0, peak: 0, growth: 0 };
        const values = history.map(h => h.value_mm);
        const avg = (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
        const peak = Math.max(...values);
        const prev = values.length > 1 ? values[values.length - 2] : values[0];
        const latest = values[values.length - 1];
        const growth = latest - prev;
        return { avg, peak, growth };
    }, [history]);

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-12">
            {/* Header Area */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-bold text-[10px] uppercase tracking-widest transition-all mb-3 group">
                        <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                        Back to Dashboard
                    </button>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Mouth Opening <span className="text-indigo-600">Tracker</span></h2>
                    <p className="text-sm text-slate-500 font-medium">Monitor your recovery progress and physio stability.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="hidden sm:flex flex-col items-end">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Status</span>
                        <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-50 px-3 py-1 font-bold">Progressing Satisfactorily</Badge>
                    </div>
                </div>
            </div>

            {/* Quick Insights Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Average', value: `${stats.avg}mm`, icon: Activity, color: 'blue' },
                    { label: 'Peak Record', value: `${stats.peak}mm`, icon: TrendingUp, color: 'indigo' },
                    { label: 'Growth', value: `${stats.growth >= 0 ? '+' : ''}${stats.growth}mm`, icon: ArrowRight, color: stats.growth >= 0 ? 'emerald' : 'rose' },
                    { label: 'Total Logs', value: history.length, icon: History, color: 'slate' }
                ].map((s, i) => (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={i} 
                        className="bg-white border border-slate-200/60 p-4 rounded-2xl shadow-sm"
                    >
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-xl bg-${s.color}-50 text-${s.color}-600 border border-${s.color}-100`}>
                                <s.icon className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">{s.label}</p>
                                <p className="text-lg font-black text-slate-900 leading-tight">{s.value}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Measurement Entry - Left (4 cols) */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Today's Entry Status Card */}
                    <div className={`relative overflow-hidden rounded-3xl border-2 transition-all duration-500 ${hasLoggedToday 
                        ? 'bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200 shadow-lg shadow-emerald-500/10' 
                        : 'bg-white border-slate-200 shadow-xl shadow-slate-200/20'}`}>
                        {/* Decorative Elements */}
                        <div className={`absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 transition-transform duration-500 opacity-30 ${hasLoggedToday ? 'bg-emerald-200' : 'bg-indigo-50'}`} />
                        <div className={`absolute bottom-0 left-0 w-24 h-24 rounded-full -ml-12 -mb-12 opacity-20 ${hasLoggedToday ? 'bg-green-200' : 'bg-indigo-100'}`} />
                        
                        <div className="relative z-10 p-6 sm:p-8">
                            {/* Status Badge */}
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-2">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${hasLoggedToday 
                                        ? 'bg-emerald-100 text-emerald-600' 
                                        : 'bg-indigo-100 text-indigo-600'}`}>
                                        {hasLoggedToday ? <CheckCircle className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                                    </div>
                                    <div>
                                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Today's Status</p>
                                        <p className={`text-sm font-bold ${hasLoggedToday ? 'text-emerald-600' : 'text-slate-700'}`}>
                                            {hasLoggedToday ? 'Entry Completed' : 'Ready to Log'}
                                        </p>
                                    </div>
                                </div>
                                <Badge className={`${hasLoggedToday 
                                    ? 'bg-emerald-100 text-emerald-700 border-emerald-200' 
                                    : 'bg-indigo-100 text-indigo-700 border-indigo-200'} font-bold text-[10px] px-3 py-1`}>
                                    {hasLoggedToday ? 'DONE' : 'PENDING'}
                                </Badge>
                            </div>

                            {/* Current Value Display */}
                            <div className={`mb-6 p-5 rounded-2xl ${hasLoggedToday 
                                ? 'bg-white/80 border border-emerald-100' 
                                : 'bg-slate-50/80 border border-slate-100'}`}>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                        {hasLoggedToday ? "Today's Measurement" : 'Previous Reading'}
                                    </span>
                                    {hasLoggedToday && (
                                        <span className="text-[9px] font-bold text-emerald-500 flex items-center gap-1">
                                            <CheckCircle className="w-3 h-3" /> Logged
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <span className={`text-4xl font-black transition-all ${hasLoggedToday ? 'text-emerald-600' : 'text-slate-300'}`}>
                                        {hasLoggedToday ? todayEntry.value_mm : '--'}
                                    </span>
                                    <span className={`text-sm font-bold ${hasLoggedToday ? 'text-emerald-400' : 'text-slate-400'}`}>mm</span>
                                </div>
                            </div>

                            {/* Input Section */}
                            {hasLoggedToday ? (
                                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Lock className="w-4 h-4 text-emerald-500" />
                                        <span className="text-xs font-bold text-emerald-700">Entry Locked</span>
                                    </div>
                                    <p className="text-xs text-emerald-600">
                                        You've already logged your mouth opening today. Great job staying consistent! Come back tomorrow to log a new measurement.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] ml-1">Measurement (mm)</label>
                                            <div className="relative mt-1.5">
                                                <Input 
                                                    type="number"
                                                    value={val}
                                                    onChange={(e) => setVal(e.target.value)}
                                                    placeholder="42"
                                                    className="h-16 text-2xl font-black bg-slate-50/50 border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all rounded-2xl pr-16"
                                                />
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                                                    <span className="text-slate-400 font-bold text-sm tracking-tight">MM</span>
                                                    <div className="w-px h-4 bg-slate-200 mx-1" />
                                                    <Activity className="w-4 h-4 text-indigo-400" />
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <Button 
                                            onClick={handleSave}
                                            disabled={!val || isSaving}
                                            className="w-full h-14 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl shadow-lg shadow-indigo-600/20 active:scale-[0.98] transition-all group"
                                        >
                                            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                                <span className="flex items-center gap-2">
                                                    Register Entry <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                                </span>
                                            )}
                                        </Button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="bg-indigo-900 rounded-3xl p-6 text-white shadow-xl shadow-indigo-950/20 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <ShieldCheck className="w-24 h-24" />
                        </div>
                        <h4 className="text-sm font-black uppercase tracking-widest text-indigo-300 mb-2">ProstoCalc Advice</h4>
                        <p className="text-sm text-indigo-50 font-medium leading-relaxed mb-4">
                            Consistently tracking your mouth opening helps clinicians tailor your recovery plan. Aim for 3 readings per day.
                        </p>
                        <div className="flex items-center gap-2 text-indigo-200">
                            <CheckCircle className="w-4 h-4" />
                            <span className="text-xs font-bold">Clinically Validated</span>
                        </div>
                    </div>
                </div>

                {/* Chart - Right (8 cols) */}
                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-indigo-600" />
                                Recovery Trajectory
                            </h3>
                            <p className="text-xs text-slate-400 font-medium font-mono uppercase tracking-widest mt-0.5">Physical Stability Graph</p>
                        </div>
                        <div className="flex gap-2">
                           <Badge variant="outline" className="border-slate-100 font-bold text-[10px]">14 Days</Badge>
                        </div>
                    </div>
                    
                    <div className="h-[320px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorMouth" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15}/>
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis 
                                    dataKey="date" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                                    dy={15}
                                />
                                <YAxis 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                                    dx={-10}
                                />
                                <Tooltip 
                                    contentStyle={{ 
                                        backgroundColor: '#fff', 
                                        borderRadius: '16px', 
                                        border: '1px solid #e2e8f0',
                                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                        padding: '12px'
                                    }}
                                    itemStyle={{ fontSize: '14px', fontWeight: 'bold', color: '#4f46e5' }}
                                    labelStyle={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 'bold', marginBottom: '4px' }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="value" 
                                    stroke="#6366f1" 
                                    strokeWidth={4} 
                                    fillOpacity={1} 
                                    fill="url(#colorMouth)" 
                                    animationDuration={1500}
                                    dot={{ r: 4, fill: '#fff', stroke: '#6366f1', strokeWidth: 2 }}
                                    activeDot={{ r: 6, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* History List */}
            <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <History className="w-5 h-5 text-slate-400" />
                        Clinical Session Logs
                    </h3>
                    <div className="flex items-center gap-2">
                        <Search className="w-4 h-4 text-slate-300" />
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">History</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {history.length === 0 ? (
                        <div className="col-span-full py-20 flex flex-col items-center text-center">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                                <History className="w-8 h-8 text-slate-200" />
                            </div>
                            <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">No historical data found</p>
                            <p className="text-xs text-slate-300 mt-1">Start by adding your first measurement above.</p>
                        </div>
                    ) : (
                        [...history].reverse().map((h, i) => {
                            const entryDate = new Date(h.entry_date);
                            const isToday = entryDate.toISOString().split('T')[0] === today;
                            
                            return (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.05 }}
                                key={i} 
                                className={`group relative overflow-hidden border-2 transition-all duration-300 rounded-2xl ${
                                    isToday 
                                        ? 'bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-500/10' 
                                        : 'bg-white border-slate-100 hover:border-indigo-100 hover:shadow-xl hover:shadow-indigo-500/5'
                                }`}
                            >
                                {/* Top accent bar */}
                                <div className={`h-1.5 w-full ${isToday ? 'bg-emerald-500' : 'bg-indigo-500'}`} />
                                
                                <div className="p-5">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border ${
                                                isToday 
                                                    ? 'bg-emerald-100 text-emerald-600 border-emerald-200' 
                                                    : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                                            }`}>
                                                {isToday ? <CheckCircle className="w-5 h-5" /> : <Calendar className="w-5 h-5" />}
                                            </div>
                                            <div>
                                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{isToday ? "Today's" : 'Historical'} Entry</p>
                                                <p className="text-xs font-bold text-slate-700">
                                                    {entryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </p>
                                            </div>
                                        </div>
                                        {isToday && (
                                            <Badge className="bg-emerald-100 text-emerald-600 border-emerald-200 font-bold text-[9px] px-2 py-0.5">
                                                TODAY
                                            </Badge>
                                        )}
                                    </div>
                                    
                                    <div className="flex items-end justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Measured Value</span>
                                            <div className="flex items-baseline gap-1">
                                                <span className={`text-3xl font-black transition-transform group-hover:scale-110 origin-left ${isToday ? 'text-emerald-600' : 'text-indigo-600'}`}>
                                                    {h.value_mm}
                                                </span>
                                                <span className="text-xs font-bold text-slate-400">MM</span>
                                            </div>
                                        </div>
                                        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold ${h.value_mm > 35 ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${h.value_mm > 35 ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                            {h.value_mm > 35 ? 'Optimal' : 'Monitoring'}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )})
                    )}
                </div>
            </div>
        </div>
    )
}

// ─── Medication Tracker View ─────────────────────────────────────────────────

const MedTrackerView = ({ medications, analytics, onLog, onAdd, onDelete, onBack }) => {
    const [showAdd, setShowAdd] = useState(false)
    const [newMed, setNewMed] = useState({ name: '', dosage: '', frequency: '', color_tag: '#3B82F6', start_date: new Date().toISOString().split('T')[0] })

    const handleAdd = () => {
        if (!newMed.name) {
            toast.error("Medication name is required.")
            return
        }
        onAdd(newMed)
        setShowAdd(false)
        setNewMed({ name: '', dosage: '', frequency: '', color_tag: '#3B82F6', start_date: new Date().toISOString().split('T')[0] })
    }

    const adherenceData = useMemo(() => {
        const dateMap = {};
        medications.forEach(med => {
            (med.logs || []).forEach(log => {
                const dateKey = log.log_date;
                if (!dateMap[dateKey]) dateMap[dateKey] = { date: dateKey, shortDate: new Date(dateKey).toLocaleDateString([], { month: 'short', day: 'numeric' }), taken: 0, missed: 0 };
                if (log.status === 'taken') dateMap[dateKey].taken++;
                else dateMap[dateKey].missed++;
            });
        });
        return Object.values(dateMap).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-7);
    }, [medications]);

    const stats = useMemo(() => {
        let totalTaken = 0;
        let totalMissed = 0;
        medications.forEach(m => {
            (m.logs || []).forEach(l => {
                if (l.status === 'taken') totalTaken++;
                else totalMissed++;
            });
        });
        return { taken: totalTaken, missed: totalMissed };
    }, [medications]);

    return (
        <div className="space-y-6">
            <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-blue-600 font-medium text-sm transition-colors mb-2 group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to Dashboard
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    {/* Summary Card */}
                    <div className="bg-white border border-slate-200 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-bold text-slate-900">Medication Overview</h3>
                            <Button 
                                onClick={() => setShowAdd(true)}
                                size="sm"
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                <Plus className="w-4 h-4 mr-1" /> Add
                            </Button>
                        </div>
                        <div className="grid grid-cols-3 gap-4 mb-4">
                            <div className="bg-emerald-50 rounded-lg p-4 text-center">
                                <p className="text-2xl font-extrabold text-emerald-600">{stats.taken}</p>
                                <p className="text-[10px] font-bold text-emerald-600 uppercase">Taken</p>
                            </div>
                            <div className="bg-rose-50 rounded-lg p-4 text-center">
                                <p className="text-2xl font-extrabold text-rose-600">{stats.missed}</p>
                                <p className="text-[10px] font-bold text-rose-600 uppercase">Missed</p>
                            </div>
                            <div className="bg-blue-50 rounded-lg p-4 text-center">
                                <p className="text-2xl font-extrabold text-blue-600">{analytics?.medication_compliance?.current_streak || 0}</p>
                                <p className="text-[10px] font-bold text-blue-600 uppercase">Day Streak</p>
                            </div>
                        </div>
                        {adherenceData.length > 0 && (
                            <div className="h-[120px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={adherenceData}>
                                        <Bar dataKey="taken" fill="#22c55e" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="missed" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </div>

                    {/* Med List */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-bold text-slate-900">Active Prescriptions</h3>
                        {medications.length === 0 ? (
                            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                                <Pill className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                                <p className="text-slate-400 font-medium text-sm">No active medications</p>
                                <Button variant="link" className="text-blue-600 text-sm" onClick={() => setShowAdd(true)}>Add Medication</Button>
                            </div>
                        ) : (
                            medications.map((med, i) => (
                                <motion.div 
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    key={med.id} 
                                    className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4 hover:shadow-md transition-all border-l-4"
                                    style={{ borderLeftColor: med.color_tag || '#3B82F6' }}
                                >
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="text-sm font-bold text-slate-900 truncate">{med.name}</h4>
                                            <Badge variant="secondary" className="text-[10px]">{med.frequency}</Badge>
                                        </div>
                                        <p className="text-xs text-slate-500">{med.dosage} • {med.scheduled_time || 'No set time'}</p>
                                        
                                        <div className="flex gap-1 mt-2 flex-wrap">
                                            {(med.logs || []).slice(0, 7).reverse().map((l, j) => (
                                                <div 
                                                    key={j} 
                                                    title={l.log_date}
                                                    className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold border ${
                                                        l.status === 'taken' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-rose-50 border-rose-100 text-rose-600'
                                                    }`}
                                                >
                                                    {l.status === 'taken' ? '✓' : '×'}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button 
                                            onClick={() => onLog(med.id, 'missed')}
                                            variant="ghost" 
                                            size="icon"
                                            className="h-9 w-9 rounded-lg bg-slate-50 text-rose-500 hover:bg-rose-50"
                                        >
                                            <XCircle className="w-4 h-4" />
                                        </Button>
                                        <Button 
                                            onClick={() => onLog(med.id, 'taken')}
                                            className="h-9 bg-emerald-600 hover:bg-emerald-700"
                                        >
                                            <CheckCircle className="w-4 h-4 mr-1" /> Log
                                        </Button>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>

                {/* Side Panel */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-5">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                                <Activity className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">AI Insight</p>
                                <p className="text-sm font-medium text-slate-700 mt-1">
                                    {analytics?.medication_compliance?.consistency_score > 80 
                                        ? "Excellent adherence! Your consistency helps reduce complication risks."
                                        : "Stay consistent with your medication schedule for optimal recovery."}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                            <Info className="w-4 h-4 text-rose-500" />
                            Missed Doses
                        </h3>
                        <div className="space-y-2 max-h-[250px] overflow-y-auto">
                           {medications.flatMap(m => (m.logs || []).filter(l => l.status === 'missed')).length === 0 ? (
                              <p className="text-center text-slate-400 font-medium text-xs py-4">Perfect adherence</p>
                           ) : (
                                medications.flatMap(m => (m.logs || []).filter(l => l.status === 'missed').map(l => ({ ...l, name: m.name })))
                                    .sort((a,b) => new Date(b.log_date) - new Date(a.log_date))
                                    .slice(0, 10)
                                    .map((l, i) => (
                                        <div key={i} className="p-3 bg-rose-50 rounded-lg flex items-center justify-between">
                                            <div>
                                                <p className="text-xs font-semibold text-slate-900">{l.name}</p>
                                                <p className="text-[10px] text-rose-500">Missed {new Date(l.log_date).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    ))
                           )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Modal */}
            <AnimatePresence>
                {showAdd && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white w-full max-w-md rounded-xl shadow-2xl p-6"
                        >
                            <h3 className="text-lg font-bold text-slate-900 mb-1">Add Medication</h3>
                            <p className="text-xs text-slate-500 mb-4">Define medication details</p>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">Name</label>
                                    <Input 
                                        value={newMed.name}
                                        onChange={(e) => setNewMed({...newMed, name: e.target.value})}
                                        placeholder="e.g. Augmentin 625mg"
                                        className="h-10"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Dosage</label>
                                        <Input 
                                            value={newMed.dosage}
                                            onChange={(e) => setNewMed({...newMed, dosage: e.target.value})}
                                            placeholder="1 Tablet"
                                            className="h-10"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Frequency</label>
                                        <Input 
                                            value={newMed.frequency}
                                            onChange={(e) => setNewMed({...newMed, frequency: e.target.value})}
                                            placeholder="Twice Daily"
                                            className="h-10"
                                        />
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex gap-3 mt-6">
                                <Button 
                                    variant="ghost" 
                                    onClick={() => setShowAdd(false)}
                                    className="flex-1"
                                >
                                    Cancel
                                </Button>
                                <Button 
                                    onClick={handleAdd}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                                >
                                    Add Medication
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    )
}

// ─── Habit Tracker View ─────────────────────────────────────────────────────

const HabitTrackerView = ({ analytics, habitAnalytics, onLog, onBack }) => {
    const [isSaving, setIsSaving] = useState(false)
    const [formData, setFormData] = useState({
        tobacco_count: '',
        areca_count: '',
        craving_level: '3',
        mood_score: '5',
        trigger_type: 'Stress'
    })

    const stats = habitAnalytics?.stats || { current_avg: 0, reduction_percent: 0 }
    const streaks = analytics?.tobacco_free || { current_streak: 0, longest_streak: 0, consistency_score: 0 }
    const history = habitAnalytics?.daily_logs || []

    const chartData = useMemo(() => {
        return history.slice(-14).map(d => ({
            date: new Date(d.log_date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
            tobacco: parseInt(d.tobacco) || 0,
            areca: parseInt(d.areca) || 0
        }))
    }, [history])

    const handleLog = async () => {
        setIsSaving(true)
        try {
            await onLog({
                tobacco_count: parseInt(formData.tobacco_count) || 0,
                areca_count: parseInt(formData.areca_count) || 0,
                craving_level: parseInt(formData.craving_level),
                mood_score: parseInt(formData.mood_score),
                trigger_type: formData.trigger_type
            })
            setFormData({ ...formData, tobacco_count: '', areca_count: '' })
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-12">
            {/* Header Area */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-amber-600 font-bold text-[10px] uppercase tracking-widest transition-all mb-3 group">
                        <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                        Back to Dashboard
                    </button>
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
                            <Flame className="w-8 h-8" />
                        </div>
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-none">Habit <span className="text-amber-600">Recovery</span></h2>
                            <p className="text-sm text-slate-500 font-medium mt-2">Personalized protocol for tobacco cessation.</p>
                        </div>
                    </div>
                </div>
                
                <div className="flex gap-4">
                    <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm text-center min-w-[100px]">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Status</p>
                        <p className="text-xl font-black text-emerald-600 leading-none">ACTIVE</p>
                    </div>
                    <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm text-center min-w-[120px]">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Reduction</p>
                        <p className="text-xl font-black text-amber-600 leading-none">{stats.reduction_percent}%</p>
                    </div>
                </div>
            </div>

            {/* Streak & Performance Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Streak Card */}
                <div className="md:col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full -mr-32 -mt-32 blur-3xl opacity-50" />
                    
                    <div className="grid grid-cols-2 gap-8 relative z-10">
                        <div className="space-y-4">
                            <div>
                                <p className="text-amber-400 text-[10px] font-black uppercase tracking-widest mb-1">Current Mastery</p>
                                <h3 className="text-5xl font-black flex items-baseline gap-2">
                                    {streaks.current_streak}
                                    <span className="text-sm font-bold text-slate-400">DAYS CLEAN</span>
                                </h3>
                            </div>
                            <div className="flex items-center gap-6 pt-4 border-t border-white/10">
                                <div>
                                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Personal Best</p>
                                    <p className="text-xl font-black text-white">{streaks.longest_streak} Days</p>
                                </div>
                                <div className="w-px h-8 bg-white/10" />
                                <div>
                                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Consistency</p>
                                    <p className="text-xl font-black text-amber-500">{streaks.consistency_score}%</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col items-center justify-center">
                            <div className="relative w-32 h-32">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/5" />
                                    <motion.circle 
                                        cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" strokeDasharray={377}
                                        initial={{ strokeDashoffset: 377 }}
                                        animate={{ strokeDashoffset: 377 - (377 * (streaks.consistency_score / 100)) }}
                                        transition={{ duration: 1.5, ease: "easeOut" }}
                                        strokeLinecap="round" fill="transparent" className="text-amber-500 drop-shadow-[0_0_12px_rgba(245,158,11,0.6)]"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <Flame className="w-8 h-8 text-amber-500 animate-pulse" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* AI Insight Card */}
                <div className="bg-white border-2 border-amber-100 rounded-3xl p-6 relative overflow-hidden group shadow-xl shadow-amber-500/5">
                    <div className="absolute top-0 right-0 p-4">
                        <Sparkles className="w-6 h-6 text-amber-200 group-hover:scale-110 transition-transform" />
                    </div>
                    <div className="space-y-4">
                        <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 border border-amber-100">
                            <Brain className="w-5 h-5" />
                        </div>
                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Recovery Insight</h4>
                        <p className="text-sm font-bold text-slate-700 leading-relaxed italic">
                            "Abstinence from tobacco during healing increases oxygenation of tissues by 40%. Critical for preventing complications and ensuring proper recovery."
                        </p>
                        <div className="pt-4 flex items-center gap-2">
                             <div className="flex -space-x-1">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-amber-100 flex items-center justify-center">
                                        <CheckCircle className="w-3 h-3 text-amber-600" />
                                    </div>
                                ))}
                             </div>
                             <span className="text-[10px] font-bold text-slate-400">3 Verified Goals Today</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left: Input Form (5 cols) */}
                <div className="lg:col-span-12 xl:col-span-5 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/20">
                        <div className="bg-slate-50 border-b border-slate-200 p-6 flex items-center justify-between">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                <Zap className="w-4 h-4 text-amber-500" /> Log Progress Node
                            </h3>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">{new Date().toLocaleDateString([], { weekday: 'long' })}</span>
                        </div>
                        
                        <div className="p-8 space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] ml-1">Cigarettes Consumption</label>
                                    <div className="relative">
                                        <Input 
                                            type="number"
                                            value={formData.tobacco_count}
                                            onChange={(e) => setFormData({...formData, tobacco_count: e.target.value})}
                                            placeholder="0"
                                            className="h-14 text-xl font-black bg-slate-50 border-slate-200 rounded-2xl pr-12"
                                        />
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                                            <Wind className="w-5 h-5" />
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] ml-1">Areca Nut Usage</label>
                                    <div className="relative">
                                        <Input 
                                            type="number"
                                            value={formData.areca_count}
                                            onChange={(e) => setFormData({...formData, areca_count: e.target.value})}
                                            placeholder="0"
                                            className="h-14 text-xl font-black bg-slate-50 border-slate-200 rounded-2xl pr-12"
                                        />
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                                            <Activity className="w-5 h-5" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 pt-4 border-t border-slate-100">
                                <div>
                                    <div className="flex justify-between items-center mb-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Craving Intensity</label>
                                        <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full uppercase">Scale 1-10</span>
                                    </div>
                                    <input 
                                        type="range" min="1" max="10" 
                                        value={formData.craving_level}
                                        onChange={(e) => setFormData({...formData, craving_level: e.target.value})}
                                        className="w-full accent-amber-500 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer" 
                                    />
                                    <div className="flex justify-between mt-2 px-1">
                                        <span className="text-[9px] font-bold text-slate-400">LOW</span>
                                        <span className="text-xs font-black text-slate-900">{formData.craving_level}</span>
                                        <span className="text-[9px] font-bold text-slate-400">HIGH</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Current Mood</label>
                                        <div className="flex gap-2">
                                            {[1, 3, 5, 7, 10].map(v => (
                                                <button 
                                                    key={v}
                                                    onClick={() => setFormData({...formData, mood_score: v})}
                                                    className={`flex-1 h-10 rounded-xl font-bold text-xs transition-all ${formData.mood_score == v ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                                >
                                                    {v}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Primary Trigger</label>
                                        <select 
                                            value={formData.trigger_type}
                                            onChange={(e) => setFormData({...formData, trigger_type: e.target.value})}
                                            className="w-full h-10 rounded-xl bg-slate-50 border-none text-xs font-bold text-slate-700 px-3 outline-none focus:ring-2 focus:ring-amber-500/20"
                                        >
                                            <option>Stress</option>
                                            <option>Social</option>
                                            <option>Routine</option>
                                            <option>Boredom</option>
                                            <option>Hunger</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <Button 
                                onClick={handleLog}
                                disabled={isSaving}
                                className="w-full h-16 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-2xl shadow-xl shadow-amber-600/20 transition-all active:scale-[0.98] mt-4 overflow-hidden relative group"
                            >
                                {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                    <div className="flex items-center justify-center gap-3">
                                        <CheckCircle className="w-6 h-6" />
                                        <span>SYNCHRONIZE DAILY LOG</span>
                                    </div>
                                )}
                                <div className="absolute top-0 -left-[100%] w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:left-[100%] transition-all duration-700 ease-in-out pointer-events-none" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Right: History & Visualization (7 cols) */}
                <div className="lg:col-span-12 xl:col-span-7 space-y-6">
                    {/* Charts Card */}
                    <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-amber-500" /> Usage Analysis
                            </h3>
                            <div className="flex items-center gap-2">
                                <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                                    <div className="w-2 h-2 rounded-full bg-amber-500" /> Tobacco
                                </span>
                                <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                                    <div className="w-2 h-2 rounded-full bg-slate-200" /> Areca
                                </span>
                            </div>
                        </div>

                        <div className="h-[280px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                    <XAxis 
                                        dataKey="date" 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#94A3B8', fontSize: 10, fontWeight: 700}}
                                        dy={10}
                                    />
                                    <YAxis 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#94A3B8', fontSize: 10, fontWeight: 700}}
                                    />
                                    <Tooltip 
                                        cursor={{fill: '#F8FAFC'}}
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', padding: '12px' }}
                                    />
                                    <Bar 
                                        dataKey="tobacco" 
                                        fill="#F59E0B" 
                                        radius={[4, 4, 0, 0]} 
                                        barSize={20}
                                    />
                                    <Bar 
                                        dataKey="areca" 
                                        fill="#E2E8F0" 
                                        radius={[4, 4, 0, 0]} 
                                        barSize={20}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Recent History List */}
                    <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                <History className="w-4 h-4 text-slate-400" /> Interaction Timeline
                            </h3>
                            <Badge variant="ghost" className="text-[10px] font-bold text-slate-400 uppercase">{history.length} Saved Entries</Badge>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {history.length === 0 ? (
                                <div className="p-12 text-center">
                                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mx-auto mb-4">
                                        <Info className="w-6 h-6" />
                                    </div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No entries recorded in scope</p>
                                </div>
                            ) : (
                                [...history].reverse().slice(0, 5).map((h, i) => (
                                    <div key={i} className="p-4 hover:bg-slate-50/50 transition-colors flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className={`p-2 rounded-xl ${parseInt(h.tobacco) > 0 ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
                                                {parseInt(h.tobacco) > 0 ? <Zap className="w-4 h-4" /> : <Smile className="w-4 h-4" />}
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-slate-900">
                                                    {parseInt(h.tobacco) > 0 ? `Used ${h.tobacco} Cigarettes` : 'Complete Abstinence'}
                                                </p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                    {new Date(h.log_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="text-right">
                                                <p className="text-[9px] font-black text-slate-400 uppercase mb-0.5">Craving</p>
                                                <p className="text-xs font-black text-slate-700">{h.avg_craving || '-'}</p>
                                            </div>
                                            <div className="w-px h-6 bg-slate-100 mx-1" />
                                            <Badge className={`bg-slate-100 text-slate-500 border-none font-black text-[9px]`}>
                                                {h.trigger_type || 'CORE'}
                                            </Badge>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const HealthTrackers = () => {
    const { user } = useAuth()
    const { isCollapsed } = useSidebar()
    const navigate = useNavigate()
    
    const { 
        analytics, mouthHistory, medications, habitAnalytics, isLoading, 
        logMouthOpening, logHabitEntry, logMed, addNewMed, removeMed, refresh
    } = useHealthTrackers()
    
    const [activeView, setActiveView] = useState('dashboard')
    const [searchText, setSearchText] = useState("")

    if (isLoading && !analytics) {
        return (
            <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
                <PatientSidebar />
                <main className={`flex-1 transition-all duration-300 ${isCollapsed ? 'xl:ml-[100px]' : 'xl:ml-[300px]'} flex flex-col min-w-0 relative overflow-y-auto h-screen`}>
                    <div className="flex flex-col items-center justify-center h-full gap-4">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Loading health data...</p>
                    </div>
                </main>
            </div>
        )
    }

    return (
        <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
            <PatientSidebar />
            
            <main className={`flex-1 transition-all duration-300 ${isCollapsed ? 'xl:ml-[100px]' : 'xl:ml-[300px]'} flex flex-col min-w-0 relative h-screen overflow-hidden`}>
                
                {/* HEADER */}
                <header className="z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200 shrink-0">
                    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="h-14 sm:h-16 flex items-center justify-between gap-3">
                            {/* Left: Title */}
                            <div className="flex items-center gap-3 min-w-0">
                                <PatientSidebarTrigger />
                                <div className="min-w-0">
                                    <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-none">Health Trackers</h1>
                                    <p className="text-[10px] text-slate-400 font-medium mt-0.5 hidden sm:flex items-center gap-2">
                                        <span className="text-blue-600 font-semibold flex items-center gap-1">
                                            <Activity className="w-3 h-3" />
                                            Monitoring
                                        </span>
                                        <span className="text-slate-300">·</span>
                                        <span>Patient Portal</span>
                                    </p>
                                </div>
                            </div>
                            
                            {/* Right: Actions */}
                            <div className="flex items-center gap-2 sm:gap-3">
                                <NotificationBell color="blue" />
                                <div className="flex items-center gap-2.5 pl-1 pr-2 sm:pr-3 py-1 rounded-lg border border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50/30 transition-all cursor-pointer" onClick={() => navigate('/patient/profile')}>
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

                {/* MAIN CONTENT */}
                <div className="flex-1 overflow-y-auto">
                <div className="absolute inset-0 bg-[grid_#e2e8f0_24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-100 pointer-events-none" 
                     style={{ backgroundImage: 'radial-gradient(#e2e8f0 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }} />
                <main className="flex-1 max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-20">
                    <AnimatePresence mode="wait">
                        {activeView === 'dashboard' && (
                            <motion.div 
                                key="dashboard"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                            >
                                <DashboardOverview 
                                    analytics={analytics} 
                                    mouthHistory={mouthHistory} 
                                    medications={medications}
                                    navigate={navigate}
                                    onNavigate={(view) => {
                                        if (view === 'mouth') {
                                            navigate('/patient/mouth-opening')
                                        } else {
                                            setActiveView(view)
                                        }
                                    }}
                                />
                            </motion.div>
                        )}

                        {activeView === 'meds' && (
                            <motion.div 
                                key="meds"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <MedTrackerView 
                                    medications={medications}
                                    analytics={analytics}
                                    onLog={logMed}
                                    onAdd={addNewMed}
                                    onDelete={removeMed}
                                    onBack={() => setActiveView('dashboard')}
                                />
                            </motion.div>
                        )}

                        {activeView === 'habit' && (
                            <motion.div 
                                key="habit"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <HabitTrackerView 
                                    analytics={analytics}
                                    habitAnalytics={habitAnalytics}
                                    onLog={logHabitEntry}
                                    onBack={() => setActiveView('dashboard')}
                                />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </main>
                </div>
            </main>
        </div>
    )
}

export default HealthTrackers
