import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Bell, 
  MapPin, 
  Activity, 
  Calendar, 
  Sparkles, 
  LayoutDashboard,
  ClipboardList,
  History,
  Home,
  User,
  ShieldCheck,
  ChevronRight,
  LineChart,
  BookOpen,
  CalendarDays,
  Dumbbell,
  LogOut,
  Settings,
  Stethoscope,
  Clock,
  Briefcase,
  FileSearch,
  ArrowUpRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import api from '@/services/api'
import BackgroundOrbs from '@/components/BackgroundOrbs'
import { useAuth } from '@/context/AuthContext'
import { useNavigate } from 'react-router-dom'

const WebSidebarItem = ({ icon: Icon, label, active, onClick, color = 'blue' }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
      active 
        ? `bg-${color}-600 text-white shadow-lg shadow-${color}-600/20` 
        : 'text-slate-500 hover:bg-slate-100'
    }`}
  >
    <Icon className={`w-5 h-5 ${active ? 'text-white' : `text-slate-400 group-hover:text-${color}-600`}`} />
    <span className="font-semibold text-sm">{label}</span>
  </button>
)

const PatientDashboard = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [medicalData, setMedicalData] = useState({
    appointments: [],
    streak: null,
    activePlan: null,
    careTeam: []
  })
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('Overview')

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        setIsLoading(true)
        
        // 1. Fetch Appointments & Requests
        const appointmentsRes = await api.get(`/get_consultation_requests?role=PATIENT&id=${user.id}`)
        const allRequests = appointmentsRes.data?.data || []
        const upcoming = allRequests.filter(r => r.status === 'APPROVED' || r.status === 'PENDING')
        
        // 2. Fetch Streak Analytics
        const streakRes = await api.get(`/get_streak_analytics?patient_id=${user.id}`)
        const streakData = streakRes.data?.data || {}

        // 3. Get progress from the latest active plan
        let activePlan = null
        if (allRequests.length > 0) {
            const latestRequest = allRequests[0]
            const planRes = await api.get(`/get_treatment_plan?request_id=${latestRequest.id}`)
            if (planRes.data?.status === 'success') {
                activePlan = planRes.data.data
            }
        }

        // 4. Build Care Team (Uniq dentists from requests)
        const dentists = []
        const seen = new Set()
        allRequests.forEach(r => {
            if (r.dentist_id && !seen.has(r.dentist_id)) {
                seen.add(r.dentist_id)
                dentists.push({
                    id: r.dentist_id,
                    name: r.dentist_name,
                    clinic: r.clinic_name,
                    role: 'Primary Surgeon'
                })
            }
        })

        setMedicalData({
          appointments: upcoming,
          streak: streakData,
          activePlan: activePlan,
          careTeam: dentists
        })

      } catch (error) {
        console.error("Patient Dashboard Error:", error)
        toast.error("Failed to sync your medical portal")
      } finally {
        setIsLoading(false)
      }
    }

    if (user?.id) fetchPatientData()
  }, [user?.id])

  // Progress Calculation Helper
  const getProgress = () => {
    if (!medicalData.activePlan) return 0
    const status = medicalData.activePlan.visit_status
    if (status === 'visited' || status === 'COMPLETED') return 100
    if (status === 'in_progress') return 60
    if (status === 'arrived') return 30
    return 15 // Initial
  }

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans selection:bg-blue-100">
      <BackgroundOrbs />
      
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden lg:flex flex-col fixed inset-y-0 z-50 p-6">
        <div className="flex items-center gap-2.5 mb-10 px-2 cursor-pointer" onClick={() => navigate('/dashboard/patient')}>
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-black text-slate-900 tracking-tight">Prosto<span className="text-blue-600">Calc</span></span>
        </div>

        <nav className="flex-1 space-y-2">
          <WebSidebarItem icon={LayoutDashboard} label="Overview" active={activeTab === 'Overview'} onClick={() => navigate('/dashboard/patient')} />
          <WebSidebarItem icon={Briefcase} label="Medical Journey" active={activeTab === 'Journey'} onClick={() => navigate('/patient/journey')} />
          <WebSidebarItem icon={FileSearch} label="Clinic Radar" active={activeTab === 'Radar'} onClick={() => navigate('/patient/radar')} />
          <WebSidebarItem icon={CalendarDays} label="Medication" active={activeTab === 'Medication'} onClick={() => navigate('/patient/medication')} />
          <WebSidebarItem icon={Dumbbell} label="Therapy Plan" active={activeTab === 'Therapy'} onClick={() => navigate('/patient/therapy')} />
          <WebSidebarItem icon={LineChart} label="Health Trackers" active={activeTab === 'Trackers'} onClick={() => navigate('/patient/trackers')} />
          <WebSidebarItem icon={BookOpen} label="Learning Hub" active={activeTab === 'Hub'} onClick={() => navigate('/patient/hub')} />
        </nav>

        <div className="pt-6 border-t border-slate-100 space-y-2">
          <WebSidebarItem icon={User} label="Clinical Profile" onClick={() => navigate('/patient/profile')} />
          <WebSidebarItem icon={Settings} label="Portal Settings" onClick={() => {}} />
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-all font-semibold text-sm"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-8 relative z-10 w-full">
        {/* Top Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Personal Care Portal</h1>
            <p className="text-slate-500 font-medium text-sm mt-1">Monitoring your clinical protocol & treatment progress</p>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4 border-r border-slate-200 pr-6 mr-2">
               <div className="text-right hidden sm:block">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Clinical Status</p>
                  <p className="text-sm font-black text-green-600 flex items-center justify-end gap-1.5 leading-none">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Protocol Active
                  </p>
               </div>
               <button className="w-11 h-11 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:border-blue-300 transition-all relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
              </button>
            </div>
            
            <div className="flex items-center gap-3">
               <div className="text-right hidden sm:block">
                  <p className="text-sm font-black text-slate-900 leading-none">{user?.full_name?.split(' ')[0]}</p>
                  <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-1">Verified Patient</p>
               </div>
               <div className="w-11 h-11 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-full shadow-lg border-2 border-white flex items-center justify-center text-white font-black">
                {user?.full_name?.charAt(0)}
               </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
            
            {/* Left Column: Progress & Journey */}
            <div className="xl:col-span-3 space-y-8">
                
                {/* Hero Status Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm col-span-1 md:col-span-2 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-blue-500/10 transition-all duration-700" />
                        <div className="relative z-10 flex flex-col h-full">
                            <div className="flex items-center justify-between mb-8">
                                <div className="p-3 bg-blue-50 rounded-2xl">
                                    <Stethoscope className="w-6 h-6 text-blue-600" />
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Milestone</p>
                                    <p className="text-lg font-black text-slate-900">
                                        {medicalData.activePlan?.visit_status?.toUpperCase() || 'DIAGNOSIS & ANALYSIS'}
                                    </p>
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="flex justify-between items-end">
                                    <p className="text-sm font-black text-slate-900 uppercase tracking-tighter">Treatment Progress</p>
                                    <p className="text-2xl font-black text-blue-600">{getProgress()}<span className="text-sm text-slate-400">%</span></p>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                                    <motion.div 
                                      initial={{ width: 0 }}
                                      animate={{ width: `${getProgress()}%` }}
                                      transition={{ duration: 1.5, ease: "easeOut" }}
                                      className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full relative"
                                    >
                                        <div className="absolute top-0 right-0 bottom-0 w-1 bg-white/30" />
                                    </motion.div>
                                </div>
                                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest pt-1">
                                    <span>Initiation</span>
                                    <span>Active Protocol</span>
                                    <span>Recovery</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-600 to-cyan-500 p-8 rounded-[2rem] text-white shadow-xl shadow-blue-500/20 relative overflow-hidden group">
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700" />
                        <div className="relative z-10 flex flex-col h-full">
                            <ShieldCheck className="w-10 h-10 mb-6 opacity-80" />
                            <h3 className="text-xl font-black mb-2">Health Wallet</h3>
                            <p className="text-blue-50 text-sm font-medium leading-relaxed opacity-80">All results from your labs are verified and encrypted.</p>
                            <button 
                                onClick={() => navigate('/patient/profile')}
                                className="mt-auto bg-white/20 backdrop-blur-md hover:bg-white/30 transition-colors py-2.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] border border-white/20"
                            >
                                View Credentials
                            </button>
                        </div>
                    </div>
                </div>

                {/* Medical Journey / Appointments Table Section */}
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-black text-slate-900 tracking-tight">Upcoming Appointments</h2>
                            <p className="text-xs font-semibold text-slate-400 mt-0.5">Visits scheduled at clinical nodes</p>
                        </div>
                        <Button 
                            onClick={() => navigate('/patient/radar')}
                            variant="outline" className="rounded-xl border-slate-200 text-slate-600 font-bold px-5"
                        >
                            Schedule New Visit
                        </Button>
                    </div>
                    <div className="p-2">
                         {medicalData.appointments.length === 0 ? (
                            <div className="text-center py-20 text-slate-400 font-medium italic">No upcoming appointments scheduled.</div>
                         ) : (
                            medicalData.appointments.map((app, i) => (
                                <div 
                                    key={app.id || i} 
                                    onClick={() => navigate('/patient/journey')}
                                    className="flex flex-col md:flex-row md:items-center justify-between p-6 hover:bg-slate-50/50 rounded-2xl transition-colors group cursor-pointer"
                                >
                                    <div className="flex items-center gap-6">
                                        <div className="text-center px-4 border-r border-slate-100 min-w-[80px]">
                                            <p className="text-2xl font-black text-slate-900 leading-none">
                                                {app.scheduled_date ? new Date(app.scheduled_date).getDate() : '--'}
                                            </p>
                                            <p className="text-[10px] font-black text-red-500 uppercase mt-1 tracking-widest">
                                                {app.scheduled_date ? new Date(app.scheduled_date).toLocaleString('en-US', { month: 'short' }) : '---'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-900 leading-none mb-1.5">{app.request_message || 'Clinical Consultation'}</p>
                                            <p className="text-xs text-slate-400 font-bold flex items-center gap-2">
                                                <Clock className="w-3 h-3 text-blue-500" />
                                                {app.scheduled_time || 'Pending Time'} — Dr. {app.dentist_name}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-4 md:mt-0 flex items-center gap-4">
                                         <div className="text-right hidden sm:block">
                                            <p className="text-xs font-bold text-slate-700">{app.clinic_name || 'Main Clinic'}</p>
                                            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">{app.status}</p>
                                         </div>
                                         <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-300 group-hover:text-blue-600 transition-colors">
                                            <ChevronRight className="w-5 h-5" />
                                         </div>
                                    </div>
                                </div>
                            ))
                         )}
                    </div>
                    <div className="p-4 bg-slate-50/50 border-t border-slate-50 text-center">
                        <button 
                            onClick={() => navigate('/patient/journey')}
                            className="text-xs font-black text-blue-600 uppercase tracking-widest hover:text-blue-700 transition-colors"
                        >
                            View Complete History
                        </button>
                    </div>
                </div>
            </div>

            {/* Right Panel: Care Team & Quick Actions */}
            <div className="space-y-8">
                {/* Statistics Cards */}
                <div className="space-y-4">
                     <div 
                        onClick={() => navigate('/patient/trackers')}
                        className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm cursor-pointer hover:border-blue-300 transition-all"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tobacco-Free Streak</p>
                            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                                <Activity className="w-4 h-4" />
                            </div>
                        </div>
                        <h4 className="text-2xl font-black text-slate-900">
                            {medicalData.streak?.tobacco_free?.current_streak || 0} Days
                        </h4>
                        <div className="flex items-center gap-1.5 mt-2">
                            <ArrowUpRight className="w-3 h-3 text-green-500" />
                            <p className="text-[10px] font-bold text-green-500">
                                Best: {medicalData.streak?.tobacco_free?.longest_streak || 0}
                            </p>
                        </div>
                     </div>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">
                    <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8">My Care Team</h3>
                    
                    <div className="space-y-8">
                        {medicalData.careTeam.length === 0 ? (
                            <p className="text-xs text-slate-400 italic">No care providers assigned yet.</p>
                        ) : (
                            medicalData.careTeam.map((dentist, i) => (
                                <div key={dentist.id || i} className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-black relative uppercase">
                                        {dentist.name?.charAt(0)}
                                        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-slate-900 leading-none mb-1">Dr. {dentist.name}</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{dentist.role}</p>
                                    </div>
                                </div>
                            ))
                        )}
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-black">
                                AI
                            </div>
                            <div>
                                <p className="text-sm font-black text-slate-900 leading-none mb-1">Neural Guide Pro</p>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Virtual Assistant</p>
                            </div>
                        </div>
                    </div>
                    
                    <Button 
                        onClick={() => navigate('/patient/ai-chat')}
                        className="w-full mt-10 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl h-12 shadow-lg shadow-blue-600/20 border-none"
                    >
                        Start Encrypted Chat
                    </Button>
                </div>

                <div className="bg-slate-900 rounded-[2rem] p-8 text-white relative overflow-hidden group shadow-2xl">
                    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl group-hover:bg-blue-500/30 transition-all duration-700" />
                    <div className="relative z-10">
                        <Sparkles className="w-10 h-10 text-blue-400 mb-6" />
                        <h4 className="text-xl font-black mb-2">Therapy AI</h4>
                        <p className="text-slate-400 text-sm font-medium leading-relaxed mb-6">Start your guided mouth exercises powered by real-time computer vision.</p>
                        <button 
                            onClick={() => navigate('/patient/therapy')}
                            className="flex items-center gap-2.5 text-blue-400 font-black text-[10px] uppercase tracking-widest hover:text-blue-300 transition-colors"
                        >
                            Initialize Program <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            </div>

        </div>
      </main>
    </div>
  )
}

export default PatientDashboard
