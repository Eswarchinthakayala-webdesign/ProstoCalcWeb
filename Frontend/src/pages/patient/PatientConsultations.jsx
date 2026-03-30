import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, 
  Calendar, 
  Clock, 
  ChevronRight, 
  Activity, 
  User, 
  MapPin,
  RefreshCcw,
  Stethoscope,
  ChevronLeft,
  Loader2,
  Sparkles,
  CheckCircle,
  AlertCircle,
  ArrowRight
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useSidebar } from '@/context/SidebarContext'
import api from '@/services/api'
import PatientSidebar, { PatientSidebarTrigger } from '@/components/PatientSidebar'
import NotificationBell from '@/components/NotificationBell'
import { Badge } from '@/components/ui/badge'

const StatCard = ({ title, value, subtext, icon: Icon, accent, trend }) => {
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

const PatientConsultations = () => {
    const { user } = useAuth()
    const navigate = useNavigate()
    const { isCollapsed } = useSidebar()
    
    const [requests, setRequests] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchText, setSearchText] = useState("")
    const [selectedFilter, setSelectedFilter] = useState("ALL")

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                setIsLoading(true)
                const res = await api.get(`/get_consultation_requests?role=PATIENT&id=${user.id}`)
                if (res.data?.status === 'success') {
                    setRequests(res.data.data)
                }
            } catch (error) {
                console.error("Failed to fetch requests", error)
            } finally {
                setIsLoading(false)
            }
        }
        if (user?.id) fetchRequests()
    }, [user?.id])

    const filteredRequests = requests.filter(req => {
        const dentistName = (req.dentist_name || "").toLowerCase()
        const clinicName = (req.clinic_name || "").toLowerCase()
        const searchL = searchText.toLowerCase()
        
        const matchesSearch = searchText === "" || dentistName.includes(searchL) || clinicName.includes(searchL)
        const matchesFilter = selectedFilter === "ALL" || req.status === selectedFilter
        
        return matchesSearch && matchesFilter
    })

    const filters = ["ALL", "PENDING", "APPROVED", "REJECTED", "COMPLETED"]

    const stats = {
        total: requests.length,
        approved: requests.filter(r => r.status?.toUpperCase() === 'APPROVED').length,
        pending: requests.filter(r => r.status?.toUpperCase() === 'PENDING').length,
        completed: requests.filter(r => r.status?.toUpperCase() === 'COMPLETED' || r.visit_status?.toUpperCase() === 'COMPLETED').length
    }

    const getStatusTheme = (status, visitStatus, isRescheduled) => {
        const reqStr = status?.toUpperCase() || ''
        const visStr = visitStatus?.toUpperCase() || ''
        
        if (reqStr === 'REJECTED') {
            return { label: 'Rejected', color: 'bg-rose-50 text-rose-600 border-rose-100', dot: 'bg-rose-500' }
        }
        if (reqStr === 'COMPLETED') {
            return { label: 'Completed', color: 'bg-emerald-50 text-emerald-600 border-emerald-100', dot: 'bg-emerald-500' }
        }
        if (reqStr === 'APPROVED') {
            if (isRescheduled) return { label: 'Rescheduled', color: 'bg-indigo-50 text-indigo-600 border-indigo-100', dot: 'bg-indigo-500' }
            if (visStr === 'IN_PROGRESS' || visStr === 'IN CHAIR') return { label: 'In Chair', color: 'bg-purple-50 text-purple-600 border-purple-100', dot: 'bg-purple-500' }
            // If it's approved and has a time, it's Scheduled/Approved. We do not want it saying Completed.
            return { label: 'Approved', color: 'bg-blue-50 text-blue-600 border-blue-100', dot: 'bg-blue-500' }
        }
        if (reqStr === 'PENDING') {
            return { label: 'Pending', color: 'bg-orange-50 text-orange-600 border-orange-100', dot: 'bg-orange-500' }
        }

        // Fallbacks for any strange edge cases:
        if (visStr === 'VISITED' || visStr === 'COMPLETED') return { label: 'Completed', color: 'bg-emerald-50 text-emerald-600 border-emerald-100', dot: 'bg-emerald-500' }
        if (visStr === 'POSTPONED') return { label: 'Postponed', color: 'bg-orange-50 text-orange-600 border-orange-100', dot: 'bg-orange-500' }
        
        return { label: status || 'Pending', color: 'bg-slate-50 text-slate-500 border-slate-200', dot: 'bg-slate-400' }
    }

    return (
        <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
            <PatientSidebar />
            
            <main className={`flex-1 transition-all duration-300 ${isCollapsed ? 'xl:ml-[100px]' : 'xl:ml-[300px]'} flex flex-col min-w-0 relative h-screen overflow-hidden`}>
                
                {/* ═══ HEADER ═══ */}
                <header className="z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200 shrink-0">
                    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="h-14 sm:h-16 flex items-center justify-between gap-3">
                            {/* Left: Title */}
                            <div className="flex items-center gap-3 min-w-0">
                                <PatientSidebarTrigger />
                                <div className="min-w-0">
                                    <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-none">Consultation Hub</h1>
                                    <p className="text-[10px] text-slate-400 font-medium mt-0.5 hidden sm:flex items-center gap-2">
                                        <span className="text-blue-600 font-semibold flex items-center gap-1">
                                            <Activity className="w-3 h-3" />
                                            Clinical Activity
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

                {/* ═══ MAIN CONTENT ═══ */}
                <div className="flex-1 overflow-y-auto">
                <div className="absolute inset-0 bg-[grid_#e2e8f0_24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-100 pointer-events-none" 
                     style={{ backgroundImage: 'radial-gradient(#e2e8f0 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }} />
                <main className="flex-1 max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-20">
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        {/* KPI Stats */}
                        {!isLoading && (
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                                <StatCard 
                                    title="Total Consults" 
                                    value={stats.total} 
                                    subtext="All recorded requests" 
                                    icon={Activity} 
                                    accent="blue" 
                                />
                                <StatCard 
                                    title="Approved" 
                                    value={stats.approved} 
                                    subtext="Ready for scheduling" 
                                    icon={CheckCircle} 
                                    accent="blue" 
                                />
                                <StatCard 
                                    title="Pending Action" 
                                    value={stats.pending} 
                                    subtext="Awaiting response" 
                                    icon={Clock} 
                                    accent="amber" 
                                />
                                <StatCard 
                                    title="Completed" 
                                    value={stats.completed} 
                                    subtext="Finished consultations" 
                                    icon={CheckCircle} 
                                    accent="emerald" 
                                />
                            </div>
                        )}

                        {/* Search and Filters */}
                        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                            <div className="relative w-full lg:w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input 
                                    type="text"
                                    placeholder="Query activity..."
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                    className="w-full pl-9 h-9 bg-white border border-slate-200 rounded-lg text-sm font-medium focus:ring-blue-500 focus:border-blue-400 transition-all placeholder:text-slate-400 shadow-sm outline-none"
                                />
                            </div>
                            <div className="flex gap-2 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0 no-scrollbar">
                                {filters.map(filter => (
                                    <button
                                        key={filter}
                                        onClick={() => setSelectedFilter(filter)}
                                        className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap border ${
                                            selectedFilter === filter 
                                            ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-sm' 
                                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                                        }`}
                                    >
                                        {filter}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Request List */}
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center py-20 text-blue-600 gap-4">
                                <Loader2 className="w-8 h-8 animate-spin" />
                                <p className="text-[11px] font-bold uppercase tracking-widest">Gathering records...</p>
                            </div>
                        ) : filteredRequests.length === 0 ? (
                            <div className="bg-white border border-slate-200 rounded-xl p-16 flex flex-col items-center justify-center text-center">
                                <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center mb-4">
                                    <Search className="w-6 h-6 text-slate-300" />
                                </div>
                                <h3 className="text-base font-bold text-slate-900 mb-1">No Activity Found</h3>
                                <p className="text-[13px] font-medium text-slate-500 max-w-sm">
                                    {searchText ? "No consultations matched your search criteria." : "You have no consultation history yet."}
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                                <AnimatePresence>
                                    {filteredRequests.map((req, index) => {
                                        const isRescheduled = !!req.rescheduled_from
                                        const theme = getStatusTheme(req.status, req.visit_status, isRescheduled)
                                        const isClickable = ['APPROVED', 'COMPLETED'].includes(req.status) || 
                                                           ['scheduled', 'in_progress', 'visited', 'arrived'].includes(req.visit_status?.toLowerCase())
                                        const hasPostponement = req.original_date !== null && req.original_date !== undefined

                                        return (
                                            <motion.div
                                                key={req.id}
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: index * 0.05 }}
                                                onClick={() => {
                                                    if (isClickable) navigate(`/patient/consultation/${req.id}`)
                                                }}
                                                className={`bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col relative overflow-hidden group transition-all duration-200 ${isClickable ? 'cursor-pointer hover:shadow-lg hover:border-slate-300' : 'opacity-90'}`}
                                            >
                                                <div className={`absolute top-0 left-0 right-0 h-[3px] ${theme.dot}`} />
                                                
                                                <div className="flex justify-between items-start mb-4 relative z-10">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-10 h-10 rounded-lg ${theme.color.split(' ')[0]} ${theme.color.split(' ')[1]} flex items-center justify-center border ${theme.color.split(' ')[2]} shrink-0 text-[10px] font-bold uppercase`}>
                                                            {req.dentist_name?.charAt(0) || 'D'}
                                                        </div>
                                                        <div>
                                                            <h3 className="text-sm font-bold text-slate-900 leading-tight">Dr. {req.dentist_name || 'Dentist'}</h3>
                                                            <p className="text-[11px] font-medium text-slate-500 mt-0.5 flex items-center gap-1">
                                                                <MapPin className="w-3 h-3 text-slate-400" /> {req.clinic_name || 'Clinic'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3 mb-5 bg-slate-50/50 p-3 rounded-lg border border-slate-100/60">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-[9px] uppercase font-bold text-slate-400 flex items-center gap-1 tracking-wider">
                                                            <Calendar className="w-3 h-3" /> Date
                                                        </span>
                                                        <span className="text-xs font-semibold text-slate-700">
                                                            {req.scheduled_date ? new Date(req.scheduled_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Unscheduled'}
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-[9px] uppercase font-bold text-slate-400 flex items-center gap-1 tracking-wider">
                                                            <Clock className="w-3 h-3" /> Time & Dur
                                                        </span>
                                                        <span className="text-xs font-semibold text-slate-700">
                                                            {req.scheduled_time || 'TBD'} <span className="text-slate-400 font-medium">({req.duration_minutes ? `${req.duration_minutes}m` : 'Std'})</span>
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex justify-between items-center mb-4 mt-auto">
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1.5 ${theme.color}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />
                                                        {theme.label}
                                                    </span>
                                                    {isClickable && (
                                                        <div className="flex items-center gap-1 text-slate-400 text-[11px] font-medium group-hover:text-blue-600 transition-colors">
                                                            View case <ArrowRight className="w-3 h-3" />
                                                        </div>
                                                    )}
                                                </div>

                                                {hasPostponement && (
                                                    <div className="pt-3 border-t border-slate-100 mt-2">
                                                        <p className="text-[10px] font-semibold text-orange-600 flex items-center gap-1.5 mb-1">
                                                           <RefreshCcw className="w-3 h-3" /> Rescheduled
                                                        </p>
                                                        <p className="text-[11px] font-medium text-slate-500 leading-snug">
                                                           Moved from {new Date(req.original_date).toLocaleDateString()} to {req.scheduled_date ? new Date(req.scheduled_date).toLocaleDateString() : 'TBD'}
                                                        </p>
                                                    </div>
                                                )}
                                            </motion.div>
                                        )
                                    })}
                                </AnimatePresence>
                            </div>
                        )}
                    </motion.div>
                </main>
                </div>
            </main>
        </div>
    )
}

export default PatientConsultations
