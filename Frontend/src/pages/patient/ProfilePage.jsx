import React, { useState } from 'react'
import { 
    User, MapPin, Calendar, Activity, 
    Mail, Phone, Shield, Edit3, LogOut,
    Map as MapIcon, Globe, FileText,
    CheckCircle2, AlertCircle, Stethoscope
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { usePatientProfile } from '@/hooks/usePatientProfile'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Fix for default marker icon in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const ProfileField = ({ label, value, icon: Icon, fullWidth = false }) => (
    <div className={`flex flex-col gap-1.5 p-4 bg-white border border-slate-100 rounded-xl hover:border-blue-100 transition-colors ${fullWidth ? 'col-span-2' : ''}`}>
        <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                <Icon className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</span>
        </div>
        <p className="text-sm font-semibold text-slate-700 truncate pl-1">
            {value || <span className="text-slate-300 italic">Not provided</span>}
        </p>
    </div>
)


const PatientProfilePage = () => {
    const navigate = useNavigate()
    const { user, logout } = useAuth()
    const { profileData, loading } = usePatientProfile(user?.id)
    
    // Merge auth user (which has name/email) with fetched profile data
    const displayUser = { ...user, ...profileData }
    
    // Status badges 
    const isProfileComplete = displayUser?.street_address && displayUser?.city; 
    
    const handleLogout = () => {
        logout()
        navigate('/')
    }

    return (
        <div className="min-h-screen bg-slate-50 relative pb-20">
             {/* Grid Background Pattern */}
             <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
             <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

            {/* 1. Professional Header */}
            <div className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                     {/* Logo Brand */}
                     <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-cyan-400 rounded-xl shadow-lg shadow-blue-500/20 flex items-center justify-center">
                            <Stethoscope className="w-5 h-5 text-white" strokeWidth={2} />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-lg font-black tracking-tight text-slate-900 leading-tight">
                                Prosto<span className="text-blue-600">Calc</span>
                            </span>
                            <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase leading-none flex items-center gap-1.5">
                                Patient Portal <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            </span>
                        </div>
                     </div>

                     {/* Right Actions */}
                     <div className="flex items-center gap-3">
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => navigate('/dashboard/patient')} 
                            className="font-bold text-slate-600 hover:text-blue-600 hover:bg-blue-50 hidden sm:flex"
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
            </div>

            {/* 2. Main Content Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 relative z-10">

                {/* Top Profile Summary Card */}
                <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl shadow-slate-200/40 mb-10 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/50 opacity-100"></div>
                    <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                        <Stethoscope className="w-64 h-64 text-blue-900 rotate-12 transform translate-x-12 -translate-y-12" />
                    </div>
                    
                    <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
                        {/* Avatar Column */}
                        <div className="flex-shrink-0 relative">
                            <div className="w-32 h-32 rounded-3xl bg-white p-1.5 shadow-2xl shadow-blue-900/5 rotate-[-3deg] group-hover:rotate-0 transition-transform duration-500 ease-out">
                                <div className="w-full h-full rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-5xl font-black text-white shadow-inner">
                                     {user?.full_name?.charAt(0) || "P"}
                                </div>
                            </div>
                            <div className="absolute -bottom-3 -right-3">
                                <div className="bg-emerald-500 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg border-2 border-white flex items-center gap-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
                                    ACTIVE
                                </div>
                            </div>
                        </div>

                        {/* Info Column */}
                        <div className="flex-1 text-center md:text-left space-y-4 pt-2">
                            <div>
                                <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight mb-2">
                                    {user?.full_name || "Guest Patient"}
                                </h1>
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-sm font-medium">
                                    <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full border border-slate-200 flex items-center gap-2">
                                        <Mail className="w-3.5 h-3.5" /> {user?.email}
                                    </span>
                                    <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-100 flex items-center gap-2">
                                        <Shield className="w-3.5 h-3.5" /> ID: #{user?.id?.toString().padStart(6, '0')}
                                    </span>
                                </div>
                            </div>

                             <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 pt-2">
                                 <div className="text-center md:text-left">
                                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Status</p>
                                     <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-sm">
                                         <CheckCircle2 className="w-4 h-4" /> Verified Patient
                                     </div>
                                 </div>
                                 <div className="w-px h-8 bg-slate-200 hidden md:block"></div>
                                 <div className="text-center md:text-left">
                                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Joined</p>
                                     <div className="flex items-center gap-1.5 text-slate-700 font-bold text-sm">
                                         <Calendar className="w-4 h-4 text-slate-400" /> {new Date().getFullYear()}
                                     </div>
                                 </div>
                             </div>
                        </div>

                        {/* Actions Column */}
                        <div className="flex-shrink-0">
                             <Button 
                                onClick={() => navigate('/patient/profile/update')}
                                className="h-12 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-xl shadow-slate-900/10 hover:shadow-2xl hover:shadow-slate-900/20 transition-all active:scale-95 gap-2 font-bold"
                            >
                                <Edit3 className="w-4 h-4" />
                                Edit Profile
                            </Button>
                        </div>
                    </div>
                </div>


                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Column: Stats & Map */}
                    <div className="space-y-6">
                        {/* Status Card */}
                        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Account Status</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl border border-green-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                            <Shield className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-green-900">Verified</p>
                                            <p className="text-xs text-green-700 font-medium">Identity Confirmed</p>
                                        </div>
                                    </div>
                                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                                </div>
                                
                                {!isProfileComplete && (
                                    <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl border border-amber-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                                                <AlertCircle className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-amber-900">Incomplete</p>
                                                <p className="text-xs text-amber-700 font-medium">Add phone & address</p>
                                            </div>
                                        </div>
                                        <Button variant="link" size="sm" className="text-amber-700 px-0" onClick={() => navigate('/patient/profile/update')}>
                                            Add
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Location / Map Preview */}
                        <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm flex flex-col">
                           <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                    <MapIcon className="w-3.5 h-3.5" /> Location
                                </h3>
                                <div className="text-[10px] font-mono text-slate-400 bg-white px-2 py-1 rounded border border-slate-100">
                                    {parseFloat(displayUser?.latitude || 0).toFixed(4)}, {parseFloat(displayUser?.longitude || 0).toFixed(4)}
                                </div>
                           </div>
                           <div className="bg-slate-100 h-64 relative overflow-hidden z-0">
                                {(displayUser?.latitude && displayUser?.longitude && (displayUser.latitude !== 0 || displayUser.longitude !== 0)) ? (
                                    <MapContainer 
                                        center={[parseFloat(displayUser.latitude), parseFloat(displayUser.longitude)]} 
                                        zoom={15} 
                                        scrollWheelZoom={false} 
                                        style={{ height: '100%', width: '100%' }}
                                    >
                                        <TileLayer
                                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                        />
                                        <Marker position={[parseFloat(displayUser.latitude), parseFloat(displayUser.longitude)]}>
                                            <Popup className="text-xs font-sans">
                                                <div className="font-bold text-slate-800 mb-1">Patient Location</div>
                                                <div className="text-slate-600">
                                                    {displayUser.street_address && <>{displayUser.street_address}<br/></>}
                                                    {displayUser.city}, {displayUser.district}<br/>
                                                    {displayUser.state} - {displayUser.postal_code}
                                                </div>
                                            </Popup>
                                        </Marker>
                                    </MapContainer>
                                ) : (
                                    <>
                                        <div className="absolute inset-0 opacity-40 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg')] bg-cover bg-center" />
                                        <div className="absolute inset-0 bg-blue-500/5 backdrop-blur-[1px]" />
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2">
                                            <span className="relative flex h-4 w-4">
                                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                              <span className="relative inline-flex rounded-full h-4 w-4 bg-blue-500 border-2 border-white shadow-md"></span>
                                            </span>
                                            <span className="text-[10px] text-slate-500 font-medium bg-white/80 px-2 py-1 rounded-full backdrop-blur-sm">No Location Set</span>
                                        </div>
                                    </>
                                )}
                           </div>
                           <div className="p-4 bg-white text-xs text-slate-500 font-medium text-center">
                                {displayUser?.street_address || displayUser?.city || displayUser?.district ? (
                                    <span>
                                        {[displayUser.street_address, displayUser.city, displayUser.district].filter(Boolean).join(', ')}
                                    </span>
                                ) : (
                                    <span className="italic">No address configured</span>
                                )}
                           </div>
                        </div>
                    </div>

                    {/* Right Column: Detailed Info */}
                    <div className="lg:col-span-2 space-y-6">
                        
                        {/* 1. Demographics Section */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                                <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                    <User className="w-4 h-4 text-blue-500" />
                                    Personal Information
                                </h2>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <ProfileField label="Full Name" value={displayUser?.full_name} icon={User} />
                                <ProfileField label="Email Address" value={displayUser?.email} icon={Mail} />
                                <ProfileField label="Age" value={displayUser?.age && `${displayUser.age} Years`} icon={Calendar} />
                                <ProfileField label="Gender" value={displayUser?.gender} icon={Activity} />
                            </div>
                        </div>

                        {/* 2. Medical History */}
                         <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                                <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-rose-500" />
                                    Medical Overview
                                </h2>
                            </div>
                            <div className="p-6">
                                <div className="bg-rose-50/50 rounded-xl p-4 border border-rose-100">
                                    <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2">Primary History</h4>
                                    <p className="text-sm font-medium text-slate-700 leading-relaxed">
                                        {displayUser?.medical_history || "No medical history records available. Please update your profile to better assist your clinician."}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* 3. Address Details */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                                <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                    <Globe className="w-4 h-4 text-emerald-500" />
                                    Address & Region
                                </h2>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <ProfileField label="Street" value={displayUser?.street_address} icon={MapPin} fullWidth />
                                <ProfileField label="City" value={displayUser?.city} icon={MapIcon} />
                                <ProfileField label="District" value={displayUser?.district} icon={MapIcon} />
                                <ProfileField label="State / Province" value={displayUser?.state} icon={MapPin} />
                                <ProfileField label="Postal / Zip" value={displayUser?.postal_code} icon={MapPin} />
                                <ProfileField label="Country" value={displayUser?.country} icon={Globe} />
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    )
}

export default PatientProfilePage
