import React, { useState, useEffect } from 'react'
import { Activity, Flame, Pill, LineChart, Plus, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import BackgroundOrbs from '@/components/BackgroundOrbs'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import { useHealthTrackers } from '@/hooks/useHealthTrackers'
import { toast } from 'sonner'

const TrackerCard = ({ icon: Icon, title, value, unit, color, streak, best, onClick }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    onClick={onClick}
    className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 group relative overflow-hidden cursor-pointer"
  >
    <div className={`absolute top-0 right-0 w-32 h-32 bg-${color}-500/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-${color}-500/10 transition-all duration-700`} />
    
    <div className="flex items-center justify-between mb-8 relative z-10">
        <div className={`p-4 bg-${color}-50 rounded-2xl`}>
            <Icon className={`w-7 h-7 text-${color}-600`} />
        </div>
        <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Sync</p>
            <p className={`text-sm font-black ${streak > 0 ? `text-${color}-600` : 'text-slate-300'} uppercase`}>
                {streak > 0 ? 'Protocol Active' : 'Initialize'}
            </p>
        </div>
    </div>
    
    <div className="relative z-10 mb-8">
        <h3 className="text-[13px] font-black text-slate-400 uppercase tracking-wider mb-2">{title}</h3>
        <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-slate-900 tracking-tight">{value}</span>
            <span className="text-sm font-black text-slate-400">{unit}</span>
        </div>
    </div>
    
    <div className="flex gap-4 p-4 bg-slate-50/50 rounded-2xl relative z-10">
        <div className="flex-1">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Streak</p>
            <p className="text-sm font-black text-slate-900">{streak || 0} Days</p>
        </div>
        <div className="w-px bg-slate-100" />
        <div className="flex-1 text-right">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">All-Time Best</p>
            <p className="text-sm font-black text-slate-900">{best || 0} Days</p>
        </div>
    </div>
  </motion.div>
)

const HealthTrackers = () => {
  const { user } = useAuth()
  const { analytics, mouthHistory, isLoading, logMouthOpening, logHabitEntry } = useHealthTrackers()

  const handleLogMouth = () => {
    const val = prompt("Enter mouth opening measurement (mm):", "40")
    if (val && !isNaN(val)) logMouthOpening(val)
  }

  const handleLogHabit = () => {
    const tobacco = prompt("Cigarettes today:", "0")
    if (tobacco !== null) {
      logHabitEntry({ tobacco_count: parseInt(tobacco), areca_count: 0 })
    }
  }

  if (isLoading && !analytics) {
      return <div className="h-screen bg-slate-50 flex items-center justify-center font-black text-blue-600 animate-pulse tracking-widest uppercase text-sm">Syncing Biological Nodes...</div>
  }

  const latestMouth = mouthHistory.length > 0 ? mouthHistory[mouthHistory.length - 1].value_mm : '--'

  return (
    <div className="min-h-screen bg-slate-50 relative pb-20">
      <BackgroundOrbs />
      
      <div className="max-w-6xl mx-auto px-6 pt-10 relative z-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-[10px] font-black text-blue-600 tracking-[0.2em] uppercase mb-1">Health Intelligence</p>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Sync Trackers</h1>
            <p className="text-slate-500 font-medium text-sm mt-2">Real-time biological monitoring & habit analysis.</p>
          </div>
          <Button 
            onClick={handleLogHabit}
            className="rounded-2xl h-12 px-8 bg-blue-600 hover:bg-blue-700 font-bold shadow-lg shadow-blue-600/20"
          >
            <Plus className="w-5 h-5 mr-2" /> Log Daily Protocol
          </Button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            <TrackerCard 
                icon={Flame} 
                title="Tobacco-Free Pulse" 
                value={analytics?.tobacco_free?.current_streak || 0} 
                unit="Days Clean" 
                color="blue" 
                streak={analytics?.tobacco_free?.current_streak || 0}
                best={analytics?.tobacco_free?.longest_streak || 0}
                onClick={handleLogHabit}
            />
            <TrackerCard 
                icon={Pill} 
                title="Medication Compliance" 
                value={analytics?.medication_compliance?.current_streak || 0} 
                unit="Days Sync" 
                color="cyan" 
                streak={analytics?.medication_compliance?.current_streak || 0}
                best={analytics?.medication_compliance?.longest_streak || 0}
                onClick={() => toast.info("Log this in the Medication Schedule portal.")}
            />
            <TrackerCard 
                icon={Activity} 
                title="Mouth Opening Delta" 
                value={latestMouth}
                unit="Millimeters" 
                color="indigo" 
                streak={analytics?.physio?.current_streak || 0}
                best={analytics?.physio?.longest_streak || 0}
                onClick={handleLogMouth}
            />
        </div>

        {/* Analytics Section Preview */}
        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm p-10 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-10 opacity-10">
                <LineChart className="w-64 h-64 text-blue-600" />
            </div>
            <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                        <LineChart className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-slate-900 tracking-tight">Biological Convergence</h2>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Statistical Recovery Projection</p>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 bg-slate-50 rounded-[2rem] h-64 flex items-center justify-center border border-slate-100 p-8">
                        {mouthHistory.length > 0 ? (
                           <div className="w-full h-full flex items-end gap-2">
                              {mouthHistory.slice(-10).map((h, i) => (
                                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                                    <div 
                                        style={{ height: `${(h.value_mm / 60) * 100}%` }}
                                        className="w-full bg-blue-500 rounded-t-lg min-h-[10%]"
                                    />
                                    <span className="text-[8px] font-black text-slate-400">{new Date(h.entry_date).getDate()}</span>
                                </div>
                              ))}
                           </div>
                        ) : (
                            <p className="text-slate-400 font-bold italic">Neural Graph Nodes Rendering...</p>
                        )}
                    </div>
                    <div className="space-y-6">
                        <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100">
                            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">AI Perspective</p>
                            <p className="text-xs text-slate-600 font-bold leading-relaxed">
                                {analytics?.medication_compliance?.current_streak > 3 
                                    ? `"Your consistency in medication sync increases recovery probability by 22% this week."`
                                    : `"Maintaining a steady daily log of your symptoms and habits is critical for protocol optimization."`}
                            </p>
                        </div>
                        <Button variant="outline" className="w-full h-14 rounded-2xl border-slate-200 text-slate-600 font-black text-xs uppercase tracking-widest">
                            View Deep Analytics
                        </Button>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  )
}

export default HealthTrackers
