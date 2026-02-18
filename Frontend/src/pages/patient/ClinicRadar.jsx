import React, { useState, useEffect } from 'react'
import { MapPin, Search, ChevronRight, Star, Navigation, Phone, Info } from 'lucide-react'
import { motion } from 'framer-motion'
import BackgroundOrbs from '@/components/BackgroundOrbs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import api from '@/services/api'

const ClinicCard = ({ clinic }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden group"
  >
    <div className="h-32 bg-slate-100 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-cyan-500/20" />
      <div className="absolute bottom-3 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black text-blue-600 uppercase tracking-widest border border-white">
        {clinic.distance || '2.4 KM AWAY'}
      </div>
    </div>
    <div className="p-6">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors uppercase tracking-tight">
          {clinic.clinic_name || clinic.full_name}
        </h3>
        <div className="flex items-center gap-1 text-amber-500">
           <Star className="w-4 h-4 fill-current" />
           <span className="text-xs font-black">4.9</span>
        </div>
      </div>
      <p className="text-xs text-slate-400 font-medium flex items-center gap-2 mb-6">
        <MapPin className="w-3.5 h-3.5 text-blue-500" />
        {clinic.city || 'Downtown Medical Hub'}
      </p>
      
      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" className="rounded-xl border-slate-200 text-slate-600 font-bold text-xs h-10">
          <Info className="w-4 h-4 mr-2" /> Details
        </Button>
        <Button className="rounded-xl bg-blue-600 hover:bg-blue-700 font-bold text-xs h-10 shadow-lg shadow-blue-600/20">
          Book Now
        </Button>
      </div>
    </div>
  </motion.div>
)

const ClinicRadar = () => {
  const [clinics, setClinics] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchClinics = async () => {
      try {
        const res = await api.get('/list_dentists')
        setClinics(res.data || [])
      } catch (error) {
        console.error(error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchClinics()
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 relative pb-20">
      <BackgroundOrbs />
      
      <div className="max-w-6xl mx-auto px-6 pt-10 relative z-10">
        <header className="mb-10 text-center lg:text-left flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-[10px] font-black text-blue-600 tracking-[0.2em] uppercase mb-1">Nearby Nodes</p>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Clinic Radar</h1>
            <p className="text-slate-500 font-medium text-sm mt-2">Find verified clinical centers within your proximity.</p>
          </div>
          
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              className="pl-11 h-12 bg-white border-slate-200 rounded-2xl shadow-sm focus:ring-blue-500 ring-offset-0 text-sm" 
              placeholder="Search by city, name or treatment..." 
            />
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {isLoading ? (
            [1,2,3].map(i => (
              <div key={i} className="h-80 bg-white rounded-[2rem] border border-slate-100 animate-pulse" />
            ))
          ) : clinics.length === 0 ? (
            <div className="col-span-full text-center py-20 bg-white rounded-[2.5rem] border border-slate-100 border-dashed">
                <p className="text-slate-400 font-medium italic">No clinical nodes detected in your area.</p>
            </div>
          ) : (
            clinics.map((clinic, i) => (
              <ClinicCard key={clinic.id || i} clinic={clinic} />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default ClinicRadar
