import React, { useState } from 'react'
import { Dumbbell, Play, Timer, Award, ChevronRight, Zap, Info, ShieldCheck } from 'lucide-react'
import { motion } from 'framer-motion'
import BackgroundOrbs from '@/components/BackgroundOrbs'
import { Button } from '@/components/ui/button'

const ExerciseCard = ({ title, level, time, icon: Icon, color }) => (
  <motion.div 
    whileHover={{ x: 5 }}
    className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 flex items-center justify-between group cursor-pointer"
  >
    <div className="flex items-center gap-6">
        <div className={`w-16 h-16 rounded-2xl bg-${color}-50 flex items-center justify-center`}>
            <Icon className={`w-8 h-8 text-${color}-600`} />
        </div>
        <div>
            <div className="flex items-center gap-2 mb-1">
                <span className={`text-[9px] font-black text-${color}-600 bg-${color}-50 px-2.5 py-1 rounded-full uppercase tracking-widest border border-${color}-100`}>
                    {level}
                </span>
                <div className="flex items-center gap-1 text-slate-400">
                    <Timer className="w-3 h-3" />
                    <span className="text-[10px] font-black uppercase tracking-widest">{time}</span>
                </div>
            </div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase">{title}</h3>
        </div>
    </div>
    <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-lg group-hover:shadow-blue-600/20">
        <Play className="w-5 h-5 fill-current" />
    </div>
</motion.div>
)

const ExerciseTraining = () => {
  return (
    <div className="min-h-screen bg-slate-50 relative pb-20">
      <BackgroundOrbs />
      
      <div className="max-w-4xl mx-auto px-6 pt-10 relative z-10">
        <header className="mb-12">
            <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                    <Dumbbell className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Therapy Training</h1>
                    <p className="text-slate-500 font-medium text-sm">Guided functional exercises for oral rehabilitation.</p>
                </div>
            </div>
            
            <div className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-[2.5rem] p-8 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl shadow-blue-500/10">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30">
                        <Award className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-blue-100 uppercase tracking-widest mb-1">Daily Goal</p>
                        <h2 className="text-2xl font-black">15 Minute Protocol</h2>
                        <p className="text-blue-100/70 text-xs font-medium mt-1">4/15 Min Completed (28%)</p>
                    </div>
                </div>
                <Button className="bg-white text-blue-600 hover:bg-blue-50 font-black rounded-xl h-12 px-8 shadow-lg">
                    Resume Training
                </Button>
            </div>
        </header>

        <section className="space-y-6">
            <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest px-4">Active Protocol Nodes</h2>
            <ExerciseCard 
                title="Lateral Jaw Calibration" 
                level="Beginner" 
                time="5 MIN" 
                icon={Zap} 
                color="blue" 
            />
            <ExerciseCard 
                title="Mouth Opening Expansion" 
                level="Intermediate" 
                time="8 MIN" 
                icon={Dumbbell} 
                color="indigo" 
            />
            <ExerciseCard 
                title="Soft Tissue Massage" 
                level="Expert" 
                time="12 MIN" 
                icon={ShieldCheck} 
                color="cyan" 
            />
        </section>

        <div className="mt-12 p-8 bg-blue-50 rounded-[2.5rem] border border-blue-100 flex items-start gap-6">
            <div className="p-3 bg-white rounded-xl text-blue-600">
                <Info className="w-6 h-6" />
            </div>
            <div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-2">Physio Warning</h3>
                <p className="text-xs text-slate-600 font-bold leading-relaxed">
                    Stop immediately if you experience sharp pain exceeding 4/10 on the scale. Your neural diagnostic logs will automatically alert your clinician if stress nodes are detected.
                </p>
            </div>
        </div>
      </div>
    </div>
  )
}

export default ExerciseTraining
