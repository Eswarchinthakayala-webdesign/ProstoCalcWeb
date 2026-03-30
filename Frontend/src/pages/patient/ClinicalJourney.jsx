import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, MessageSquare, FileText, ChevronRight, MapPin, Calendar, Clock, Sparkles, Brain, IndianRupee, CheckCircle2, Activity, PlayCircle, ClipboardList, Star, Zap, ShieldCheck } from 'lucide-react'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import BackgroundOrbs from '@/components/BackgroundOrbs'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import api from '@/services/api'
import { toast } from 'sonner'
import PatientSidebar, { PatientSidebarTrigger } from '@/components/PatientSidebar'
import { useSidebar } from '@/context/SidebarContext'
import { Badge } from '@/components/ui/badge'
import { useTheme } from '@/context/ThemeContext'

const StatCard = ({ title, value, subtext, icon: Icon, accent }) => {
  const accents = {
    blue:   { bg: 'bg-blue-50 dark:bg-blue-900/20',   text: 'text-blue-600 dark:text-blue-400',    border: 'border-blue-100 dark:border-blue-900/30',    bar: 'bg-blue-500' },
    emerald:{ bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-100 dark:border-emerald-900/30', bar: 'bg-emerald-500' },
    amber:  { bg: 'bg-amber-50 dark:bg-amber-900/20',  text: 'text-amber-600 dark:text-amber-400',  border: 'border-amber-100 dark:border-amber-900/30',  bar: 'bg-amber-500' },
    indigo: { bg: 'bg-indigo-50 dark:bg-indigo-900/20', text: 'text-indigo-600 dark:text-indigo-400', border: 'border-indigo-100 dark:border-indigo-900/30', bar: 'bg-indigo-500' },
  }
  const t = accents[accent] || accents.blue

  return (
    <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl p-5 hover:shadow-lg transition-all duration-200 group relative overflow-hidden">
      <div className={`absolute top-0 left-0 right-0 h-[3px] ${t.bar}`} />
      <div className="flex items-start justify-between mb-4">
        <div className={`w-9 h-9 rounded-lg ${t.bg} ${t.text} flex items-center justify-center ${t.border} border`}>
          <Icon className="w-4.5 h-4.5" />
        </div>
      </div>
      <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none mb-1">{value}</h3>
      <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-3">{title}</p>
      <div className="pt-2 border-t border-slate-50 dark:border-zinc-900">
        <p className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${t.bar} opacity-40`} />
          {subtext}
        </p>
      </div>
    </div>
  )
}

/* ─── Clinical Timeline Stages (from PatientClinicalTimeline) ─── */
const TIMELINE_STAGES = [
  { id: 'CONSULTATION_APPROVED', label: 'Consultation Approved', icon: CheckCircle2, desc: 'Initial request validated and confirmed.' },
  { id: 'DIAGNOSIS_COMPLETED', label: 'Diagnosis Completed', icon: FileText, desc: 'Clinical assessment finalized.' },
  { id: 'TREATMENT_PLANNED', label: 'Treatment Planned', icon: ClipboardList, desc: 'Procedures mapped and approved.' },
  { id: 'TREATMENT_STARTED', label: 'Treatment Started', icon: PlayCircle, desc: 'First clinical session initiated.' },
  { id: 'IN_PROGRESS', label: 'In Progress', icon: Activity, desc: 'Active procedure execution.' },
  { id: 'FOLLOW_UP', label: 'Follow Up', icon: Clock, desc: 'Post-op observation period.' },
  { id: 'COMPLETED', label: 'Completed', icon: Star, desc: 'Case successfully closed.' },
]

const STATUS_LABELS = {
    'CONSULTATION_APPROVED': 'Consultation Approved',
    'DIAGNOSIS_COMPLETED': 'Diagnosis Completed',
    'TREATMENT_PLANNED': 'Treatment Planned',
    'TREATMENT_STARTED': 'Treatment Started',
    'IN_PROGRESS': 'In Progress',
    'FOLLOW_UP': 'Follow Up',
    'COMPLETED': 'Case Completed'
}

const ClinicalJourney = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [journey, setJourney] = useState(null)
  const [timeline, setTimeline] = useState([])
  const [treatmentPlan, setTreatmentPlan] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const { isCollapsed } = useSidebar()
  const { theme } = useTheme()

  useEffect(() => {
    let intervalId;

    const fetchJourneyData = async (isFirstLoad = false) => {
      if (isFirstLoad) setIsLoading(true);
      try {
        const res = await api.get(`/get_consultation_requests?role=PATIENT&id=${user.id}`);
        if (res.data?.data?.length > 0) {
          const latestJourney = res.data.data[0];
          setJourney(latestJourney);

          // Fetch Timeline
          const timelineRes = await api.get(`/get_timeline?request_id=${latestJourney.id}`);
          if (timelineRes.data?.status === 'success') {
            setTimeline(timelineRes.data.data);
          }

          // Fetch Treatment Plan
          const planRes = await api.get(`/get_treatment_plan?request_id=${latestJourney.id}`);
          if (planRes.data?.status === 'success') {
            setTreatmentPlan(planRes.data.data);
          }
        }
      } catch (error) {
        console.error("Clinical Journey Sync Error:", error);
      } finally {
        if (isFirstLoad) setIsLoading(false);
      }
    };

    if (user?.id) {
      fetchJourneyData(true);
      // Real-time polling every 8 seconds
      intervalId = setInterval(() => fetchJourneyData(false), 8000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [user?.id]);

  if (isLoading) return <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center font-black text-blue-600 tracking-widest animate-pulse uppercase">Initiating Clinical Node...</div>

  if (!journey) return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-black font-sans selection:bg-blue-100 relative">
        <BackgroundOrbs />
        <PatientSidebar />
        
        <main className={`flex-1 transition-all duration-300 ${isCollapsed ? 'xl:ml-[100px]' : 'xl:ml-[300px]'} min-h-screen flex items-center justify-center p-6 relative z-10 w-full`}>
            <div className="bg-white dark:bg-zinc-950 rounded-[3rem] p-12 text-center max-w-lg border border-slate-100 dark:border-zinc-900 shadow-xl relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <PatientSidebarTrigger />
                  <div className="hidden lg:block w-10"></div>
                </div>
                <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
                    <Brain className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-4 uppercase">No Active Clinical Journey</h1>
            <p className="text-slate-500 font-medium leading-relaxed mb-8">
                Your medical protocol has not been initiated. Please use the **Clinic Radar** to connect with a verified surgeon and start your recovery path.
            </p>
            <Button className="rounded-2xl h-14 px-10 bg-blue-600 hover:bg-blue-700 font-bold shadow-lg shadow-blue-600/20">
                Search Nearby Clinics
            </Button>
        </div>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-black font-sans selection:bg-blue-100 relative overflow-hidden">
      <BackgroundOrbs />
      <PatientSidebar />
      
      <main className={`flex-1 transition-all duration-300 ${isCollapsed ? 'xl:ml-[100px]' : 'xl:ml-[300px]'} flex flex-col relative z-10 h-screen overflow-hidden`}>
        
        {/* ═══ HEADER ═══ */}
        <header className="z-40 bg-white/95 dark:bg-black/95 backdrop-blur-sm border-b border-slate-200 dark:border-zinc-800 shrink-0">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-14 sm:h-16 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <PatientSidebarTrigger />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-none">Clinical Journey</h1>
                    <div className="flex items-center gap-1.5 px-1.5 sm:px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/30 rounded-full animate-pulse shrink-0">
                      <div className="w-1 h-1 rounded-full bg-emerald-500" />
                      <span className="text-[7px] sm:text-[8px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Live Sync</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-medium hidden sm:flex items-center gap-2">
                    <span className="text-blue-600 font-semibold flex items-center gap-1">
                      <Activity className="w-3 h-3" />
                      Active Protocol
                    </span>
                    <span className="text-slate-300">·</span>
                    <span>Real-time Monitoring</span>
                  </p>
                </div>
              </div>

              <div className="flex gap-1.5 sm:gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/patient/ai-chat')}
                  className="rounded-lg h-8 sm:h-9 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 text-[10px] sm:text-xs font-bold px-2 sm:px-4 hover:bg-slate-50 dark:hover:bg-zinc-900"
                >
                  <MessageSquare className="w-3.5 h-3.5 sm:mr-2" /><span className="hidden sm:inline">Message Clinic</span>
                </Button>
                {treatmentPlan && (
                    <Button 
                        onClick={() => navigate(`/patient/consultation/${journey.id}/plan`)}
                        className="rounded-lg h-8 sm:h-9 bg-blue-600 hover:bg-blue-700 text-[10px] sm:text-xs font-bold px-2 sm:px-4 shadow-sm"
                    >
                        <FileText className="w-3.5 h-3.5 sm:mr-2" /><span className="hidden sm:inline">Treatment Plan</span>
                    </Button>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
         <div className="absolute inset-0 opacity-100 pointer-events-none" 
              style={{ backgroundImage: `radial-gradient(${theme === 'dark' ? '#18181b' : '#e2e8f0'} 1.5px, transparent 1.5px)`, backgroundSize: '24px 24px' }} />
         <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 pb-20">
          {/* Stats Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard 
              title="Current Phase"
              value={
                journey.status === 'COMPLETED' ? 'Case Completed' :
                treatmentPlan ? 'Treatment Planned' :
                journey.status === 'APPROVED' ? 'Phase: Approved' : 
                'Phase: Requested'
              }
              subtext="Real-time clinical status"
              icon={Activity}
              accent={journey.status === 'COMPLETED' ? 'emerald' : 'blue'}
            />
            <StatCard 
              title="Active Steps"
              value={timeline.length + 1}
              subtext="Completed milestones"
              icon={CheckCircle2}
              accent="emerald"
            />
            <StatCard 
              title="Plan Value"
              value={treatmentPlan ? `₹${treatmentPlan.total_cost?.toLocaleString()}` : "TBD"}
              subtext="Estimated total value"
              icon={IndianRupee}
              accent="indigo"
            />
            <StatCard 
              title="Treatment Class"
              value={treatmentPlan?.items?.[0]?.category || "General"}
              subtext="Primary procedure category"
              icon={Sparkles}
              accent="amber"
            />
          </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
                {/* ═══ SIMPLIFIED CLINICAL TIMELINE ═══ */}
                <div className="bg-white dark:bg-zinc-950 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm p-6 sm:p-8 sm:pb-12 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-[3px] bg-blue-500" />
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Your Clinical Journey</h2>
                            <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest mt-0.5">Real-time Procedural Milestones</p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => navigate(`/patient/consultation/${journey.id}/timeline`)}
                          className="rounded-lg text-[10px] font-bold uppercase tracking-widest h-8 px-3 border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-zinc-700 transition-all hover:bg-white dark:hover:bg-zinc-900"
                        >
                          Details <ChevronRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                    </div>

                    {/* Simplified Vertical Timeline */}
                    {(() => {
                      const currentStatusId = timeline.length > 0 ? timeline[timeline.length - 1].status : (journey.status === 'APPROVED' ? 'CONSULTATION_APPROVED' : null);
                      const currentIdx = TIMELINE_STAGES.findIndex(s => s.id === currentStatusId);
                      const progressPct = currentIdx < 0 ? 0 : Math.min((currentIdx / (TIMELINE_STAGES.length - 1)) * 100, 100);

                      return (
                        <div className="relative font-sans">
                          {/* Vertical Connector Line */}
                          <div className="absolute left-[18px] top-[14px] bottom-[14px] w-[2px] rounded-full bg-slate-100 dark:bg-zinc-900 -translate-x-[0px] z-0 overflow-hidden">
                            <motion.div 
                              className="w-full bg-blue-600 rounded-full"
                              initial={{ height: '0%' }}
                              animate={{ height: `${progressPct}%` }}
                              transition={{ duration: 1.5, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
                            />
                          </div>

                          <div className="relative z-10 space-y-6">
                            {TIMELINE_STAGES.map((stage, i) => {
                              const entry = [...timeline].reverse().find(t => t.status === stage.id);
                              const done = i < currentIdx;
                              const active = i === currentIdx;
                              const pending = i > currentIdx;
                              const Icon = stage.icon;

                              return (
                                <motion.div 
                                  key={stage.id}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.1 * i, duration: 0.4 }}
                                  className="flex items-start gap-0 cursor-default group/line"
                                >
                                  {/* Left: Dot Column */}
                                  <div className="w-9 flex flex-col items-center shrink-0">
                                    <div 
                                      className={`
                                        w-9 h-9 rounded-xl flex items-center justify-center border-2 transition-all duration-500 relative z-10
                                        ${done ? 'bg-blue-600 border-blue-200 dark:border-blue-900 text-white shadow-md' : ''}
                                        ${active ? 'bg-slate-900 dark:bg-zinc-900 border-blue-500 text-white shadow-xl ring-4 ring-blue-500/10' : ''}
                                        ${pending ? 'bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-300 dark:text-zinc-700' : ''}
                                      `}
                                    >
                                      {done ? <CheckCircle2 className="w-4 h-4" /> : <Icon className={`w-4 h-4 ${active ? 'animate-pulse' : ''}`} />}
                                      {active && (
                                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white" />
                                      )}
                                    </div>
                                  </div>

                                  {/* Right: Content */}
                                  <div className={`
                                    flex-1 ml-5 transition-all duration-300
                                    ${pending ? 'opacity-40' : ''}
                                  `}>
                                    <div className="flex items-center gap-2 mb-0.5">
                                      <h4 className={`text-sm font-bold tracking-tight ${
                                        pending ? 'text-slate-400 dark:text-zinc-500' : 'text-slate-900 dark:text-white'
                                      } group-hover/line:text-blue-600 dark:group-hover/line:text-blue-400 transition-colors`}>{stage.label}</h4>
                                      {active && (
                                        <span className="px-1.5 py-0.5 bg-blue-600 text-white text-[7px] font-black rounded uppercase tracking-widest flex items-center gap-1 shadow-none">
                                          <Zap className="w-2.5 h-2.5" /> Active
                                        </span>
                                      )}
                                    </div>
                                    <p className={`text-[11px] font-medium leading-relaxed ${pending ? 'text-slate-300 dark:text-zinc-600' : 'text-slate-500 dark:text-zinc-400'} max-w-lg truncate sm:whitespace-normal`}>
                                      {stage.desc}
                                    </p>
                                    
                                    {entry && (done || active) && (
                                      <motion.div 
                                        className="mt-3 space-y-2.5"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                      >
                                        <div className="flex items-center gap-2">
                                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded border border-slate-100">
                                            <Calendar className="w-3 h-3 text-blue-500" />
                                            {new Date(entry.updated_at || entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                          </span>
                                          {entry.notes && (
                                            <span className="text-[9px] font-bold text-blue-500 uppercase tracking-widest bg-blue-50 px-2 py-1 rounded border border-blue-100">
                                              Medical Note Attached
                                            </span>
                                          )}
                                        </div>
                                        {active && entry.notes && (
                                          <div className="bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-xl p-4 shadow-sm border-l-4 border-l-blue-500 relative overflow-hidden">
                                            <div className="flex items-center gap-2 mb-2">
                                              <Brain className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                              <p className="text-[9px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-[0.2em]">Active Phase Insight</p>
                                            </div>
                                            <div className="text-[12px] font-medium text-slate-600 dark:text-zinc-300 leading-relaxed italic prose prose-slate dark:prose-invert prose-xs max-w-none">
                                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                {entry.notes}
                                              </ReactMarkdown>
                                            </div>
                                          </div>
                                        )}
                                      </motion.div>
                                    )}
                                  </div>
                                </motion.div>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })()}
                </div>

                {treatmentPlan && (
                    <div className="bg-white dark:bg-zinc-950 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm p-6 sm:p-8 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-[3px] bg-blue-600 dark:bg-blue-500" />
                        <div className="flex items-center justify-between mb-8">
                           <div>
                               <h3 className="text-lg font-bold text-slate-900 dark:text-white">Active Treatment Plan</h3>
                               <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest mt-0.5">Synchronized Items</p>
                           </div>
                           <div className="flex flex-col items-end">
                              <span className="text-xl font-bold text-slate-900 dark:text-white leading-none">₹ {treatmentPlan.total_cost?.toLocaleString()}</span>
                              <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-500 uppercase mt-1">Total clinical value</span>
                           </div>
                        </div>
                        <div className="space-y-4">
                            {treatmentPlan.items?.map((item, idx) => (
                                <div key={idx} 
                                    className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-zinc-900/40 rounded-xl border border-slate-100 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 transition-all group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div 
                                            className="w-10 h-10 rounded-lg flex items-center justify-center shadow-sm border"
                                            style={{ backgroundColor: `${item.color_tag || '#6366f1'}10`, color: item.color_tag || '#6366f1', borderColor: `${item.color_tag || '#6366f1'}20` }}
                                        >
                                            <Sparkles className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-800 dark:text-zinc-200">{item.name}</p>
                                            <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">{item.category || 'General'}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        {treatmentPlan.share_cost_details ? (
                                            <p className="text-sm font-bold text-slate-900 dark:text-white">₹ {item.cost?.toLocaleString()}</p>
                                        ) : (
                                            <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded border border-emerald-100 dark:border-emerald-900/30 uppercase tracking-widest">Covered</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                        {treatmentPlan.ai_explanation && (
                            <div className="mt-8 p-6 bg-blue-50/50 dark:bg-blue-950/20 rounded-2xl border border-blue-100 dark:border-blue-900/30 flex gap-4">
                                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue-200 dark:shadow-blue-900/40">
                                  <Brain className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.15em] mb-2">Clinical Neural Summary</p>
                                    <div className="text-[13px] font-medium text-slate-600 dark:text-zinc-300 leading-relaxed italic prose prose-blue dark:prose-invert prose-xs max-w-none">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {treatmentPlan.ai_explanation}
                                        </ReactMarkdown>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="lg:col-span-4 space-y-8">
                <div className="bg-white dark:bg-zinc-950 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden relative">
                    <div className="absolute top-0 left-0 w-full h-[3px] bg-blue-600" />
                    <div className="p-6 border-b border-slate-100 dark:border-zinc-900">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-4">Lead Physician</p>
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg dark:shadow-blue-900/20 shadow-blue-100 uppercase">
                                {journey.dentist_name?.charAt(0)}
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-none mb-1">Dr. {journey.dentist_name}</h3>
                                <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">Senior Dental Surgeon</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 space-y-5">
                        <div className="flex items-start gap-4">
                            <div className="w-9 h-9 bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-lg flex items-center justify-center text-slate-400 shrink-0">
                                <MapPin className="w-4.5 h-4.5 text-blue-500" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest leading-none mb-1.5">Clinic Site</p>
                                <p className="text-sm font-bold text-slate-800 dark:text-zinc-200 leading-snug">{journey.clinic_name}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                            <div className="w-9 h-9 bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-lg flex items-center justify-center text-slate-400 shrink-0">
                                <Activity className="w-4.5 h-4.5 text-blue-500" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest leading-none mb-1.5">Request State</p>
                                <p className="text-sm font-bold text-slate-800 dark:text-zinc-200 uppercase tracking-tight">{journey.status}</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-5 bg-slate-50 dark:bg-zinc-900 border-t border-slate-100 dark:border-zinc-800">
                        <Button 
                          variant="ghost" 
                          onClick={() => navigate(`/patient/consultation/${journey.id}`)}
                          className="w-full text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest hover:bg-white dark:hover:bg-black hover:text-blue-700"
                        >
                            Visit Physician Case Hub
                        </Button>
                    </div>
                </div>

                <div className="bg-slate-900 dark:bg-zinc-950 rounded-2xl p-6 text-white dark:text-zinc-100 relative overflow-hidden shadow-xl border border-transparent dark:border-blue-900/30">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 blur-3xl rounded-full -mr-16 -mt-16" />
                    <div className="flex items-center gap-3 mb-6 relative z-10">
                        <Sparkles className="w-5 h-5 text-blue-400" />
                        <h3 className="text-[10px] font-bold uppercase tracking-widest">Protocol Insight</h3>
                    </div>
                    <p className="text-[13px] text-slate-300 dark:text-zinc-400 font-medium leading-relaxed mb-6 relative z-10 opacity-90">
                        {journey.status === 'PENDING' 
                            ? "Consultation request is awaiting review. Your case is currently in the initial triage queue."
                            : treatmentPlan 
                                ? `Treatment plan synchronized. Current progression focused on ${treatmentPlan.items?.[0]?.name || 'initial phase'}.`
                                : "Clinical data sync show active engagement. Next priority: Complete Diagnostic Scan Node."}
                    </p>
                    <div className="relative z-10">
                      <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest mb-2">
                        <span className="text-slate-500 dark:text-zinc-500">Node Progress</span>
                        <span className="text-blue-400">{journey.status === 'APPROVED' ? (treatmentPlan ? '100%' : '50%') : '10%'}%</span>
                      </div>
                      <div className="w-full bg-slate-800 dark:bg-zinc-900 rounded-full h-1.5 overflow-hidden">
                          <motion.div 
                            className="bg-blue-500 h-full" 
                            initial={{ width: 0 }}
                            animate={{ width: journey.status === 'APPROVED' ? (treatmentPlan ? '100%' : '50%') : '10%' }}
                            transition={{ duration: 1, ease: "easeOut" }}
                          />
                      </div>
                    </div>
                </div>
            </div>
        </div>
       </div>
      </div>
     </main>
    </div>
  )
}

export default ClinicalJourney
