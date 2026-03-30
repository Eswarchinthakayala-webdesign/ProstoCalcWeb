import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
    Activity, TrendingUp, History, Calendar, Plus, ChevronRight, 
    ArrowLeft, Search, Loader2, CheckCircle, Lock, ArrowRight
} from 'lucide-react'
import { motion } from 'framer-motion'
import { 
    LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
    Tooltip, ResponsiveContainer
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

// ─── StatCard Component (matching PatientConsultations style) ────────────────────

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
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 hover:shadow-lg hover:border-slate-300 transition-all duration-200 group relative overflow-hidden">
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

// ─── Main Mouth Opening Tracker Page ────────────────────────────────────────────

const MouthOpeningTracker = () => {
    const { user } = useAuth()
    const { isCollapsed } = useSidebar()
    const navigate = useNavigate()
    
    const { mouthHistory, analytics, logMouthOpening, isLoading } = useHealthTrackers()
    
    const [val, setVal] = useState('')
    const [isSaving, setIsSaving] = useState(false)
    const [selectedFilter, setSelectedFilter] = useState('ALL')

    // Get filtered history based on selected filter
    const getFilteredHistory = () => {
        if (selectedFilter === 'ALL') return mouthHistory;
        
        const now = new Date();
        const filtered = mouthHistory.filter(h => {
            const entryDate = new Date(h.entry_date);
            const daysDiff = Math.floor((now - entryDate) / (1000 * 60 * 60 * 24));
            
            switch (selectedFilter) {
                case 'WEEK': return daysDiff <= 7;
                case 'MONTH': return daysDiff <= 30;
                case 'QUARTER': return daysDiff <= 90;
                case 'YEAR': return daysDiff <= 365;
                default: return true;
            }
        });
        return filtered;
    }
    
    const filteredHistory = getFilteredHistory();

    // Check if user has already logged entry today
    const now = new Date();
    const todayDateStr = now.toISOString().split('T')[0];
    const todayEntry = mouthHistory.find(h => {
        const entryDate = new Date(h.entry_date).toISOString().split('T')[0];
        return entryDate === todayDateStr;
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
        await logMouthOpening(val)
        setIsSaving(false)
        setVal('')
    }

    const handleBack = () => {
        navigate('/patient/trackers')
    }

    const chartData = useMemo(() => {
        return mouthHistory.slice(-14).map(h => ({
            date: new Date(h.entry_date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
            value: h.value_mm
        }))
    }, [mouthHistory]);

    const stats = useMemo(() => {
        if (mouthHistory.length === 0) return { avg: 0, peak: 0, growth: 0 };
        const values = mouthHistory.map(h => h.value_mm);
        const avg = (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
        const peak = Math.max(...values);
        const prev = values.length > 1 ? values[values.length - 2] : values[0];
        const latest = values[values.length - 1];
        const growth = latest - prev;
        return { avg, peak, growth };
    }, [mouthHistory]);

    if (isLoading && !mouthHistory) {
        return (
            <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
                <PatientSidebar />
                <main className={`flex-1 transition-all duration-300 ${isCollapsed ? 'xl:ml-[100px]' : 'xl:ml-[300px]'} flex flex-col min-w-0 relative overflow-y-auto h-screen`}>
                    <div className="flex flex-col items-center justify-center h-full gap-4">
                        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Loading mouth opening data...</p>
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
                                    <div className="flex items-center gap-2">
                                         <button 
                                            onClick={handleBack} 
                                            className="hidden xl:flex w-8 h-8 bg-slate-50 border border-slate-200 rounded-lg items-center justify-center text-slate-400 hover:text-teal-600 hover:border-teal-200 transition-all active:scale-95 shrink-0"
                                        >
                                            <ArrowLeft className="w-4 h-4 text-slate-500" />
                                        </button>
                                        <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-none">Mouth Opening Tracker</h1>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Right: Actions */}
                            <div className="flex items-center gap-2 sm:gap-3">
                                <NotificationBell color="indigo" />
                                <div className="flex items-center gap-2.5 pl-1 pr-2 sm:pr-3 py-1 rounded-lg border border-slate-200 bg-white hover:border-indigo-200 hover:bg-indigo-50/30 transition-all cursor-pointer" onClick={() => navigate('/patient/profile')}>
                                    <div className="w-7 h-7 sm:w-8 sm:h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-sm">
                                        {user?.full_name?.charAt(0)}
                                    </div>
                                    <div className="text-left hidden sm:block">
                                        <p className="text-xs font-semibold text-slate-800 leading-none">{user?.full_name?.split(' ')[0]}</p>
                                        <p className="text-[9px] font-medium text-indigo-600 mt-0.5">Patient</p>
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
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        {/* Header Area */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Mouth Opening <span className="text-indigo-600">Tracker</span></h2>
                                <p className="text-sm text-slate-500 font-medium">Monitor your recovery progress and physio stability.</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="hidden sm:flex flex-col items-end">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Status</span>
                                    <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-50 px-3 py-1 font-bold">
                                        {todayEntry ? 'Completed Today' : 'Ready to Log'}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        {/* Quick Insights Row */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                            <StatCard 
                                title="Average" 
                                value={stats.avg} 
                                subtext="mm average" 
                                icon={Activity} 
                                accent="blue" 
                            />
                            <StatCard 
                                title="Peak Record" 
                                value={stats.peak} 
                                subtext="Best reading" 
                                icon={TrendingUp} 
                                accent="indigo" 
                            />
                            <StatCard 
                                title="Growth" 
                                value={`${stats.growth >= 0 ? '+' : ''}${stats.growth}`} 
                                subtext="Change" 
                                icon={ArrowRight} 
                                accent={stats.growth >= 0 ? 'emerald' : 'rose'} 
                            />
                            <StatCard 
                                title="Total Logs" 
                                value={mouthHistory.length} 
                                subtext="All entries" 
                                icon={History} 
                                accent="slate" 
                            />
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
                                    
                                    <div className="relative z-10 p-5 sm:p-6">
                                        {/* Status Badge */}
                                        <div className="flex items-center justify-between mb-5">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${hasLoggedToday 
                                                    ? 'bg-emerald-100 text-emerald-600 border border-emerald-200' 
                                                    : 'bg-indigo-100 text-indigo-600 border border-indigo-200'}`}>
                                                    {hasLoggedToday ? <CheckCircle className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.15em]">Today's Status</p>
                                                    <p className={`text-sm font-semibold ${hasLoggedToday ? 'text-emerald-600' : 'text-slate-700'}`}>
                                                        {hasLoggedToday ? 'Entry Completed' : 'Ready to Log'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Current Value Display */}
                                        <div className={`mb-5 p-3 rounded-lg ${hasLoggedToday 
                                            ? 'bg-emerald-50 border border-emerald-100' 
                                            : 'bg-slate-50 border border-slate-100'}`}>
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-[9px] uppercase font-bold text-slate-400 flex items-center gap-1 tracking-wider">
                                                    {hasLoggedToday ? "Today's Measurement" : 'Previous Reading'}
                                                </span>
                                                {hasLoggedToday && (
                                                    <span className="text-[9px] font-semibold text-emerald-600 flex items-center gap-1">
                                                        <CheckCircle className="w-3 h-3" /> Logged
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-baseline gap-2">
                                                <span className={`text-4xl font-extrabold transition-all ${hasLoggedToday ? 'text-emerald-600' : 'text-slate-300'}`}>
                                                    {hasLoggedToday ? todayEntry.value_mm : '--'}
                                                </span>
                                                <span className={`text-sm font-medium ${hasLoggedToday ? 'text-emerald-400' : 'text-slate-400'}`}>mm</span>
                                            </div>
                                        </div>

                                        {/* Input Section */}
                                        {hasLoggedToday ? (
                                            <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <Lock className="w-3 h-3 text-emerald-500" />
                                                    <span className="text-xs font-semibold text-emerald-700">Entry Locked</span>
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

                                {/* Advice Card */}
                                <div className="bg-indigo-900 rounded-3xl p-6 text-white shadow-xl shadow-indigo-950/20 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 opacity-10">
                                        <Activity className="w-24 h-24" />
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
                            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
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
                        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                            <div className="flex flex-col lg:flex-row gap-4 items-center justify-between mb-6">
                                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                                    <History className="w-4 h-4 text-slate-400" />
                                    Clinical Session Logs
                                </h3>
                                <div className="flex gap-2 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0 no-scrollbar">
                                    {['ALL', 'WEEK', 'MONTH', 'QUARTER', 'YEAR'].map(filter => (
                                        <button
                                            key={filter}
                                            onClick={() => setSelectedFilter(filter)}
                                            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap border ${
                                                selectedFilter === filter 
                                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm' 
                                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                                            }`}
                                        >
                                            {filter}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                                {filteredHistory.length === 0 ? (
                                    <div className="col-span-full py-16 flex flex-col items-center text-center">
                                        <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center mb-4">
                                            <Search className="w-6 h-6 text-slate-300" />
                                        </div>
                                        <h3 className="text-base font-bold text-slate-900 mb-1">No Activity Found</h3>
                                        <p className="text-[13px] font-medium text-slate-500 max-w-sm">
                                            {selectedFilter !== 'ALL' ? "No measurements matched your filter criteria." : "You have no measurement history yet."}
                                        </p>
                                    </div>
                                ) : (
                                    [...filteredHistory].reverse().map((h, i) => {
                                        const entryDate = new Date(h.entry_date);
                                        const isToday = entryDate.toISOString().split('T')[0] === todayDateStr;
                                        
                                        return (
                                        <motion.div 
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: i * 0.05 }}
                                            key={i} 
                                            className={`bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col relative overflow-hidden group transition-all duration-200 hover:shadow-lg hover:border-slate-300`}
                                        >
                                            <div className={`absolute top-0 left-0 right-0 h-[3px] ${isToday ? 'bg-emerald-500' : 'bg-indigo-500'}`} />
                                            
                                            <div className="flex justify-between items-start mb-4 relative z-10">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${isToday ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>
                                                        {isToday ? <CheckCircle className="w-5 h-5" /> : <Calendar className="w-5 h-5" />}
                                                    </div>
                                                    <div>
                                                        <h3 className="text-sm font-bold text-slate-900 leading-tight">{isToday ? "Today's Entry" : 'Measurement Entry'}</h3>
                                                        <p className="text-[11px] font-medium text-slate-500 mt-0.5 flex items-center gap-1">
                                                            {entryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3 mb-4 bg-slate-50/50 p-3 rounded-lg border border-slate-100/60">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-[9px] uppercase font-bold text-slate-400 flex items-center gap-1 tracking-wider">
                                                        <Activity className="w-3 h-3" /> Value
                                                    </span>
                                                    <span className="text-xs font-semibold text-slate-700">
                                                        {h.value_mm} mm
                                                    </span>
                                                </div>
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-[9px] uppercase font-bold text-slate-400 flex items-center gap-1 tracking-wider">
                                                        <TrendingUp className="w-3 h-3" /> Status
                                                    </span>
                                                    <span className={`text-xs font-semibold ${h.value_mm > 35 ? 'text-emerald-600' : 'text-amber-600'}`}>
                                                        {h.value_mm > 35 ? 'Optimal' : 'Monitoring'}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex justify-between items-center mt-auto">
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1.5 ${isToday ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : h.value_mm > 35 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${isToday ? 'bg-emerald-500' : h.value_mm > 35 ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                                    {isToday ? 'Today' : h.value_mm > 35 ? 'Optimal' : 'Monitoring'}
                                                </span>
                                            </div>
                                        </motion.div>
                                    )})
                                )}
                            </div>
                        </div>
                    </motion.div>
                </main>
                </div>
            </main>
        </div>
    )
}

export default MouthOpeningTracker
