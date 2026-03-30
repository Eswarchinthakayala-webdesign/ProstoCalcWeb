import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ChevronLeft,
  Clock,
  ShieldAlert,
  FileText,
  Loader2,
  Lock,
  Calendar,
  Zap,
  ShieldCheck,
  Stethoscope,
  Info,
  Volume2,
  VolumeX
} from 'lucide-react'
import { toast } from 'sonner'
import { getTreatmentPlan } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import PatientSidebar, { PatientSidebarTrigger } from '@/components/PatientSidebar'
import { useSidebar } from '@/context/SidebarContext'
import { useMediaQuery } from '@/hooks/useMediaQuery'

/* ─── Premium Analytics-style Stat Card ─────────────────────────────── */
const AnalyticStatCard = ({ title, value, subtext, icon: Icon, accent }) => {
  const accents = {
    blue:   { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100', bar: 'bg-blue-500' },
    amber:  { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100', bar: 'bg-amber-500' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100', bar: 'bg-indigo-500' },
  }
  const t = accents[accent] || accents.blue

  return (
    <div className="bg-white dark:bg-zinc-950/40 border border-slate-200 dark:border-zinc-800 rounded-xl p-5 sm:p-6 hover:shadow-lg transition-all duration-200 group relative overflow-hidden">
      <div className={`absolute top-0 left-0 right-0 h-[3px] ${t.bar}`} />
      
      <div className="flex items-start justify-between mb-3 sm:mb-4">
        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg ${t.bg} ${t.text} flex items-center justify-center ${t.border} border`}>
          <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      </div>

      <h3 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none mb-1 truncate">{value}</h3>
      <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest sm:tracking-[0.15em] mb-3 sm:mb-4 truncate">{title}</p>
      
      <div className="pt-2 sm:pt-3 border-t border-slate-100 dark:border-zinc-800/50 text-[10px] sm:text-[11px] text-slate-500 dark:text-zinc-500 font-medium truncate">
        {subtext}
      </div>
    </div>
  )
}

const PatientMedicalNotes = () => {
  const { requestId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { isCollapsed } = useSidebar()
  const isDesktop = useMediaQuery('(min-width: 1280px)')

  const [notes, setNotes] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [charCount, setCharCount] = useState(0)
  const [planData, setPlanData] = useState(null)
  const [isReading, setIsReading] = useState(false)

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel()
    }
  }, [])

  const toggleSpeech = () => {
    if (isReading) {
      window.speechSynthesis.cancel()
      setIsReading(false)
      return
    }

    if (!notes) {
      toast.error('Nothing to read')
      return
    }

    const utterance = new SpeechSynthesisUtterance(notes)
    
    // Attempt to set a professional sounding voice if available
    const voices = window.speechSynthesis.getVoices()
    const maleVoice = voices.find(v => v.name.includes('Male') || v.name.includes('Google US English'))
    if (maleVoice) utterance.voice = maleVoice

    utterance.rate = 0.95 // Slightly slower for clinical clarity
    utterance.pitch = 1
    
    utterance.onstart = () => setIsReading(true)
    utterance.onend = () => setIsReading(false)
    utterance.onerror = () => {
      setIsReading(false)
      toast.error('Narration failed')
    }

    window.speechSynthesis.speak(utterance)
  }

  useEffect(() => {
    const fetch = async () => {
      try {
        setIsLoading(true)
        const res = await getTreatmentPlan({ request_id: requestId })
        if (res.status === 'success' && res.data) {
          setPlanData(res.data)
          const n = res.data.clinical_notes || ''
          setNotes(n)
          setCharCount(n.length)
        }
      } catch {
        toast.error('Failed to load clinician notes')
      } finally {
        setIsLoading(false)
      }
    }
    if (requestId) fetch()
  }, [requestId])

  if (isLoading) {
    return (
      <div className="h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest animate-pulse">Fetching Doctor's Shared Observations...</p>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-black font-sans overflow-hidden transition-colors duration-500">
      <PatientSidebar />
      
      <motion.div 
        initial={false}
        animate={{ 
          marginLeft: isDesktop ? (isCollapsed ? 100 : 300) : 0,
          transition: { type: 'spring', damping: 25, stiffness: 200 }
        }}
        className="flex-1 flex flex-col min-w-0 relative h-screen overflow-hidden"
      >
        {/* ═══ HEADER ═══ */}
        <header className="z-40 bg-white/95 dark:bg-black/95 backdrop-blur-xl border-b border-slate-200 dark:border-zinc-800 shrink-0 transition-colors duration-300">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-14 sm:h-16 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <PatientSidebarTrigger />
                <button onClick={() => navigate(-1)} className="w-9 h-9 bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg flex items-center justify-center text-slate-400 dark:text-zinc-500 hover:text-blue-600 dark:hover:text-white hover:bg-blue-50 dark:hover:bg-zinc-800 transition-all active:scale-95">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="min-w-0 flex-1">
                  <h1 className="text-base sm:text-lg lg:text-xl font-bold text-slate-900 dark:text-white tracking-tight leading-none truncate">Shared Clinical Journal</h1>
                  <p className="text-[11px] text-slate-400 dark:text-zinc-500 font-medium mt-1 hidden lg:flex items-center gap-2">
                    <span className="text-emerald-600 dark:text-zinc-400 font-semibold flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Shared by Dr. {planData?.dentist_name?.split(' ')[0] || 'Clinician'}
                    </span>
                    <span className="text-slate-300 dark:text-zinc-800">·</span>
                    <span className="truncate">Case ID: #{requestId?.slice(-6).toUpperCase()}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <div className="px-2 py-1 sm:px-3 sm:py-1.5 bg-blue-50 dark:bg-zinc-900 border border-blue-100 dark:border-zinc-800 rounded-lg flex items-center gap-1.5 sm:gap-2">
                   <Lock className="w-3.5 h-3.5 text-blue-600 dark:text-zinc-400 shrink-0" />
                   <span className="hidden sm:inline text-[10px] font-bold text-blue-700 dark:text-zinc-300 uppercase tracking-widest whitespace-nowrap">Read Only</span>
                </div>
                <Link to="/patient/profile" className="flex items-center gap-2.5 pl-1 pr-1 sm:pr-3 py-1 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/40 hover:border-blue-200 dark:hover:border-zinc-700 hover:bg-blue-50/30 dark:hover:bg-zinc-900/50 transition-all">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-blue-600 dark:bg-zinc-100 rounded-lg flex items-center justify-center text-white dark:text-black text-[10px] sm:text-xs font-bold shadow-sm shrink-0">

                    {user?.full_name?.charAt(0)}
                  </div>
                  <div className="text-left hidden lg:block">
                    <p className="text-xs font-semibold text-slate-800 dark:text-white leading-none">{user?.full_name?.split(' ')[0]}</p>
                    <p className="text-[9px] font-medium text-blue-600 dark:text-zinc-500 mt-0.5">Verified Recipient</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* ═══ MAIN CONTENT ═══ */}
        <main className="flex-1 overflow-y-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 custom-scrollbar">
          <div className="max-w-[1600px] mx-auto space-y-6">
            
            {/* KPI Stats Mapping */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
               <AnalyticStatCard 
                  title="Source Entity" value={`Dr. ${planData?.dentist_name?.split(' ')[0] || 'Clinician'}`} 
                  subtext="Primary Surgical Lead" icon={Stethoscope} accent="blue" 
               />
               <AnalyticStatCard 
                  title="Registry Grade" value={planData?.assessment_grade || 'Verified'} 
                  subtext="Clinical Accuracy Level" icon={ShieldAlert} accent="amber" 
               />
               <AnalyticStatCard 
                  title="Clinical Tokens" value={`${charCount}`} 
                  subtext="Detailed Observations" icon={FileText} accent="indigo" 
               />
               <AnalyticStatCard 
                  title="Case State" value={planData?.status || 'Finalized'} 
                  subtext="Latest Protocol Active" icon={Zap} accent="blue" 
               />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Notebook Interface */}
              <div className="lg:col-span-8">
                <section className="bg-white dark:bg-zinc-950/40 border border-slate-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm flex flex-col min-h-[500px] lg:min-h-[600px] transition-colors duration-300">
                  <div className="h-[3px] bg-blue-600 dark:bg-zinc-500" />
                  
                  {/* Internal Toolbar */}
                  <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-600 shrink-0">
                           <FileText className="w-5 h-5 shrink-0" />
                        </div>
                        <div className="min-w-0 flex-1">
                           <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">Dr. {planData?.dentist_name?.split(' ')[0]}'s Notes</h2>
                           <p className="text-[10px] font-medium text-slate-400 truncate">Clinical Journal Export</p>
                        </div>
                     </div>
                     <div className="flex items-center justify-between sm:justify-end gap-3 self-stretch sm:self-auto">
                        <button 
                           onClick={toggleSpeech}
                           className={`h-9 px-3 flex items-center justify-center gap-2 font-bold text-[10px] sm:text-[11px] uppercase tracking-wider rounded-lg shadow-sm transition-all active:scale-95 shrink-0 ${
                            isReading 
                               ? 'bg-indigo-600 text-white animate-pulse' 
                               : 'bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-blue-600 dark:text-zinc-300 hover:bg-blue-50 dark:hover:bg-zinc-800'
                           }`}
                           title={isReading ? "Stop Narration" : "Read Narrated"}
                        >
                           {isReading ? <VolumeX className="w-4 h-4 shrink-0" /> : <Volume2 className="w-4 h-4 shrink-0" />}
                           <span className="sm:hidden">Read Out</span>
                        </button>
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-zinc-900 border border-emerald-100 dark:border-zinc-800 rounded-full text-emerald-600 dark:text-zinc-400 shrink-0">
                           <ShieldCheck className="w-3 h-3 shrink-0" />
                           <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest whitespace-nowrap">Verified Log</span>
                        </div>
                     </div>
                  </div>

                  <div className="flex-1 p-6 lg:p-10 relative">
                     <textarea
                        readOnly
                        value={notes || 'No clinical observations have been shared for this case yet.'}
                        className="w-full h-full min-h-[400px] bg-transparent text-slate-700 dark:text-zinc-300 text-sm sm:text-base font-medium leading-relaxed placeholder:text-slate-300 dark:placeholder:text-zinc-800 outline-none resize-none cursor-default selection:bg-blue-100 dark:selection:bg-zinc-800"
                     />
                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.02] dark:opacity-[0.03] pointer-events-none select-none">
                        <Stethoscope className="w-64 h-64 lg:w-80 lg:h-80 text-blue-900 dark:text-white" />
                     </div>
                  </div>

                  <div className="p-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50 dark:bg-zinc-900/20 relative z-10 transition-colors duration-300">
                     <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5">
                           <div className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-zinc-500" />
                           <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Document Integrity: Verified</span>
                        </div>
                     </div>
                     <p className="text-[10px] font-black text-slate-300 dark:text-zinc-800 uppercase tracking-tighter">Clinical Registry Core v4.0</p>
                  </div>
                </section>
              </div>

              {/* Right Column: Guidance */}
              <div className="lg:col-span-4 space-y-6">
                <section className="bg-white dark:bg-zinc-950/40 border border-slate-200 dark:border-zinc-800 rounded-xl p-6 relative overflow-hidden transition-colors duration-300">
                   <div className="absolute top-0 left-0 right-0 h-[3px] bg-slate-900 dark:bg-zinc-700" />
                   <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-lg bg-slate-900 dark:bg-zinc-900 border dark:border-zinc-800 flex items-center justify-center text-blue-400 dark:text-zinc-400">
                         <Info className="w-5 h-5" />
                      </div>
                      <div>
                         <h2 className="text-sm font-bold text-slate-900 dark:text-white">Understanding Notes</h2>
                         <p className="text-[9px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Patient Portal Guidance</p>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <div className="p-4 bg-slate-50 dark:bg-zinc-900/40 border border-slate-100 dark:border-zinc-800 rounded-xl transition-colors duration-300">
                         <h3 className="text-[11px] font-bold text-slate-900 dark:text-zinc-200 mb-2 flex items-center gap-2 uppercase tracking-wide">
                            <Stethoscope className="w-3.5 h-3.5 text-blue-600 dark:text-zinc-400" /> Professional Log
                         </h3>
                         <p className="text-[11px] text-slate-400 dark:text-zinc-500 leading-relaxed italic">
                            These notes are shared by your clinician to provide clarity on your surgical protocol and findings.
                         </p>
                      </div>

                      <div className="p-4 bg-blue-50 dark:bg-zinc-900/40 border border-blue-100 dark:border-zinc-800 rounded-xl transition-colors duration-300">
                         <h3 className="text-[11px] font-bold text-blue-900 dark:text-zinc-300 mb-2 flex items-center gap-2 uppercase tracking-wide">
                            <Lock className="w-3.5 h-3.5" /> Immutable Document
                         </h3>
                         <p className="text-[11px] text-blue-700/80 dark:text-zinc-500 leading-relaxed">
                            To maintain clinical integrity, shared notes are in read-only mode and cannot be modified once synchronized.
                         </p>
                      </div>
                   </div>
                </section>

                <section className="bg-slate-900 dark:bg-zinc-950 border dark:border-zinc-800 rounded-xl p-6 text-white relative overflow-hidden transition-colors duration-300">
                   <div className="absolute top-[-10%] right-[-10%] w-32 h-32 bg-blue-500/20 dark:bg-zinc-500/10 rounded-full blur-3xl" />
                   <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-4">
                         <Calendar className="w-4 h-4 text-blue-400 dark:text-zinc-500" />
                         <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-white/60">Archival Registry</span>
                      </div>
                      <div className="space-y-3">
                         <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400 dark:text-zinc-500">Clinician:</span>
                            <span className="font-bold truncate max-w-[120px] dark:text-zinc-200">Dr. {planData?.dentist_name?.split(' ')[0]}</span>
                         </div>
                         <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400 dark:text-zinc-500">Shared Date:</span>
                            <span className="font-bold dark:text-zinc-200">{planData?.updated_at ? new Date(planData.updated_at).toLocaleDateString() : 'N/A'}</span>
                         </div>
                         <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400 dark:text-zinc-500">Auth Code:</span>
                            <span className="font-bold dark:text-zinc-200">#288-{requestId?.slice(-3).toUpperCase()}</span>
                         </div>
                      </div>
                      <div className="mt-6 py-3 px-4 bg-white/5 dark:bg-white/5 border border-white/10 dark:border-zinc-800 rounded-lg text-center transition-colors duration-300">
                         <p className="text-[9px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-1">Status</p>
                         <p className="text-xs font-black text-emerald-400 dark:text-zinc-300">VERIFIED REPORT</p>
                      </div>
                   </div>
                </section>
              </div>
            </div>
          </div>
        </main>
      </motion.div>
    </div>
  )
}

export default PatientMedicalNotes
