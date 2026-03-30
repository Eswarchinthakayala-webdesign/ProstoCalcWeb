import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  MessageSquare, FileText, History, StickyNote, ChevronLeft, 
  MapPin, ShieldCheck, Calendar, Clock, Sparkles, Activity, Plus,
  CheckCircle2, RefreshCcw, CheckCircle, AlertOctagon, XCircle, TrendingUp, Zap, ChevronRight
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useSidebar } from '@/context/SidebarContext'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { toast } from 'sonner'
import api from '@/services/api'
import PatientSidebar, { PatientSidebarTrigger } from '@/components/PatientSidebar'
import NotificationBell from '@/components/NotificationBell'
import { Badge } from '@/components/ui/badge'

const HubTile = ({ title, subtitle, icon: Icon, color, onClick }) => {
  const palette = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100', glow: 'shadow-blue-500/10' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100', glow: 'shadow-indigo-500/10' },
    teal: { bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-100', glow: 'shadow-teal-500/10' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100', glow: 'shadow-amber-500/10' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-100', glow: 'shadow-purple-500/10' },
  }
  const t = palette[color] || palette.blue

  return (
    <motion.button
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative w-full text-left p-5 sm:p-6 bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-xl border ${t.border} shadow-sm hover:shadow-xl ${t.glow} transition-all duration-300 group overflow-hidden`}
    >
      <div className="absolute -right-8 -top-8 pointer-events-none opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-700">
        <motion.svg width="140" height="140" viewBox="0 0 100 100" className={t.text}>
          <motion.path
            fill="currentColor"
            d="M39.6,-49.4C52.7,-42.6,65.8,-32.8,71.7,-19.7C77.6,-6.5,76.2,10.2,69.5,25C62.8,39.9,50.7,52.9,36.5,58.3C22.2,63.7,5.8,61.4,-8.6,56.7C-23.1,51.9,-35.6,44.7,-46.8,33.9C-58,23.1,-67.9,8.7,-68.8,-6.2C-69.8,-21.2,-61.8,-36.8,-50,-44.6C-38.2,-52.4,-22.6,-52.4,-8.3,-50.2C6.1,-48.1,26.4,-56.3,39.6,-49.4Z"
            transform="translate(50 50) scale(0.8)"
            animate={{ rotate: 360 }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          />
        </motion.svg>
      </div>
      <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 relative z-10 box-border border shadow-inner ${t.bg} ${t.text} ${t.border}`}>
        <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
      </div>
      <h3 className="text-sm sm:text-base lg:text-lg font-black text-slate-800 leading-tight mb-1 relative z-10">{title}</h3>
      <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest relative z-10">{subtitle}</p>
      
      <div className={`absolute bottom-5 right-5 w-7 h-7 bg-white rounded-full border border-slate-100 flex items-center justify-center opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 shadow-sm`}>
          <ChevronRight className={`w-3.5 h-3.5 ${t.text}`} />
      </div>
    </motion.button>
  )
}

const WorkflowStep = ({ label, description, done, last }) => (
  <div className="flex gap-3 sm:gap-4 relative">
    {!last && <div className={`absolute left-[15px] sm:left-[17px] top-9 bottom-0 w-[2px] ${done ? 'bg-blue-200' : 'bg-slate-100'}`} />}
    <div className={`w-[30px] h-[30px] sm:w-[34px] sm:h-[34px] rounded-full flex items-center justify-center shrink-0 transition-colors duration-500 box-border border-2 border-white ${done ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25 ring-2 ring-blue-100' : 'bg-slate-100 text-slate-300'}`}>
      {done ? <CheckCircle2 className="w-4 h-4" /> : <div className="w-2 h-2 rounded-full bg-current" />}
    </div>
    <div className="pb-6 sm:pb-7">
      <h4 className="text-xs sm:text-sm font-black text-slate-800 leading-tight">{label}</h4>
      <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 mt-0.5 leading-relaxed">{description}</p>
    </div>
  </div>
)

const StatItem = ({ label, value, colorClass }) => (
  <div className="flex flex-col gap-1">
    <p className={`text-xl sm:text-2xl font-black tabular-nums tracking-tighter ${colorClass}`}>
      {value}
    </p>
    <p className="text-[9px] sm:text-[10px] font-black text-slate-400 border-t border-slate-100 pt-1.5 uppercase tracking-widest whitespace-nowrap">
      {label}
    </p>
  </div>
)

const PatientConsultationOverview = () => {
    const { requestId } = useParams()
    const { user } = useAuth()
    const navigate = useNavigate()
    const { isCollapsed } = useSidebar()
    const isDesktop = useMediaQuery('(min-width: 1280px)')
    
    const [request, setRequest] = useState(null)
    const [plan, setPlan] = useState(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setIsLoading(true)
                // Fetch basic request data first
                const reqs = await api.get(`/get_consultation_requests?role=PATIENT&id=${user.id}`)
                if (reqs.data?.status === 'success') {
                    const match = reqs.data.data.find(r => r.id.toString() === requestId)
                    setRequest(match)
                }
                
                // Fetch Plan Data
                const planData = await api.get(`/get_treatment_plan?request_id=${requestId}`)
                if (planData.data?.status === 'success') {
                    setPlan(planData.data.data)
                }
            } catch (error) {
                console.error(error)
            } finally {
                setIsLoading(false)
            }
        }
        if (user?.id && requestId) fetchDetails()
    }, [user?.id, requestId])

    if (isLoading) {
        return <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-blue-600 gap-4">
            <Activity className="w-8 h-8 animate-spin" />
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-600">Syncing Clinical Node...</p>
        </div>
    }

    if (!request && !plan) {
        return <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
            <h1 className="text-xl font-bold uppercase tracking-tight text-slate-700">Record Not Found.</h1>
        </div>
    }

    // Resolve derived status identically to mobile
    const vStatus = plan?.visit_status || request?.visit_status
    const isRescheduled = !!(plan?.rescheduled_from || request?.rescheduled_from)
    const activeStatus = plan?.status || request?.status

    const getStatus = () => {
        if (vStatus === 'scheduled') return { label: isRescheduled ? 'Rescheduled' : 'On Schedule', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: isRescheduled ? RefreshCcw : Calendar }
        if (vStatus === 'arrived') return { label: 'Patient Arrived', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: MapPin }
        if (vStatus === 'in_progress') return { label: 'In Chair', color: 'bg-purple-50 text-purple-600 border-purple-100', icon: Activity }
        if (vStatus === 'visited') return { label: 'Visit Completed', color: 'bg-green-50 text-green-600 border-green-100', icon: CheckCircle }
        if (vStatus === 'postponed') return { label: 'Postponed', color: 'bg-orange-50 text-orange-600 border-orange-100', icon: Clock }
        if (vStatus === 'cancelled') return { label: 'Cancelled', color: 'bg-slate-50 text-slate-500 border-slate-200', icon: XCircle }
        if (activeStatus === 'APPROVED') return { label: 'Approved', color: 'bg-green-50 text-green-600 border-green-100', icon: Sparkles }
        if (activeStatus === 'PENDING') return { label: 'Pending', color: 'bg-orange-50 text-orange-600 border-orange-100', icon: Clock }
        if (activeStatus === 'REJECTED') return { label: 'Rejected', color: 'bg-red-50 text-red-600 border-red-100', icon: AlertOctagon }
        return { label: activeStatus || 'Active', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: Sparkles }
    }
    const status = getStatus()

    // Appointment Context
    const schedDate = plan?.scheduled_date || request?.scheduled_date
    const schedTime = plan?.scheduled_time || request?.scheduled_time

    // Total Calculation
    const items = plan?.items || []
    const totalCost = items.reduce((acc, item) => acc + (parseFloat(item.cost) || 0), 0)

    const hasPlan = !!plan?.total_cost && plan.total_cost > 0
    const isVisited = plan?.visit_status === 'visited' || plan?.status === 'COMPLETED'

    return (
        <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
            <PatientSidebar />
            
            <motion.div 
                initial={false}
                animate={{ 
                    marginLeft: isDesktop ? (isCollapsed ? 100 : 300) : 0,
                    transition: { type: 'spring', damping: 25, stiffness: 200 }
                }}
                className="flex-1 flex flex-col min-w-0 relative overflow-hidden h-screen"
            >
                <div className="absolute inset-0 bg-[grid_#e2e8f0_24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-100 pointer-events-none" 
                     style={{ backgroundImage: 'radial-gradient(#e2e8f0 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }} />

                {/* HEADER */}
                <header className="shrink-0 z-40 bg-white/80 backdrop-blur-2xl border-b border-slate-100/80 relative">
                    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 h-[72px] lg:h-20 flex flex-col justify-center">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5 sm:gap-4 lg:gap-5 min-w-0">
                                <PatientSidebarTrigger />
                                <button
                                    onClick={() => navigate('/patient/consultations')}
                                    className="hidden xl:flex w-9 h-9 sm:w-10 sm:h-10 bg-white border border-slate-200 rounded-xl sm:rounded-xl items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-300 transition-all shadow-sm hover:shadow group shrink-0 active:scale-95"
                                >
                                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 group-hover:-translate-x-0.5 transition-transform" />
                                </button>
                                <div className="min-w-0 flex items-center gap-2.5 sm:gap-3">
                                    <div className="hidden sm:flex w-9 h-9 sm:w-11 sm:h-11 bg-gradient-to-tr from-blue-600 to-cyan-500 rounded-xl sm:rounded-xl items-center justify-center text-white shadow-xl shadow-blue-900/10 ring-2 ring-white shrink-0 relative overflow-hidden">
                                        <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent,rgba(255,255,255,0.3),transparent)] animate-[shimmer_2s_infinite]" />
                                        <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-blue-100 relative z-10" />
                                    </div>
                                    <div>
                                        <h1 className="text-sm sm:text-base md:text-lg font-black text-slate-900 tracking-tight flex items-center gap-1.5 leading-none mb-1">
                                            <span className="truncate">Case #{requestId}</span>
                                        </h1>
                                        <span className="text-[9px] sm:text-[10px] font-bold text-blue-600 tracking-widest uppercase flex items-center gap-1 leading-none">
                                            Consultation Hub
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <NotificationBell />
                                <div className="w-px h-6 bg-slate-200 hidden sm:block" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* BODY (scrollable) */}
                <div className="flex-1 overflow-y-auto w-full overscroll-contain scrollbar-thin scrollbar-thumb-blue-600/20 scrollbar-track-transparent">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 relative z-10 pb-12">
                        
                        {/* LEFT: Provider Card + Nav Tiles */}
                        <div className="lg:col-span-8 space-y-6 sm:space-y-8">
                            
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white/90 backdrop-blur-xl rounded-2xl sm:rounded-xl p-5 sm:p-7 lg:p-8 border border-white shadow-md ring-1 ring-slate-100/50 relative overflow-hidden group"
                            >
                                <div className="absolute -top-4 -right-4 opacity-[0.02] group-hover:opacity-[0.04] group-hover:scale-110 transition-all duration-700 pointer-events-none">
                                    <MapPin className="w-40 h-40 sm:w-48 sm:h-48" />
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 relative z-10">
                                    <div className="w-14 h-14 sm:w-16 sm:h-16 lg:w-18 lg:h-18 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white text-xl sm:text-2xl font-black shadow-lg shadow-blue-500/20 shadow-inner border-[3px] border-white overflow-hidden shrink-0">
                                        {(request?.dentist_name || plan?.dentist_name || 'D').charAt(0)}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-3 mb-1.5">
                                            <h2 className="text-lg sm:text-xl lg:text-2xl font-black text-slate-900 leading-none truncate">
                                                Dr. {request?.dentist_name || plan?.dentist_name || 'Your Doctor'}
                                            </h2>
                                            <Badge className={`rounded-xl px-2.5 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-widest border shadow-sm flex items-center gap-1.5 ${status.color}`}>
                                                <status.icon className="w-3 h-3" />
                                                <span className="inline">{status.label}</span>
                                            </Badge>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] sm:text-[11px] font-bold text-slate-400">
                                            <span className="flex items-center gap-1.5">
                                                <Calendar className="w-3.5 h-3.5 text-slate-300" />
                                                {schedDate ? new Date(schedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'TBD'}
                                            </span>
                                            <span className="flex items-center gap-1.5 leading-none">
                                                <Clock className="w-3.5 h-3.5 text-slate-300" />
                                                {schedTime || 'TBD'}
                                            </span>
                                            <span className="flex items-center gap-1.5 text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100/50 leading-none">
                                                <ShieldCheck className="w-3.5 h-3.5" />
                                                Verified Clinic
                                            </span>
                                        </div>
                                    </div>

                                    <div className="hidden sm:block text-right shrink-0">
                                        <p className="text-[9px] sm:text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-0.5">Est. Cost</p>
                                        <p className="text-xl sm:text-2xl font-black text-blue-600 leading-none flex items-center justify-end gap-0.5">
                                            <span className="text-[13px] sm:text-[15px]">₹</span>{totalCost.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="sm:hidden mt-4 pt-4 border-t border-slate-100 flex items-center justify-between relative z-10">
                                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Estimated Cost</span>
                                    <span className="text-lg font-black text-blue-600 flex items-center gap-0.5"><span className="text-xs">₹</span>{totalCost.toLocaleString()}</span>
                                </div>

                                {plan?.original_date && (
                                    <div className="mt-5 pt-5 border-t border-slate-50 relative z-10">
                                        <div className="flex items-start gap-3 bg-orange-50/60 rounded-xl p-3.5 border border-orange-100/60">
                                            <RefreshCcw className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
                                            <div>
                                                <p className="text-[10px] sm:text-[11px] font-bold text-slate-600">
                                                    Rescheduled from <span className="text-slate-800 font-extrabold">{new Date(plan.original_date).toLocaleDateString()}</span>
                                                </p>
                                                {plan.postpone_reason && (
                                                    <p className="text-[10px] font-medium text-orange-600 mt-1">Reason: {plan.postpone_reason}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>

                            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
                                <HubTile title="Secure Chat" subtitle="Clinic Channel" icon={MessageSquare} color="blue" onClick={() => navigate(`/patient/consultation/${requestId}/chat`)} />
                                <HubTile title="Treatment Plan" subtitle="AI Guided Protocol" icon={FileText} color="indigo" onClick={() => navigate(`/patient/consultation/${requestId}/plan`)} />
                                <HubTile title="Timeline" subtitle="Clinical History" icon={History} color="teal" onClick={() => navigate(`/patient/consultation/${requestId}/timeline`)} />
                                <HubTile title="Notes" subtitle="Personal Diary" icon={StickyNote} color="amber" onClick={() => navigate(`/patient/consultation/${requestId}/notes`)} />
                            </div>
                        </div>

                        {/* RIGHT: Sidebar Workflow + Insights */}
                        <div className="lg:col-span-4 space-y-5 sm:space-y-6">
                            
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="bg-white/90 backdrop-blur-xl rounded-2xl sm:rounded-xl border border-white shadow-sm ring-1 ring-slate-100/50 p-5 sm:p-6 lg:p-7"
                            >
                                <h3 className="text-[10px] sm:text-[11px] font-black text-slate-400 uppercase tracking-widest mb-5 sm:mb-6 flex items-center gap-2">
                                    <TrendingUp className="w-4 h-4 text-blue-500" /> Protocol Status
                                </h3>

                                <div>
                                    <WorkflowStep label="Request Received" description="Clinic mapping requested." done={true} last={false} />
                                    <WorkflowStep label="Consultation Approved" description="Assigned to schedule." done={activeStatus === 'APPROVED' || hasPlan} last={false} />
                                    <WorkflowStep label="Treatment Created" description={hasPlan ? "Est. active and mapped." : "Awaiting clinician input."} done={hasPlan} last={false} />
                                    <WorkflowStep label="Protocol Completed" description={isVisited ? "Session finished." : "Awaiting visit completion."} done={isVisited} last={true} />
                                </div>

                            <div className="mt-6 pt-6 border-t border-blue-100 grid grid-cols-1 gap-4">
                                    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-white border border-blue-100 shadow-sm hover:shadow-md transition-all duration-300">
                                        
                                        <p className="text-[10px] sm:text-xs font-semibold text-blue-600 uppercase tracking-widest mb-1">
                                        Sessions
                                        </p>

                                        <div className="flex items-end justify-between">
                                        <p className="text-2xl sm:text-3xl font-extrabold text-blue-800">
                                            {items.length}
                                        </p>

                                        <span className="text-xs text-blue-500 font-medium bg-blue-100 px-2 py-0.5 rounded-full">
                                            Active
                                        </span>
                                        </div>

                                    </div>
                                    </div>
                            </motion.div>


                        </div>

                    </div>
                </div>
            </motion.div>
        </div>
    )
}

export default PatientConsultationOverview
