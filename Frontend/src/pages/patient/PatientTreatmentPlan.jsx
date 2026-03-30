import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FileText, ArrowLeft, Calendar, User, IndianRupee, 
  Sparkles, Brain, Clock, ShieldCheck, CheckCircle2, 
  ChevronRight, BadgeInfo, Download, Share2, Activity,
  Printer, MoreVertical, ExternalLink, Mail, MessageCircle,TrendingUp,ClipboardList,
  Layers
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useSidebar } from '@/context/SidebarContext'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import api from '@/services/api'
import PatientSidebar, { PatientSidebarTrigger } from '@/components/PatientSidebar'
import { Button } from '@/components/ui/button'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { toast } from 'sonner'
import { useConsultationData } from '@/hooks/useConsultationData'
import { TIMELINE_STAGES } from '@/data/clinicalStages'
import { useMemo } from 'react'

/* ═══════════════════════════════════════════════════════════════════
   PREMIUM STAT CARD (Matched to DentistAnalytics)
   ═══════════════════════════════════════════════════════════════════ */
const AnalyticStat = ({ title, value, icon: Icon, accent = "blue", subtext, isCurrency = false }) => {
  const accents = {
    blue:   { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100', bar: 'bg-blue-500' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100', bar: 'bg-indigo-500' },
    amber:  { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100', bar: 'bg-amber-500' },
    teal:   { bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-100', bar: 'bg-teal-500' },
    emerald:{ bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100', bar: 'bg-emerald-500' },
  }
  const t = accents[accent] || accents.blue

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 hover:shadow-lg hover:border-slate-300 transition-all duration-200 group relative overflow-hidden">
      {/* Accent top bar */}
      <div className={`absolute top-0 left-0 right-0 h-[3px] ${t.bar}`} />
      
      <div className="flex items-start justify-between mb-5">
        <div className={`w-10 h-10 rounded-lg ${t.bg} ${t.text} flex items-center justify-center ${t.border} border transition-colors group-hover:scale-110 duration-300`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className={`w-2 h-2 rounded-full ${t.bar} opacity-60 animate-pulse`} />
      </div>

      <div className="flex items-baseline gap-1.5 mb-1">
        {isCurrency && <span className="text-base font-semibold text-slate-400">₹</span>}
        <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-none truncate">{value}</h3>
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

const TreatmentPlanItem = ({ item, index, showCost }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.05 * index }}
    className="flex items-center gap-4 p-4 bg-white hover:bg-slate-50/50 border border-slate-100 hover:border-blue-200 hover:shadow-sm rounded-xl transition-all group relative overflow-hidden"
  >
    <div 
      className="w-10 h-10 rounded-lg flex items-center justify-center text-white shadow-sm shrink-0 transition-transform group-hover:rotate-6 group-hover:scale-110"
      style={{ backgroundColor: item.color_tag || '#3b82f6' }}
    >
      <Activity className="w-5 h-5" />
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center justify-between gap-4">
        <div>
           <h4 className="text-sm font-bold text-slate-800 truncate group-hover:text-blue-700 transition-colors uppercase tracking-tight">{item.name}</h4>
           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{item.category || 'Clinical Procedure'}</p>
        </div>
        {showCost && (
          <div className="text-right">
             <span className="text-sm font-extrabold text-slate-900 shrink-0 block">₹{parseInt(item.cost).toLocaleString()}</span>
             <span className="text-[9px] font-bold text-emerald-600 block uppercase tracking-tighter">Verified FEE</span>
          </div>
        )}
      </div>
    </div>
    {/* Subtle indicator bar */}
    <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-500/0 group-hover:bg-blue-500 transition-all" />
  </motion.div>
)

const PatientTreatmentPlan = () => {
  const { requestId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { isCollapsed } = useSidebar()
  const isDesktop = useMediaQuery('(min-width: 1280px)')
  const reportRef = useRef(null)

  const { plan, dentist, timeline, isLoading, error } = useConsultationData(requestId)

  const dentistName = plan?.dentist_name || dentist?.full_name || 'Clinician'

  const currentStatusId = useMemo(() => {
    if (!timeline?.length) return TIMELINE_STAGES[0].id
    return timeline[timeline.length - 1].status
  }, [timeline])

  const currentIndex = useMemo(
    () => TIMELINE_STAGES.findIndex((s) => s.id === currentStatusId),
    [currentStatusId],
  )

  const progressPct = useMemo(() => {
    if (currentIndex <= 0) return 5
    return Math.min((currentIndex / (TIMELINE_STAGES.length - 1)) * 100, 100)
  }, [currentIndex])

  const currentMilestone = useMemo(() => {
    return TIMELINE_STAGES[currentIndex]?.label || 'Active Phase'
  }, [currentIndex])

  const totalSessions = useMemo(() => {
    if (!plan?.items) return 0
    return plan.items.reduce((sum, item) => sum + (item.sessions_estimate || 1), 0)
  }, [plan?.items])

  const riskLevel = useMemo(() => {
    if (!plan?.items) return 'Low'
    const highRisk = ['implant', 'surgery', 'extraction', 'root canal', 'sinus', 'bone']
    const mediumRisk = ['filling', 'crown', 'bridge', 'scaling']
    
    let currentRisk = 'Minimal'
    plan.items.forEach(item => {
        const name = item.name.toLowerCase()
        if (highRisk.some(r => name.includes(r))) currentRisk = 'High'
        else if (currentRisk !== 'High' && mediumRisk.some(r => name.includes(r))) currentRisk = 'Moderate'
    })
    return currentRisk
  }, [plan?.items])

  const handleExportPDF = () => {
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    const exportUrl = `${baseURL}/web/export_treatment_pdf?request_id=${requestId}`;
    
    toast.info("Preparing clinical report...");
    
    // Redirect to the export URL which stems a download
    window.open(exportUrl, '_blank');
  }

  const handleShare = async () => {
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    const pdfUrl = `${baseURL}/web/export_treatment_pdf?request_id=${requestId}`;
    
    toast.info("Preparing clinical document for sharing...");

    try {
        // Attempt to fetch the PDF blob
        const response = await fetch(pdfUrl);
        const blob = await response.blob();
        const file = new File([blob], `Treatment_Plan_${requestId}.pdf`, { type: 'application/pdf' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                files: [file],
                title: `Treatment Plan - Case #${requestId}`,
                text: `Clinical Treatment Plan from Dr. ${dentistName}`
            });
            toast.success("Document shared successfully");
        } else {
            // Fallback: Share the direct PDF link
            const shareData = {
                title: `Treatment Plan - Case #${requestId}`,
                text: `View my clinical treatment plan here:`,
                url: pdfUrl,
            };
            
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareData.text + " " + shareData.url)}`;
                window.open(whatsappUrl, '_blank');
            }
            toast.success("Link shared successfully");
        }
    } catch (err) {
        if (err.name !== 'AbortError') {
            toast.error("Sharing failed");
            console.error('Share Error:', err);
        }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4" />
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] animate-pulse">Synchronizing Terminal...</p>
      </div>
    )
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-10 max-w-md shadow-sm">
            <div className="w-16 h-16 bg-slate-50 rounded-xl flex items-center justify-center mx-auto mb-6 text-slate-300">
                <FileText className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Plan Not Finalized</h2>
            <p className="text-xs text-slate-500 font-medium leading-relaxed mb-6">Your clinician is still preparing your clinical protocol. Please check back shortly.</p>
            <Button onClick={() => navigate(-1)} variant="outline" className="rounded-lg h-10 px-6 font-bold text-xs uppercase tracking-widest">Back to Hub</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <PatientSidebar />

      <motion.div 
        initial={false}
        animate={{ 
          marginLeft: isDesktop ? (isCollapsed ? 100 : 300) : 0,
          transition: { type: 'spring', damping: 25, stiffness: 200 }
        }}
        className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden"
      >
        {/* HEADER (Sticky) */}
        <header className="z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200 shrink-0">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-14 sm:h-16 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                  <PatientSidebarTrigger />
                  <button
                      onClick={() => navigate(-1)}
                      className="w-8 h-8 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 transition-all active:scale-95 shrink-0"
                  >
                      <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="min-w-0">
                      <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-none truncate">Treatment Plan</h1>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5 truncate hidden sm:block">Case ID: <span className="text-blue-600">#{requestId}</span></p>
                  </div>
              </div>

              <div className="flex items-center gap-2">
                  <Button 
                      onClick={handleExportPDF}
                      variant="outline" 
                      className="h-8 sm:h-9 rounded-lg border-slate-200 text-[10px] sm:text-[11px] font-bold text-slate-600 uppercase tracking-widest px-3 sm:px-4 hover:bg-slate-50 transition-all active:scale-95"
                  >
                      <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 " /> <span className="hidden sm:inline">Export</span>
                  </Button>
                  <Button 
                      onClick={handleShare}
                      className="h-8 sm:h-9 rounded-lg bg-blue-600 hover:bg-blue-700 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest px-3 sm:px-4 shadow-md shadow-blue-500/20 transition-all active:scale-95"
                  >
                      <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 " /> <span className="hidden sm:inline">Share</span>
                  </Button>
              </div>
            </div>
          </div>
        </header>

        {/* MAIN BODY (Scrollable) */}
        <div className="flex-1 overflow-y-auto">
        <main className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 pb-20">
          
          <div ref={reportRef} className="space-y-6 sm:space-y-8 bg-slate-50">
            
            {/* TOP INFO ROW */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Provider Info Card */}
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 relative overflow-hidden group hover:shadow-lg transition-all duration-300">
                    <div className="absolute top-0 left-0 right-0 h-[3px] bg-blue-600" />
                    <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:scale-110 group-hover:rotate-12 transition-transform duration-1000">
                        <Activity className="w-32 h-32" />
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-6 relative z-10">
                        <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-3xl font-black border-4 border-slate-50 shadow-xl shadow-blue-500/20 group-hover:scale-105 transition-transform duration-500">
                            {dentistName.charAt(0)}
                        </div>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Dr. {dentistName}</h2>
                                <span className="px-2.5 py-1 bg-blue-50 text-blue-600 text-[10px] font-black rounded-lg border border-blue-100 uppercase tracking-[0.1em]">Lead Surgeon</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                                <span className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 transition-colors group-hover:bg-white group-hover:border-slate-200">
                                  <Calendar className="w-3.5 h-3.5 text-blue-500" /> 
                                  GEN: {new Date(plan.created_at).toLocaleDateString()}
                                </span>
                                <span className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 transition-colors group-hover:bg-white group-hover:border-slate-200">
                                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> 
                                  VERIFIED PROTOCOL
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Treatment Progress Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between group relative overflow-hidden hover:shadow-lg transition-all duration-300">
                    <div className="absolute top-0 left-0 right-0 h-[3px] bg-blue-600" />
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1.5">Treatment Journey</p>
                        <span className={`px-2 py-0.5 ${currentStatusId === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-blue-50 text-blue-600 border-blue-100'} text-[9px] font-bold rounded-full border uppercase tracking-widest`}>
                            {currentStatusId === 'COMPLETED' ? 'Case Finished' : 'Protocol Active'}
                        </span>
                    </div>
                    
                    <div className="space-y-4">
                        <div className="flex items-end justify-between">
                            <div>
                                <h3 className="text-4xl font-black text-slate-900 leading-none tracking-tight">
                                    {Math.round(progressPct)}<span className="text-xl text-slate-400">%</span>
                                </h3>
                                <p className="text-[10px] font-black text-slate-500 mt-2 uppercase tracking-widest">Journey Progress</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] font-bold text-blue-500 uppercase tracking-widest mb-1">Current Milestone</p>
                                <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                                    {currentMilestone}
                                </p>
                            </div>
                        </div>
                        
                        <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/50">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${progressPct}%` }}
                                transition={{ duration: 1.5, ease: 'easeOut' }}
                                className={`h-full rounded-full relative ${currentStatusId === 'COMPLETED' ? 'bg-emerald-500' : 'bg-blue-600'}`}
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
                            </motion.div>
                        </div>
                        
                        <div className="flex justify-between items-center pt-2 relative">
                            {/* Connector Line */}
                            <div className="absolute top-[13px] left-0 right-0 h-px bg-slate-100 -z-0" />
                            
                            {TIMELINE_STAGES.filter((_, idx) => idx % 2 === 0 || idx === TIMELINE_STAGES.length - 1).map((stage, i, arr) => {
                                const stageIdx = TIMELINE_STAGES.findIndex(s => s.id === stage.id);
                                const isDone = stageIdx <= currentIndex;
                                const isActive = stageIdx === currentIndex;
                                
                                return (
                                    <div key={stage.id} className="flex flex-col items-center gap-2 relative z-10">
                                        <div className={`w-2.5 h-2.5 rounded-full border-2 transition-all duration-500 ${
                                            isActive ? 'bg-blue-600 border-blue-200 scale-125 shadow-[0_0_10px_rgba(37,99,235,0.4)]' : 
                                            isDone ? 'bg-emerald-500 border-emerald-100' : 'bg-white border-slate-200'
                                        }`} />
                                        <span className={`text-[8px] font-black uppercase tracking-tighter ${
                                            isActive ? 'text-blue-600' : isDone ? 'text-slate-600' : 'text-slate-300'
                                        }`}>{stage.label.split(' ')[0]}</span>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* KPI STATS (Matched to DentistAnalytics) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                <AnalyticStat title="Total Procedures" value={plan.items.length} icon={ClipboardList} accent="indigo" subtext="Clinical nodes mapped" />
                <AnalyticStat title="Est. Duration" value={`${totalSessions * 20}m`} icon={Clock} accent="amber" subtext={`Planned in ${totalSessions} sessions`} />
                {plan.share_cost_details ? (
                    <AnalyticStat title="Total Investment" value={parseInt(plan.total_cost).toLocaleString()} isCurrency={true} icon={IndianRupee} accent="emerald" subtext="Inclusive of clinical overhead" />
                ) : (
                    <AnalyticStat title="Plan Category" value="Standard" icon={Layers} accent="teal" subtext="Clinical tier assigned" />
                )}
                <AnalyticStat title="Risk Profile" value={riskLevel} icon={ShieldCheck} accent="blue" subtext={`${riskLevel === 'High' ? 'Supervised execution' : 'Standard protocol'}`} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
                {/* PROCEDURAL BREAKDOWN & AI INSIGHTS */}
                <div className="lg:col-span-12 xl:col-span-7 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden group">
                        <div className="p-5 sm:p-6 border-b border-slate-200 bg-white flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                                    <Activity className="w-4 h-4 text-blue-600" /> Procedural Breakdown
                                </h3>
                                <p className="text-[11px] text-slate-400 font-medium mt-0.5">Order of clinical execution</p>
                            </div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] px-2 py-1 bg-slate-50 border border-slate-100 rounded">V4.2.1</span>
                        </div>
                        <div className="p-5 sm:p-6 space-y-3">
                            {plan.items.map((item, idx) => (
                                <TreatmentPlanItem key={idx} item={item} index={idx} showCost={plan.share_cost_details} />
                            ))}
                        </div>
                    </div>

                    {plan.share_ai_explanation && plan.ai_explanation && (
                        <div 
                            className="rounded-xl p-6 text-white relative overflow-hidden group shadow-xl"
                            style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)' }}
                        >
                            <motion.div 
                                animate={{ 
                                    opacity: [0.1, 0.2, 0.1],
                                    scale: [1, 1.1, 1]
                                }}
                                transition={{ duration: 5, repeat: Infinity }}
                                className="absolute -top-20 -right-20 w-64 h-64 rounded-full blur-[80px]" 
                                style={{ backgroundColor: '#2563eb' }}
                            />
                            
                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 bg-white/10 backdrop-blur-xl rounded-lg flex items-center justify-center border border-white/10">
                                        <Sparkles className="w-5 h-5 text-blue-300" />
                                    </div>
                                    <div>
                                        <h3 className="text-[10px] font-bold text-blue-300 uppercase tracking-[0.2em]">Diagnostic Intelligence</h3>
                                        <h4 className="text-base font-bold tracking-tight">Clinical Explanation</h4>
                                    </div>
                                </div>

                                <div className="prose prose-invert prose-sm max-w-none text-slate-300 font-medium leading-relaxed
                                    [&_p]:mb-4 [&_p:last-child]:mb-0
                                    [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4
                                    [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4
                                    [&_li]:mb-1 [&_strong]:text-white [&_strong]:font-black
                                ">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {plan.ai_explanation}
                                    </ReactMarkdown>
                                </div>

                                <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-500">
                                    <span className="flex items-center gap-1.5"><Brain className="w-3.5 h-3.5 text-blue-400" /> Logic Model V4.2</span>
                                    <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded border border-blue-500/30">Stable Node</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* PROTOCOL METADATA */}
                <div className="lg:col-span-12 xl:col-span-5 space-y-6">

                    <div className="bg-white border border-slate-200 rounded-xl p-6 relative overflow-hidden hover:shadow-lg transition-all duration-300 group">
                        <div className="absolute top-0 left-0 right-0 h-[3px] bg-slate-400 opacity-20 group-hover:bg-blue-600 group-hover:opacity-100 transition-all" />
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <BadgeInfo className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform" />
                                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-[0.15em]">Protocol Metadata</h3>
                            </div>
                            <span className="w-2 h-2 rounded-full bg-slate-200 group-hover:bg-blue-500 transition-colors animate-pulse" />
                        </div>
                        <div className="space-y-3">
                            {[
                                { label: "Patient Sync", val: "Encypted (AES-256)", icon: ShieldCheck, color: 'text-emerald-500' },
                                { label: "Clinical Tier", val: "Premium Access", icon: Layers, color: 'text-indigo-500' },
                                { label: "Session ID", val: `#REQ-${requestId}`, icon: ExternalLink, color: 'text-blue-500' }
                            ].map((row, i) => (
                                <div key={i} className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-white rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all group/row">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-1.5 rounded-lg bg-white border border-slate-100 shadow-sm ${row.color}`}>
                                          <row.icon className="w-4 h-4" />
                                        </div>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{row.label}</span>
                                    </div>
                                    <span className="text-[11px] font-black text-slate-700 tracking-tight">{row.val}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

          </div>
        </main>
        </div>
      </motion.div>
    </div>
  )
}

export default PatientTreatmentPlan
