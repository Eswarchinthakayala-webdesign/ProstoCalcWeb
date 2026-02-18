import React, { useState, useEffect } from 'react'
import { Briefcase, MessageSquare, FileText, ChevronRight, MapPin, Calendar, Clock, Sparkles, Brain } from 'lucide-react'
import { motion } from 'framer-motion'
import BackgroundOrbs from '@/components/BackgroundOrbs'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import api from '@/services/api'
import { toast } from 'sonner'

const MilestoneItem = ({ title, status, date, isActive, isLast }) => (
  <div className="flex gap-6 relative">
    {!isLast && <div className="absolute left-[13px] top-8 bottom-[-24px] w-px bg-slate-100" />}
    <div className={`w-7 h-7 rounded-full border-4 border-white shadow-sm flex-shrink-0 z-10 ${
        status === 'COMPLETED' ? 'bg-green-500' : isActive ? 'bg-blue-600 animate-pulse' : 'bg-slate-200'
    }`} />
    <div className="pb-10">
        <div className="flex items-center gap-3 mb-1">
            <h3 className={`text-sm font-black uppercase tracking-tight ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>
                {title}
            </h3>
            {status === 'COMPLETED' && <span className="text-[8px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full uppercase tracking-widest border border-green-100">Synchronized</span>}
        </div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            {date || 'Awaiting Node Assignment'}
        </p>
    </div>
  </div>
)

const ClinicalJourney = () => {
  const { user } = useAuth()
  const [journey, setJourney] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchJourney = async () => {
      try {
        const res = await api.get(`/get_consultation_requests?role=PATIENT&id=${user.id}`)
        if (res.data?.data?.length > 0) {
            setJourney(res.data.data[0]) // Get latest
        }
      } catch (error) {
        console.error(error)
      } finally {
        setIsLoading(false)
      }
    }
    if (user?.id) fetchJourney()
  }, [user?.id])

  if (isLoading) return <div className="min-h-screen bg-white flex items-center justify-center font-black text-blue-600 tracking-widest animate-pulse">INITIATING CLINICAL NODE...</div>

  if (!journey) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <BackgroundOrbs />
        <div className="bg-white rounded-[3rem] p-12 text-center max-w-lg border border-slate-100 shadow-xl relative z-10">
            <div className="w-20 h-20 bg-blue-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
                <Brain className="w-10 h-10 text-blue-600" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-4 uppercase">No Active Clinical Journey</h1>
            <p className="text-slate-500 font-medium leading-relaxed mb-8">
                Your medical protocol has not been initiated. Please use the **Clinic Radar** to connect with a verified surgeon and start your recovery path.
            </p>
            <Button className="rounded-2xl h-14 px-10 bg-blue-600 hover:bg-blue-700 font-bold shadow-lg shadow-blue-600/20">
                Search Nearby Clinics
            </Button>
        </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 relative pb-20">
      <BackgroundOrbs />
      
      <div className="max-w-5xl mx-auto px-6 pt-10 relative z-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-[10px] font-black text-blue-600 tracking-[0.2em] uppercase mb-1">Active Protocol</p>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Clinical Journey</h1>
            <p className="text-slate-500 font-medium text-sm mt-2">Monitoring your progression through clinical nodes.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="rounded-2xl h-12 border-slate-200 text-slate-600 font-bold">
                <MessageSquare className="w-5 h-5 mr-2" /> Message Clinic
            </Button>
            <Button className="rounded-2xl h-12 bg-blue-600 hover:bg-blue-700 font-bold shadow-lg shadow-blue-600/20">
                View Treatment Plan
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Main Status & Timeline */}
            <div className="lg:col-span-2 space-y-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-10">
                    <div className="flex items-center justify-between mb-12">
                        <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">Medical Milestone Path</h2>
                        <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full uppercase tracking-widest border border-blue-100">
                            Protocol Version 4.2
                        </span>
                    </div>

                    <div className="pl-4">
                        <MilestoneItem title="Initial Consultation" status="COMPLETED" date="Feb 12, 2026" />
                        <MilestoneItem title="Neural Diagnostic Scan" status="COMPLETED" date="Feb 14, 2026" />
                        <MilestoneItem title="Treatment Planning" status="ACTIVE" date="Ongoing" isActive />
                        <MilestoneItem title="Surgical Intervention" status="PENDING" date="Awaiting Node" />
                        <MilestoneItem title="Post-Op Recovery" status="PENDING" date="Awaiting Node" isLast />
                    </div>
                </div>
            </div>

            {/* Sidebar Details */}
            <div className="space-y-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-8 border-b border-slate-50">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Assigned Expert</p>
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-full flex items-center justify-center text-white font-black text-xl shadow-lg border-2 border-white uppercase">
                                {journey.dentist_name?.charAt(0)}
                            </div>
                            <div>
                                <h3 className="text-lg font-black text-slate-900 leading-none mb-1">Dr. {journey.dentist_name}</h3>
                                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Lead Surgeon</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-8 space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                                <MapPin className="w-5 h-5 text-blue-500" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Clinic Site</p>
                                <p className="text-sm font-bold text-slate-800">{journey.clinic_name}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                                <Calendar className="w-5 h-5 text-blue-500" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Status Code</p>
                                <p className="text-sm font-bold text-slate-800 uppercase tracking-tight">{journey.status}</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 bg-slate-50 text-center">
                        <button className="text-xs font-black text-blue-600 uppercase tracking-[0.2em] hover:text-blue-700 transition-colors">
                            Clinical Portfolio
                        </button>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-blue-600 to-cyan-500 rounded-[2.5rem] p-8 text-white shadow-xl shadow-blue-500/20">
                    <div className="flex items-center gap-3 mb-6">
                        <Sparkles className="w-6 h-6 text-blue-100" />
                        <h3 className="text-sm font-black uppercase tracking-widest">AI Summary</h3>
                    </div>
                    <p className="text-xs text-blue-50 font-medium leading-relaxed mb-6 opacity-90">
                        "Clinical data sync shows 94% alignment with recovery goals. Next priority: Complete Diagnostic Scan Node."
                    </p>
                    <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-white h-full w-[65%]" />
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  )
}

export default ClinicalJourney
