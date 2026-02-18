import React, { useState } from 'react'
import { 
    User, MapPin, Calendar, Activity, 
    Mail, Phone, Shield, Edit3, LogOut,
    Map as MapIcon, Globe, FileText,
    CheckCircle2, AlertCircle, Stethoscope,
    Building2, Star, Clock, CreditCard, CircleDollarSign,
    Sparkles, ShieldCheck, Award, Loader2,
    Briefcase, Fingerprint, MapPinOff
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { useDentistProfile } from '@/hooks/useDentistProfile'

const ProfileField = ({ label, value, icon: Icon, fullWidth = false }) => (
    <div className={`group flex flex-col gap-2 p-5 bg-white/60 backdrop-blur-sm border border-slate-200/60 rounded-2xl hover:border-teal-400/50 hover:bg-white/90 transition-all duration-300 shadow-sm hover:shadow-md ${fullWidth ? 'col-span-1 md:col-span-2' : ''}`}>
        <div className="flex items-center gap-2.5 mb-1.5">
            <div className="p-2 bg-gradient-to-br from-teal-50 to-emerald-50 text-teal-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <Icon className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-[0.15em]">{label}</span>
        </div>
        <p className="text-[15px] font-bold text-slate-700 truncate pl-1 selection:bg-teal-100">
            {value || <span className="text-slate-300 italic font-normal">Not provided</span>}
        </p>
    </div>
)

const DentistProfilePage = () => {
    const navigate = useNavigate()
    const { user, logout } = useAuth()
    const { profileData, settings, loading } = useDentistProfile(user?.id)
    
    // Merge auth user with fetched profile data
    const dentist = { ...user, ...profileData }
    
    // Status check
    const isProfileComplete = dentist?.clinic_name && dentist?.clinic_address; 
    
    const handleLogout = () => {
        logout()
        navigate('/')
    }

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
                <div className="relative">
                    <div className="w-16 h-16 border-4 border-cyan-100 border-t-cyan-600 rounded-full animate-spin"></div>
                    <Stethoscope className="w-6 h-6 text-cyan-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <p className="mt-6 text-[10px] font-black text-slate-400 tracking-[0.3em] uppercase animate-pulse">Synchronizing Records...</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50 relative pb-24 font-sans selection:bg-cyan-100 selection:text-cyan-900 overflow-x-hidden">
             {/* Subtle Grid Pattern (Matching Patient Design) */}
             <div className="fixed inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none z-0"></div>
             <div className="fixed top-[-10%] right-[-10%] w-[500px] h-[500px] bg-cyan-200/20 blur-[120px] rounded-full pointer-events-none z-0"></div>
             <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:32px_32px] z-0"></div>

            {/* 1. Professional Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                     {/* Logo Brand */}
                     <div className="flex items-center gap-2.5 group cursor-pointer" onClick={() => navigate('/dashboard/clinician')}>
                        <div className="w-9 h-9 bg-gradient-to-br from-cyan-600 to-cyan-400 rounded-xl shadow-lg shadow-cyan-500/20 flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-white" strokeWidth={2} />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-lg font-black tracking-tight text-slate-900 leading-tight">
                                Prosto<span className="text-cyan-600">Calc</span>
                            </span>
                            <div className="flex items-center gap-1.5 leading-none">
                                <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Provider Hub</span>
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                            </div>
                        </div>
                     </div>

                     {/* Right Actions */}
                     <div className="flex items-center gap-3">
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => navigate('/dashboard/clinician')} 
                            className="font-bold text-slate-600 hover:text-cyan-600 hover:bg-cyan-50 hidden sm:flex"
                        >
                            Dashboard
                        </Button>
                        <div className="w-px h-5 bg-slate-200 hidden sm:block"></div>
                        <Button 
                            onClick={handleLogout}
                            variant="ghost"
                            size="sm"
                            className="font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 gap-2"
                        >
                            <LogOut className="w-4 h-4" />
                            <span className="hidden sm:inline">Sign Out</span>
                        </Button>
                     </div>
                </div>
            </header>

            {/* 2. Main Content Grid */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 relative z-10 animate-in fade-in slide-in-from-bottom-5 duration-700">

                {/* Hero Profile Card */}
                <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl shadow-slate-200/40 mb-10 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-cyan-50/30 opacity-100"></div>
                    <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                        <Stethoscope className="w-64 h-64 text-cyan-900 rotate-12 transform translate-x-12 -translate-y-12" />
                    </div>
                    
                    <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
                        {/* Avatar Showcase */}
                        <div className="flex-shrink-0 relative">
                            <div className="w-32 h-32 rounded-3xl bg-white p-1.5 shadow-2xl shadow-cyan-900/5 rotate-[-3deg] group-hover:rotate-0 transition-transform duration-500 ease-out">
                                <div className="w-full h-full rounded-2xl bg-gradient-to-br from-cyan-600 to-indigo-600 flex items-center justify-center text-5xl font-black text-white shadow-inner relative overflow-hidden">
                                     {dentist?.full_name?.charAt(0) || "D"}
                                </div>
                            </div>
                            <div className="absolute -bottom-3 -right-3">
                                <div className="bg-cyan-500 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg border-2 border-white flex items-center gap-1.5">
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    VERIFIED
                                </div>
                            </div>
                        </div>

                        {/* Professional Info Column */}
                        <div className="flex-1 text-center md:text-left space-y-4 pt-2">
                            <div>
                                <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight mb-3">
                                    {dentist?.full_name || "Clinician Professional"}
                                </h1>
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-sm font-medium">
                                    <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full border border-slate-200 flex items-center gap-2">
                                        <Mail className="w-3.5 h-3.5" /> {dentist?.email}
                                    </span>
                                    {dentist?.specialization && (
                                        <span className="bg-cyan-50 text-cyan-700 px-3 py-1 rounded-full border border-cyan-100 flex items-center gap-2 font-bold uppercase text-[10px] tracking-wider">
                                            {dentist.specialization}
                                        </span>
                                    )}
                                </div>
                            </div>

                             <div className="flex flex-wrap items-center justify-center md:justify-start gap-10 pt-2">
                                 <div className="text-center md:text-left">
                                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Certification</p>
                                     <div className="flex items-center gap-1.5 text-cyan-600 font-bold text-sm italic">
                                         <Award className="w-4 h-4" /> Professional Board
                                     </div>
                                 </div>
                                 <div className="w-px h-8 bg-slate-200 hidden md:block"></div>
                                 <div className="text-center md:text-left">
                                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Experience</p>
                                     <div className="flex items-center gap-1.5 text-slate-700 font-bold text-sm">
                                         <Clock className="w-4 h-4 text-cyan-500" /> {dentist?.experience_years || 0} Years Experience
                                     </div>
                                 </div>
                             </div>
                        </div>

                        {/* Tactical Actions */}
                        <div className="flex flex-col gap-3">
                             <Button 
                                onClick={() => navigate('/dentist/profile/edit')}
                                className="h-12 px-8 bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-xl shadow-slate-900/10 hover:shadow-2xl transition-all active:scale-95 gap-2 font-bold"
                            >
                                <Edit3 className="w-4 h-4" />
                                Edit Settings
                            </Button>
                        </div>
                    </div>
                </div>


                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Columns: Stats & Availability */}
                    <div className="space-y-6">
                        {/* Clinical Availability Board */}
                        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative overflow-hidden group/board">
                             <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none group-hover/board:scale-110 transition-transform">
                                <Activity className="w-16 h-16 text-cyan-600" />
                             </div>
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">System Status</h3>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between p-3 bg-cyan-50 rounded-xl border border-cyan-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-600">
                                            <ShieldCheck className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-cyan-900">Operational</p>
                                            <p className="text-[10px] text-cyan-700 font-bold uppercase tracking-widest">Active System</p>
                                        </div>
                                    </div>
                                    <CheckCircle2 className="w-5 h-5 text-cyan-500" />
                                </div>

                                {/* Operational Logic Summary */}
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                                     <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Visibility</span>
                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest ${settings?.visible_to_patients ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                                            {settings?.visible_to_patients ? 'Public' : 'Hidden'}
                                        </span>
                                     </div>
                                     <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Requests</span>
                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest ${settings?.accept_patient_requests ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-500'}`}>
                                            {settings?.accept_patient_requests ? 'Open' : 'Off'}
                                        </span>
                                     </div>
                                     <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mode</span>
                                        <span className="text-[10px] font-black text-cyan-600 uppercase tracking-widest">
                                            {settings?.consultation_mode === 'FULL' ? 'Comprehensive' : 'Internal'}
                                        </span>
                                     </div>
                                </div>
                                
                                {!isProfileComplete && (
                                    <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl border border-amber-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                                                <AlertCircle className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-amber-900">Setup Required</p>
                                                <p className="text-[10px] text-amber-700 font-bold uppercase tracking-widest">Profile incomplete</p>
                                            </div>
                                        </div>
                                        <Button variant="link" size="sm" className="text-amber-700 px-0 h-auto text-[10px] font-black tracking-widest uppercase" onClick={() => navigate('/dentist/profile/edit')}>
                                            GO
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Location / Map Preview */}
                        <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm flex flex-col group/map">
                           <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                    <Globe className="w-3.5 h-3.5 text-cyan-500" /> Practice Point
                                </h3>
                                <div className="text-[10px] font-mono font-bold text-cyan-600/70 bg-white px-2 py-1 rounded border border-slate-100">
                                    {parseFloat(dentist?.latitude || 0).toFixed(4)}, {parseFloat(dentist?.longitude || 0).toFixed(4)}
                                </div>
                           </div>
                           <div className="bg-slate-100 h-64 relative overflow-hidden z-0">
                                {(dentist?.latitude && dentist?.longitude && (parseFloat(dentist.latitude) !== 0 || parseFloat(dentist.longitude) !== 0)) ? (
                                    <div className="w-full h-full relative cursor-crosshair">
                                        <iframe 
                                            width="100%" 
                                            height="100%" 
                                            frameBorder="0" 
                                            scrolling="no" 
                                            marginHeight="0" 
                                            marginWidth="0" 
                                            src={`https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(dentist.longitude) - 0.002}%2C${parseFloat(dentist.latitude) - 0.002}%2C${parseFloat(dentist.longitude) + 0.002}%2C${parseFloat(dentist.latitude) + 0.002}&layer=mapnik&marker=${dentist.latitude}%2C${dentist.longitude}`} 
                                            className="w-full h-full grayscale-[0.2] contrast-[1.1]"
                                        />
                                    </div>
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 relative">
                                        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] pointer-events-none"></div>
                                        <MapPinOff className="w-8 h-8 text-slate-300 mb-2" />
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Position Not Calibrated</p>
                                    </div>
                                )}
                           </div>
                           <div className="p-4 bg-white text-[11px] text-slate-600 font-bold border-t border-slate-100 italic">
                                {dentist?.clinic_address ? (
                                    <div className="flex items-start gap-2">
                                        <MapIcon className="w-3.5 h-3.5 text-cyan-500 mt-0.5 flex-shrink-0" />
                                        <span>{dentist.clinic_address} {dentist?.clinic_city && `[${dentist.clinic_city}]`}</span>
                                    </div>
                                ) : (
                                    <span className="text-slate-400">No physical location artifacts.</span>
                                )}
                           </div>
                        </div>
                    </div>

                    {/* Right Intelligence: Records & Data Architecture */}
                    <div className="lg:col-span-2 space-y-8">
                        
                        {/* 1. Professional Repository */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                                <h2 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 uppercase tracking-wide">
                                    <Fingerprint className="w-4 h-4 text-cyan-500" />
                                    Clinical Repository
                                </h2>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <ProfileField label="Identity Signature" value={dentist?.full_name} icon={User} />
                                <ProfileField label="Registry Serial" value={dentist?.license_number} icon={CreditCard} />
                                <ProfileField label="Specialization" value={dentist?.specialization} icon={Star} />
                                <ProfileField label="Seniority" value={dentist?.experience_years && `${dentist.experience_years} Linear Years`} icon={Clock} />
                            </div>
                        </div>

                        {/* 2. Infrastructure Assets */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                                <h2 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 uppercase tracking-wide">
                                    <Building2 className="w-4 h-4 text-cyan-600" />
                                    Clinic Infrastructure
                                </h2>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <ProfileField label="Clinical Branding" value={dentist?.clinic_name} icon={Building2} fullWidth />
                                <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl hover:border-cyan-100 transition-colors">
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <div className="p-1.5 bg-cyan-100 text-cyan-600 rounded-lg">
                                            <CircleDollarSign className="w-3.5 h-3.5" />
                                        </div>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Valuation</span>
                                    </div>
                                    <p className="text-2xl font-black text-slate-800">
                                        {dentist?.consultation_fee ? `₹${dentist.consultation_fee}` : <span className="text-slate-300 italic text-sm font-normal">Not Declared</span>}
                                    </p>
                                </div>
                                <ProfileField label="Communications" value={dentist?.clinic_phone} icon={Phone} />
                                <ProfileField label="Deployment Point" value={dentist?.clinic_address} icon={MapPin} fullWidth />
                                <ProfileField label="City Jurisdiction" value={dentist?.clinic_city} icon={MapIcon} />
                            </div>
                        </div>

                    </div>
                </div>
            </main>

            {/* Hint Box (Matching Patient Design Style but fixed) */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 hidden md:block">
                <div className="bg-slate-900 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-6 group">
                   <div className="flex items-center gap-2 group cursor-pointer" onClick={() => navigate('/dashboard/clinician')}>
                       <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                           <Activity className="w-4 h-4" />
                       </div>
                       <span className="text-[10px] font-black text-white/60 tracking-widest uppercase hover:text-white transition-colors">Console</span>
                   </div>
                   <div className="w-px h-4 bg-white/10"></div>
                   <div className="flex items-center gap-2 group cursor-pointer" onClick={() => navigate('/dentist/profile/edit')}>
                       <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/50">
                           <Edit3 className="w-4 h-4" />
                       </div>
                       <span className="text-[10px] font-black text-white/40 tracking-widest uppercase hover:text-white transition-colors">Modify</span>
                   </div>
                </div>
            </div>
        </div>
    )
}

export default DentistProfilePage
