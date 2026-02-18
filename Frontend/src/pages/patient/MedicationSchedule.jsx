import React, { useState } from 'react'
import { Calendar, Clock, Pill, Trash2, CheckCircle2, Plus, ChevronLeft, ChevronRight, BellRing } from 'lucide-react'
import { motion } from 'framer-motion'
import BackgroundOrbs from '@/components/BackgroundOrbs'
import { Button } from '@/components/ui/button'
import { useMedications } from '@/hooks/useMedications'
import { useHealthTrackers } from '@/hooks/useHealthTrackers'

const MedicationItem = ({ time, name, dose, status, onLog, onDelete }) => (
  <div className={`p-6 rounded-[2rem] border transition-all ${
    status === 'taken' ? 'bg-green-50/50 border-green-100 opacity-70' : 'bg-white border-slate-100 shadow-sm'
  }`}>
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-6">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
            status === 'taken' ? 'bg-green-500 text-white' : 'bg-blue-50 text-blue-600'
        }`}>
            {status === 'taken' ? <CheckCircle2 className="w-8 h-8" /> : <Pill className="w-8 h-8" />}
        </div>
        <div>
            <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-widest border border-blue-100">
                    {time || 'Scheduled'}
                </span>
                {status !== 'taken' && (
                    <span className="flex items-center gap-1 text-[10px] font-black text-amber-600 animate-pulse">
                        <BellRing className="w-3 h-3" /> PENDING
                    </span>
                )}
            </div>
            <h3 className={`text-xl font-black tracking-tight uppercase ${status === 'taken' ? 'text-slate-400' : 'text-slate-900'}`}>
                {name}
            </h3>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{dose}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        {status !== 'taken' && (
            <Button 
                onClick={onLog}
                className="rounded-xl h-12 px-6 bg-blue-600 hover:bg-blue-700 font-black shadow-lg shadow-blue-600/20"
            >
                Log Intake
            </Button>
        )}
        <button 
            onClick={onDelete}
            className="p-3 text-slate-300 hover:text-red-500 transition-colors"
        >
            <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  </div>
)

const MedicationSchedule = () => {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const { medications, isLoading, logIntake, deleteMedication, addMedication } = useMedications()
  const { analytics } = useHealthTrackers()

  const handleAddDummy = () => {
      const name = prompt("Medication Name:")
      if (name) {
          addMedication({
              name,
              dosage: "10mg",
              frequency: "Daily",
              start_date: new Date().toISOString().split('T')[0],
              scheduled_time: "09:00:00"
          })
      }
  }

  if (isLoading) {
      return <div className="h-screen bg-slate-50 flex items-center justify-center font-black text-blue-600 animate-pulse tracking-widest uppercase text-sm">Synchronizing Dose Nodes...</div>
  }

  return (
    <div className="min-h-screen bg-slate-50 relative pb-20">
      <BackgroundOrbs />
      
      <div className="max-w-4xl mx-auto px-6 pt-10 relative z-10">
        <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100">
                    <Calendar className="w-7 h-7 text-blue-600" />
                </div>
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Medication Log</h1>
                    <p className="text-slate-500 font-medium text-sm">Dosing schedule & historical compliance.</p>
                </div>
            </div>
            <Button 
                onClick={handleAddDummy}
                className="rounded-2xl h-12 px-8 bg-blue-600 hover:bg-blue-700 font-bold shadow-lg shadow-blue-600/20"
            >
                <Plus className="w-5 h-5 mr-2" /> Add Medication
            </Button>
        </header>

        {/* Date Selector */}
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-6 mb-10 flex items-center justify-between">
            <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="flex flex-col items-center">
                <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-1">Current Sync</p>
                <h2 className="text-lg font-black text-slate-900 uppercase">
                    {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </h2>
            </div>
            <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                <ChevronRight className="w-6 h-6" />
            </button>
        </div>

        {/* Schedule List */}
        <section className="space-y-6">
            <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-4">Daily Dosing Nodes</h2>
            
            {medications.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[3rem] border border-slate-50 text-slate-400 italic font-medium">
                    No medications synchronized for this cycle.
                </div>
            ) : (
                medications.map((med) => {
                    const todayLog = med.logs?.find(l => l.log_date === new Date().toISOString().split('T')[0])
                    const status = todayLog?.status || 'pending'

                    return (
                        <MedicationItem 
                            key={med.id}
                            time={med.scheduled_time}
                            name={med.name}
                            dose={`${med.dosage} (${med.frequency})`}
                            status={status}
                            onLog={() => logIntake(med.id)}
                            onDelete={() => deleteMedication(med.id)}
                        />
                    )
                })
            )}
        </section>

        <div className="mt-12 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 flex items-center justify-between">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                    <h3 className="text-sm font-black text-slate-900 uppercase">Compliance Streak</h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                        {analytics?.medication_compliance?.current_streak || 0} Consecutive Units Synchronized
                    </p>
                </div>
            </div>
            <div className="text-right">
                <p className="text-2xl font-black text-blue-600">{analytics?.medication_compliance?.completion_rate || 0}%</p>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Global Score</p>
            </div>
        </div>
      </div>
    </div>
  )
}

export default MedicationSchedule
