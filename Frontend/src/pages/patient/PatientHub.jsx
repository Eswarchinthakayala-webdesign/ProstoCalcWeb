import React, { useState } from 'react'
import { BookOpen, Video, FileText, Download, Play, Search, GraduationCap, ChevronRight, Bookmark } from 'lucide-react'
import { motion } from 'framer-motion'
import BackgroundOrbs from '@/components/BackgroundOrbs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const ContentCard = ({ type, title, subtitle, duration, tag }) => (
  <motion.div 
    whileHover={{ scale: 1.02 }}
    className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-6 group cursor-pointer"
  >
    <div className={`w-14 h-14 rounded-2xl mb-6 flex items-center justify-center transition-colors ${
        type === 'video' ? 'bg-red-50 text-red-500' : type === 'article' ? 'bg-blue-50 text-blue-500' : 'bg-purple-50 text-purple-500'
    }`}>
        {type === 'video' ? <Video className="w-7 h-7" /> : type === 'article' ? <FileText className="w-7 h-7" /> : <BookOpen className="w-7 h-7" />}
    </div>
    
    <div className="flex items-center gap-2 mb-3">
        <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-widest border border-blue-100">
            {tag}
        </span>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{duration}</p>
    </div>
    
    <h3 className="text-xl font-black text-slate-900 leading-tight mb-2 tracking-tight group-hover:text-blue-600 transition-colors uppercase">
        {title}
    </h3>
    <p className="text-xs text-slate-500 font-medium leading-relaxed mb-6">
        {subtitle}
    </p>
    
    <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-blue-600 font-black text-[11px] uppercase tracking-widest">
            {type === 'video' ? 'Watch Now' : 'Read Full Guide'}
            <ChevronRight className="w-4 h-4" />
        </div>
        <button className="text-slate-300 hover:text-blue-600 transition-colors">
            <Bookmark className="w-5 h-5" />
        </button>
    </div>
  </motion.div>
)

const PatientHub = () => {
  const [activeCategory, setActiveCategory] = useState('All')
  
  const categories = ['All', 'Oral Health', 'Recovery', 'AI Tech', 'Nutrition']

  return (
    <div className="min-h-screen bg-slate-50 relative pb-20">
      <BackgroundOrbs />
      
      <div className="max-w-6xl mx-auto px-6 pt-10 relative z-10">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-blue-600 to-cyan-500 rounded-[3rem] p-12 text-white relative overflow-hidden mb-12 shadow-xl shadow-blue-500/20">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
                <div className="max-w-xl">
                    <p className="text-[10px] font-black text-blue-100/70 tracking-[0.2em] uppercase mb-4">Patient Learning Hub</p>
                    <h1 className="text-4xl lg:text-5xl font-black tracking-tight mb-6">Understand Your Path To Recovery</h1>
                    <p className="text-blue-50/80 font-medium leading-relaxed">
                        Explore our curated library of clinical guides, instructional videos, and AI-driven insights to help you manage your treatment protocol with confidence.
                    </p>
                </div>
                <div className="shrink-0">
                    <div className="w-32 h-32 lg:w-40 lg:h-40 bg-white/20 backdrop-blur-xl rounded-[2.5rem] flex items-center justify-center border border-white/30">
                        <GraduationCap className="w-16 lg:w-20 h-16 lg:h-20 text-white" />
                    </div>
                </div>
            </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-12">
            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${
                            activeCategory === cat 
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                            : 'bg-white text-slate-500 border border-slate-200 hover:border-blue-300'
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>
            <div className="relative w-full lg:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input 
                    placeholder="Search guides..." 
                    className="pl-11 h-11 bg-white border-slate-200 rounded-2xl shadow-sm text-sm"
                />
            </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <ContentCard 
                type="video" 
                tag="Recovery" 
                duration="4:20 MIN" 
                title="Post-Surgical Oral Hygiene" 
                subtitle="Expert guide on maintaining health immediately after clinic procedures."
            />
            <ContentCard 
                type="article" 
                tag="Nutrition" 
                duration="8 MIN READ" 
                title="Protocol Approved Diets" 
                subtitle="Maximum nutrient absorption during tissue regeneration phases."
            />
            <ContentCard 
                type="guide" 
                tag="AI Tech" 
                duration="5 MIN READ" 
                title="How AI Estimates Costs" 
                subtitle="Demystifying the neural models behind your treatment planning."
            />
            <ContentCard 
                type="video" 
                tag="Oral Health" 
                duration="12:00 MIN" 
                title="Mastering Mouth Exercises" 
                subtitle="Advanced techniques for physiotherapy and functional recovery."
            />
            <ContentCard 
                type="article" 
                tag="Recovery" 
                duration="6 MIN READ" 
                title="Managing Habit Streaks" 
                subtitle="Scientific approaches to tobacco cessation and medication compliance."
            />
             <ContentCard 
                type="video" 
                tag="Oral Health" 
                duration="12:00 MIN" 
                title="Advanced 3D Mapping" 
                subtitle="Visualize your clinical data in high-fidelity 3D environments."
            />
        </div>
      </div>
    </div>
  )
}

export default PatientHub
