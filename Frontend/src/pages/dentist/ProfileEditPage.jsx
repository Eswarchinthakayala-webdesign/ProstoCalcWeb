import React, { useState, useEffect } from 'react'
import { 
    User, MapPin, Building2, Activity, 
    Save, ArrowLeft, Loader2, Stethoscope, 
    Clock, CreditCard, Phone, ShieldCheck, 
    Map as MapIcon, Settings as SettingsIcon, Globe, 
    Sparkles, CircleDollarSign, Star, Fingerprint, 
    LocateFixed, Eye, EyeOff, CheckCircle2, 
    AlertCircle, MapPinOff
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { useDentistProfile } from '@/hooks/useDentistProfile'

const DentistProfileEditPage = () => {
    const navigate = useNavigate()
    const { user } = useAuth()
    const { profileData, settings, loading, saving, updateProfile, updateSettings } = useDentistProfile(user?.id)
    
    // Local state for profile form
    const [profileFormData, setProfileFormData] = useState({
        full_name: '',
        specialization: '',
        experience_years: '',
        license_number: '',
        clinic_name: '',
        clinic_address: '',
        clinic_city: '',
        clinic_phone: '',
        consultation_fee: '',
        latitude: '',
        longitude: ''
    })

    // Local state for settings form
    const [settingsFormData, setSettingsFormData] = useState({
        visible_to_patients: true,
        accept_patient_requests: true,
        consultation_mode: 'FULL'
    })

    const [detecting, setDetecting] = useState(false)

    useEffect(() => {
        if (profileData) {
            setProfileFormData({
                full_name: profileData.full_name || user?.full_name || '',
                specialization: profileData.specialization || '',
                experience_years: profileData.experience_years || '',
                license_number: profileData.license_number || '',
                clinic_name: profileData.clinic_name || '',
                clinic_address: profileData.clinic_address || '',
                clinic_city: profileData.clinic_city || '',
                clinic_phone: profileData.clinic_phone || '',
                consultation_fee: profileData.consultation_fee || '',
                latitude: profileData.latitude || '',
                longitude: profileData.longitude || ''
            })
        }
        if (settings) {
            setSettingsFormData({
                visible_to_patients: !!settings.visible_to_patients,
                accept_patient_requests: !!settings.accept_patient_requests,
                consultation_mode: settings.consultation_mode || 'FULL'
            })
        }
    }, [profileData, settings, user])

    const handleProfileChange = (e) => {
        const { name, value } = e.target
        setProfileFormData(prev => ({ ...prev, [name]: value }))
    }

    const handleSettingsChange = (name, value) => {
        setSettingsFormData(prev => ({ ...prev, [name]: value }))
    }

    const detectLocation = () => {
        setDetecting(true)
        if (!navigator.geolocation) {
            toast.error("Geolocation Protocol Offline")
            setDetecting(false)
            return
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setProfileFormData(prev => ({
                    ...prev,
                    latitude: position.coords.latitude.toFixed(6),
                    longitude: position.coords.longitude.toFixed(6)
                }))
                setDetecting(false)
                toast.success("Coordinates Synchronized")
            },
            (error) => {
                toast.error("Signal Interference: " + error.message)
                setDetecting(false)
            },
            { enableHighAccuracy: true }
        )
    }

    const handleGlobalSave = async () => {
        // Save both profile and settings sequentially
        const pSuccess = await updateProfile(profileFormData)
        const sSuccess = await updateSettings(settingsFormData)
        
        if (pSuccess && sSuccess) {
            toast.success("System Logic & Profile Synchronized")
            navigate('/dentist/profile')
        } else if (pSuccess || sSuccess) {
            toast.warning("Partial Synchronization Complete")
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <Loader2 className="w-8 h-8 text-cyan-600 animate-spin" />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50 relative pb-20 font-sans selection:bg-cyan-100">
             {/* Grid Background Pattern */}
             <div className="fixed inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none z-0"></div>
             <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

            {/* 1. Professional Global Header */}
            <div className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                     {/* Left: Back & Title */}
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full hover:bg-slate-100 text-slate-500 -ml-2">
                             <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <div>
                            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Configure Console</h1>
                        </div>
                    </div>

                     {/* Right: Actions */}
                    <div className="flex items-center gap-3">
                        <Button variant="outline" onClick={() => navigate(-1)} className="hidden sm:flex border-slate-200 text-slate-600 font-bold">
                            Cancel
                        </Button>
                        <Button onClick={handleGlobalSave} disabled={saving} size="sm" className="bg-slate-900 hover:bg-slate-800 text-white gap-2 font-bold shadow-lg shadow-slate-900/20 h-10 px-6">
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            <span>Save Changes</span>
                        </Button>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                    
                    {/* Left Column: Clinical Core */}
                    <div className="space-y-8">
                        
                        {/* 1. Clinical Identity */}
                        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
                            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                                <div className="p-2 bg-cyan-50 text-cyan-600 rounded-lg">
                                    <User className="w-5 h-5" />
                                </div>
                                <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">Clinical Identity</h2>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <FormInput label="Full Name" name="full_name" value={profileFormData.full_name} onChange={handleProfileChange} icon={User} placeholder="Clinical Professional" />
                                <FormInput label="License Number" name="license_number" value={profileFormData.license_number} onChange={handleProfileChange} icon={CreditCard} placeholder="Registry ID" />
                                <FormInput label="Specialization" name="specialization" value={profileFormData.specialization} onChange={handleProfileChange} icon={Star} placeholder="Core Domain" />
                                <FormInput label="Experience (Years)" name="experience_years" type="number" value={profileFormData.experience_years} onChange={handleProfileChange} icon={Clock} />
                            </div>
                        </section>

                        {/* 2. Infrastructure Deployment */}
                        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
                            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                                <div className="p-2 bg-cyan-50 text-cyan-600 rounded-lg">
                                    <Building2 className="w-5 h-5" />
                                </div>
                                <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">Infrastructure Assets</h2>
                            </div>
                            
                            <div className="space-y-6">
                                <FormInput label="Clinic Brand Name" name="clinic_name" value={profileFormData.clinic_name} onChange={handleProfileChange} icon={Sparkles} placeholder="Practice Identity" />
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <FormInput label="Consultation Fee (₹)" name="consultation_fee" type="number" value={profileFormData.consultation_fee} onChange={handleProfileChange} icon={CircleDollarSign} />
                                    <FormInput label="Clinical Phone" name="clinic_phone" value={profileFormData.clinic_phone} onChange={handleProfileChange} icon={Phone} />
                                </div>
                                <FormInput label="Physical Address" name="clinic_address" value={profileFormData.clinic_address} onChange={handleProfileChange} icon={MapPin} placeholder="Deployment Coordinate" />
                                <FormInput label="Practice City" name="clinic_city" value={profileFormData.clinic_city} onChange={handleProfileChange} icon={MapIcon} />
                            </div>
                        </section>
                    </div>

                    {/* Right Column: Operational Logic & Geo */}
                    <div className="space-y-8">
                        
                        {/* 3. Operational Logic */}
                        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
                            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                                <div className="p-2 bg-cyan-50 text-cyan-600 rounded-lg">
                                    <Activity className="w-5 h-5" />
                                </div>
                                <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">Operational Logic</h2>
                            </div>

                            <div className="space-y-4">
                                <div className={`flex items-center justify-between p-4 rounded-xl border transition-all ${settingsFormData.visible_to_patients ? 'bg-cyan-50/50 border-cyan-100' : 'bg-slate-50 border-slate-100'}`}>
                                    <div className="flex items-center gap-4">
                                        <div className={`p-2 rounded-lg ${settingsFormData.visible_to_patients ? 'bg-cyan-100 text-cyan-600' : 'bg-slate-200 text-slate-400'}`}>
                                            <Eye className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black text-slate-700 uppercase tracking-wider">Public Radar</p>
                                            <p className="text-[10px] text-slate-400 font-bold">Discoverable by patients</p>
                                        </div>
                                    </div>
                                    <Switch checked={settingsFormData.visible_to_patients} onCheckedChange={(val) => handleSettingsChange('visible_to_patients', val)} />
                                </div>

                                <div className={`flex items-center justify-between p-4 rounded-xl border transition-all ${settingsFormData.accept_patient_requests ? 'bg-cyan-50/50 border-cyan-100' : 'bg-slate-50 border-slate-100'}`}>
                                    <div className="flex items-center gap-4">
                                        <div className={`p-2 rounded-lg ${settingsFormData.accept_patient_requests ? 'bg-cyan-100 text-cyan-600' : 'bg-slate-200 text-slate-400'}`}>
                                            <Activity className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black text-slate-700 uppercase tracking-wider">Request Stream</p>
                                            <p className="text-[10px] text-slate-400 font-bold">Receive active inquiries</p>
                                        </div>
                                    </div>
                                    <Switch checked={settingsFormData.accept_patient_requests} onCheckedChange={(val) => handleSettingsChange('accept_patient_requests', val)} />
                                </div>

                                <div className="pt-4 space-y-3">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">System Mode</Label>
                                    <Select value={settingsFormData.consultation_mode} onValueChange={(val) => handleSettingsChange('consultation_mode', val)}>
                                        <SelectTrigger className="h-12 rounded-xl border-slate-200 font-bold text-slate-700">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="FULL" className="font-bold">Comprehensive Suite</SelectItem>
                                            <SelectItem value="CALCULATION_ONLY" className="font-bold">Isolated Diagnostic Only</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </section>

                        {/* 4. Geospatial Intelligence */}
                        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
                             <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-cyan-50 text-cyan-600 rounded-lg">
                                        <Globe className="w-5 h-5" />
                                    </div>
                                    <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">Geospatial Sync</h2>
                                </div>
                                <Button type="button" variant="outline" size="sm" onClick={detectLocation} disabled={detecting} className="text-cyan-600 border-cyan-200 hover:bg-cyan-50 rounded-lg h-9 font-bold px-4">
                                    {detecting ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : <LocateFixed className="w-3.5 h-3.5 mr-2" />}
                                    Auto-Locate
                                </Button>
                             </div>

                             <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] font-black text-slate-400 ml-1 uppercase">Latitude</Label>
                                        <Input name="latitude" value={profileFormData.latitude} onChange={handleProfileChange} className="bg-slate-50 font-mono text-xs h-11 border-slate-200" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] font-black text-slate-400 ml-1 uppercase">Longitude</Label>
                                        <Input name="longitude" value={profileFormData.longitude} onChange={handleProfileChange} className="bg-slate-50 font-mono text-xs h-11 border-slate-200" />
                                    </div>
                                </div>

                                <div className="h-48 rounded-xl overflow-hidden border border-slate-200 relative group">
                                    {profileFormData.latitude && profileFormData.longitude ? (
                                        <iframe 
                                            width="100%" 
                                            height="100%" 
                                            frameBorder="0" 
                                            scrolling="no" 
                                            src={`https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(profileFormData.longitude) - 0.002}%2C${parseFloat(profileFormData.latitude) - 0.002}%2C${parseFloat(profileFormData.longitude) + 0.002}%2C${parseFloat(profileFormData.latitude) + 0.002}&layer=mapnik&marker=${profileFormData.latitude}%2C${profileFormData.longitude}`} 
                                            className="w-full h-full grayscale-[0.3]"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-300">
                                            <MapPinOff className="w-8 h-8 mb-2" />
                                            <p className="text-[10px] font-black uppercase tracking-widest">Signal Missing</p>
                                        </div>
                                    )}
                                </div>
                             </div>
                        </section>

                    </div>
                </div>
            </main>
        </div>
    )
}

const FormInput = ({ label, name, value, onChange, icon: Icon, type = "text", placeholder }) => (
    <div className="space-y-2">
        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">{label}</Label>
        <div className="relative">
            <Input 
                name={name}
                type={type}
                value={value || ''}
                onChange={onChange}
                placeholder={placeholder}
                className="pl-10 h-12 rounded-xl border-slate-200 focus:ring-cyan-500/10 focus:border-cyan-500 font-bold text-slate-700"
            />
            {Icon && <Icon className="w-4 h-4 text-slate-300 absolute left-3.5 top-4" />}
        </div>
    </div>
)

export default DentistProfileEditPage
