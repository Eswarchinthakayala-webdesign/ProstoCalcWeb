import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Bell, 
  Settings, 
  Plus, 
  Users, 
  FileText, 
  Calendar, 
  Activity, 
  Search, 
  ChevronRight,
  ShieldCheck,
  Sparkles,
  LayoutDashboard,
  ClipboardList,
  IndianRupee,
  History,
  LogOut,
  MoreVertical,
  Filter,
  ArrowUpRight,
  BrainCircuit
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import api from '@/services/api'
import BackgroundOrbs from '@/components/BackgroundOrbs'
import { useAuth } from '@/context/AuthContext'
import { Link } from 'react-router-dom'

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
      active 
        ? 'bg-teal-600 text-white shadow-lg shadow-teal-600/20' 
        : 'text-slate-500 hover:bg-slate-100'
    }`}
  >
    <Icon className={`w-5 h-5 ${active ? 'text-white' : 'text-slate-400 group-hover:text-teal-600'}`} />
    <span className="font-semibold text-sm">{label}</span>
  </button>
)

const WebStatCard = ({ title, value, subtext, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-2xl bg-${color}-50`}>
        <Icon className={`w-6 h-6 text-${color}-600`} />
      </div>
      <div className="flex items-center gap-1 text-green-500 bg-green-50 px-2 py-0.5 rounded-full">
        <ArrowUpRight className="w-3 h-3" />
        <span className="text-[10px] font-bold">12%</span>
      </div>
    </div>
    <h3 className="text-2xl font-black text-slate-900 mb-1">{value}</h3>
    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{title}</p>
    <p className="text-[10px] text-slate-400 mt-2 font-medium">{subtext}</p>
  </div>
)

const ClinicianDashboard = () => {
  const { user, logout } = useAuth()
  const [patients, setPatients] = useState([])
  const [appointments, setAppointments] = useState([])
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    aiDiagnostics: 0,
    revenue: 0
  })
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('Overview')

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        const today = new Date().toISOString().split('T')[0]
        
        // 1. Fetch Patients
        const patientsRes = await api.get('/list_patients')
        const patientData = Array.isArray(patientsRes.data) ? patientsRes.data : []
        setPatients(patientData)

        // 2. Fetch Today's Appointments
        const appointmentsRes = await api.get(`/get_dentist_schedule?dentist_id=${user.id}&date=${today}`)
        const todayApps = appointmentsRes.data?.data?.appointments || []
        setAppointments(todayApps)

        // 3. Fetch AI Logs for Diagnostics and Revenue (Simulated Revenue from estimations or plans)
        const aiLogsRes = await api.get(`/get_ai_cost_logs?dentist_id=${user.id}`)
        const aiLogs = aiLogsRes.data?.data || []
        
        // Calculate Revenue from AI logs for demo purposes (real system would use billing/payments)
        const totalRevenue = aiLogs.reduce((sum, log) => sum + (parseFloat(log.total_estimated_cost) || 0), 0)

        setStats({
          totalPatients: patientData.length,
          todayAppointments: todayApps.length,
          aiDiagnostics: aiLogs.length,
          revenue: totalRevenue
        })

      } catch (error) {
        console.error("Dashboard Fetch Error:", error)
        toast.error("Failed to synchronize practice data")
      } finally {
        setIsLoading(false)
      }
    }

    if (user?.id) fetchData()
  }, [user?.id])

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans selection:bg-teal-100">
      <BackgroundOrbs />
      
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden lg:flex flex-col fixed inset-y-0 z-50 p-6">
        <div className="flex items-center gap-2.5 mb-10 px-2">
          <div className="w-9 h-9 bg-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-teal-600/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-black text-slate-900 tracking-tight">Prosto<span className="text-teal-600">Calc</span></span>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem icon={LayoutDashboard} label="Overview" active={activeTab === 'Overview'} onClick={() => setActiveTab('Overview')} />
          <Link to="/dashboard/clinician/ai-chat" className="block outline-none">
            <SidebarItem icon={BrainCircuit} label="AI Advisor" />
          </Link>
          <SidebarItem icon={Users} label="Patients" active={activeTab === 'Patients'} onClick={() => setActiveTab('Patients')} />
          <SidebarItem icon={Calendar} label="Schedule" active={activeTab === 'Schedule'} onClick={() => setActiveTab('Schedule')} />
          <SidebarItem icon={ClipboardList} label="Requests" active={activeTab === 'Requests'} onClick={() => setActiveTab('Requests')} />
          <SidebarItem icon={IndianRupee} label="Estimates" active={activeTab === 'Estimates'} onClick={() => setActiveTab('Estimates')} />
          <SidebarItem icon={Activity} label="Analytics" active={activeTab === 'Analytics'} onClick={() => setActiveTab('Analytics')} />
        </nav>

        <div className="pt-6 border-t border-slate-100 space-y-2">
          <Link to="/dentist/profile/edit" className="block outline-none">
             <SidebarItem icon={Settings} label="Settings" />
          </Link>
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
        {/* Top bar */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Clinical Dashboard</h1>
            <p className="text-slate-500 font-medium text-sm mt-1">Practice Management & Patient Analytics</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input 
                className="pl-10 h-11 bg-white border-slate-200 rounded-xl focus:ring-teal-500 ring-offset-0 text-sm" 
                placeholder="Search global records..." 
              />
            </div>
            <button className="w-11 h-11 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:border-teal-300 transition-all relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </button>
            <Link to="/dentist/profile" className="flex items-center gap-3 pl-2 hover:opacity-80 transition-opacity">
               <div className="text-right hidden sm:block">
                  <p className="text-sm font-black text-slate-900 leading-none">Dr. {user?.full_name?.split(' ')[0]}</p>
                  <p className="text-[10px] font-bold text-teal-600 uppercase tracking-widest mt-1">Verified Surgeon</p>
               </div>
               <div className="w-11 h-11 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-full shadow-lg border-2 border-white flex items-center justify-center text-white font-black">
                {user?.full_name?.charAt(0)}
               </div>
            </Link>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
          <WebStatCard title="Total Patients" value={stats.totalPatients} subtext="+48 joined this month" icon={Users} color="teal" />
          <WebStatCard title="Today's Appointments" value={stats.todayAppointments} subtext="3 priority consultations" icon={Calendar} color="blue" />
          <WebStatCard title="AI Diagnostics" value={stats.aiDiagnostics} subtext="98% confidence rate" icon={Sparkles} color="purple" />
          <WebStatCard title="Estimated Revenue" value={`₹ ${(stats.revenue / 1000).toFixed(1)}K`} subtext="+15.2% from last month" icon={IndianRupee} color="cyan" />
        </div>

        {/* Main Sections */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Patient Table Area */}
          <div className="xl:col-span-2 space-y-6">
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">Recent Patients</h2>
                  <p className="text-xs font-semibold text-slate-400 mt-0.5">Clinical records from last 24 hours</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="rounded-lg h-9 border-slate-200 text-slate-600 font-bold px-3">
                    <Filter className="w-4 h-4 mr-2" /> Filter
                  </Button>
                  <Button size="sm" className="rounded-lg h-9 bg-teal-600 hover:bg-teal-700 font-bold px-3">
                    <Plus className="w-4 h-4 mr-2" /> New Case
                  </Button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/50">
                      <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider">Patient Name</th>
                      <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider">Clinical Phase</th>
                      <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {isLoading ? (
                      <tr><td colSpan="4" className="text-center py-20 text-slate-400 font-medium italic">Synchronizing patient nodes...</td></tr>
                    ) : patients.length === 0 ? (
                      <tr><td colSpan="4" className="text-center py-20 text-slate-400 font-medium">No patients found in your practice.</td></tr>
                    ) : (
                      patients.map((patient, i) => (
                        <tr key={patient.id || i} className="hover:bg-slate-50/50 group transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                               <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-black text-sm uppercase">
                                  {patient.full_name?.charAt(0)}
                               </div>
                               <div>
                                  <p className="text-sm font-black text-slate-900 leading-none">{patient.full_name}</p>
                                  <p className="text-xs text-slate-400 mt-1">{patient.email}</p>
                               </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2.5 py-1 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-full border border-green-100">
                              Active
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm font-bold text-slate-600">Diagnosis Phase</p>
                          </td>
                          <td className="px-6 py-4 text-right">
                             <button className="p-2 text-slate-300 hover:text-teal-600 transition-colors">
                               <MoreVertical className="w-5 h-5" />
                             </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="p-4 bg-slate-50/50 border-t border-slate-50 flex justify-center">
                 <button className="text-xs font-black text-teal-600 uppercase tracking-widest hover:text-teal-700">View Global Patient Directory</button>
              </div>
            </div>
          </div>

          {/* Right Panel: Schedule & Actions */}
          <div className="space-y-8">
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6">
              <h2 className="text-xl font-black text-slate-900 tracking-tight mb-6">Today's Timeline</h2>
              <div className="space-y-6">
                 {appointments.length === 0 ? (
                    <p className="text-xs text-slate-400 font-medium italic py-4 text-center">No appointments scheduled for today.</p>
                 ) : (
                    appointments.map((app, i) => (
                        <div key={app.id || i} className="flex gap-4 relative">
                            {i !== appointments.length - 1 && <div className="absolute left-[11px] top-6 bottom-[-24px] w-px bg-slate-100" />}
                            <div className={`w-6 h-6 rounded-full border-4 border-white shadow-sm flex-shrink-0 z-10 ${app.visit_status === 'arrived' ? 'bg-teal-500' : 'bg-slate-200'}`} />
                            <div>
                               <p className="text-[10px] font-black text-teal-600 uppercase tracking-[0.2em] mb-1">{app.scheduled_time || '09:00 AM'}</p>
                               <p className="text-sm font-black text-slate-900">{app.visit_type || 'Clinical Visit'}</p>
                               <p className="text-xs text-slate-400 font-medium">Patient: {app.patient_name || 'Anonymous'}</p>
                            </div>
                        </div>
                    ))
                 )}
              </div>
              <Button variant="ghost" className="w-full mt-8 text-teal-600 font-black text-xs uppercase tracking-[0.2em] hover:bg-teal-50">View Full Schedule</Button>
            </div>

            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2rem] p-8 text-white relative overflow-hidden group shadow-2xl">
               <div className="absolute -top-10 -right-10 w-40 h-40 bg-teal-500/20 rounded-full blur-3xl group-hover:bg-teal-500/30 transition-all duration-700" />
               <div className="relative z-10 flex flex-col h-full">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-md border border-white/10">
                    <Sparkles className="w-6 h-6 text-teal-400" />
                  </div>
                  <h3 className="text-xl font-black mb-2">Neural Engine v4.0</h3>
                  <p className="text-slate-400 text-sm font-medium leading-relaxed mb-8">Access advanced prosthetic predictive models and 3D simulation tools.</p>
                  <Link to="/dashboard/clinician/ai-chat">
                    <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white font-black rounded-xl h-12 shadow-lg shadow-teal-600/30 border-none mt-auto">
                      Activate Advisory
                    </Button>
                  </Link>
               </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default ClinicianDashboard
