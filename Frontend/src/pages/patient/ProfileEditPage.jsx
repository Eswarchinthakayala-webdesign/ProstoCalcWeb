import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

import { 
    User, MapPin, Calendar, Activity, 
    Save, ChevronLeft, AlertCircle, CheckCircle2,
    Map as MapIcon, Globe, FileText, Locate, Loader2,
    Stethoscope, LogOut, Mail, Shield, Phone
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { usePatientProfile } from '@/hooks/usePatientProfile'

const ProfileEditPage = () => {
    const navigate = useNavigate()
    const { user } = useAuth()
    const { profileData, loading, saving, updateProfile } = usePatientProfile(user?.id)
    
    const [formData, setFormData] = useState({
        age: '',
        gender: '',
        medical_history: '',
        street_address: '',
        city: '',
        district: '',
        state: '',
        postal_code: '',
        country: '',
        latitude: '',
        longitude: ''
    })

    useEffect(() => {
        if (profileData) {
            setFormData({
                age: profileData.age || '',
                gender: profileData.gender || '',
                medical_history: profileData.medical_history || '',
                street_address: profileData.street_address || '',
                city: profileData.city || '',
                district: profileData.district || '',
                state: profileData.state || '',
                postal_code: profileData.postal_code || '',
                country: profileData.country || '',
                latitude: profileData.latitude || '',
                longitude: profileData.longitude || ''
            })
        }
    }, [profileData])

    const handleDetectLocation = () => {
        if (!("geolocation" in navigator)) {
            toast.error("Geolocation is not supported by your browser")
            return
        }

        toast.info("Detecting location...")
        
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude
                const lon = position.coords.longitude
                
                // 1. Set coordinates immediately
                setFormData(prev => ({
                    ...prev,
                    latitude: lat,
                    longitude: lon
                }))

                try {
                    // 2. Reverse Geocode for address details
                    // Note: In production, you should proxy this through your backend to hide referrers and handle rate limits better.
                    // Nominatim requires a User-Agent. Browsers send one by default.
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`, {
                        headers: {
                            'Accept-Language': 'en-US,en;q=0.9'
                        }
                    })
                    
                    if (!response.ok) throw new Error("Geocoding service unavailable")
                    
                    const data = await response.json()
                    const addr = data.address || {}
                    
                    if (data) {
                        setFormData(prev => ({
                            ...prev,
                            // Update coordinates again just to be sure
                            latitude: lat,
                            longitude: lon,
                            // Attempt to find the best matching fields
                            // Attempt to find the best matching fields for street address
                            street_address: (() => {
                                const parts = []
                                if (addr.house_number) parts.push(addr.house_number)
                                if (addr.road || addr.pedestrian || addr.footway || addr.cycleway || addr.path) {
                                    parts.push(addr.road || addr.pedestrian || addr.footway || addr.cycleway || addr.path)
                                } else if (addr.hamlet || addr.neighbourhood || addr.suburb || addr.residential || addr.block || addr.building) {
                                     parts.push(addr.block || addr.building || addr.residential || addr.hamlet || addr.neighbourhood || addr.suburb)
                                } else if (addr.amenity || addr.shop || addr.tourism || addr.office) {
                                    parts.push(addr.amenity || addr.shop || addr.tourism || addr.office)
                                }
                                return parts.join(' ').trim() || ''
                            })(),
                            city: addr.city || addr.town || addr.village || addr.municipality || addr.city_district || addr.county || '',
                            district: addr.state_district || addr.county || addr.suburb || '',
                            state: addr.state || addr.province || addr.region || '',
                            postal_code: addr.postcode || '',
                            country: addr.country || ''
                        }))
                        toast.success("Address details auto-filled!")
                    }
                } catch (error) {
                    console.error("Auto-fill failed:", error)
                    toast.warning("Coordinates found, but could not auto-fill address.")
                }
            },
            (error) => {
                toast.error("Location detection failed: " + error.message)
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        )
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        const payload = {
            age: parseInt(formData.age) || 0,
            gender: formData.gender,
            medical_history: formData.medical_history,
            street_address: formData.street_address,
            city: formData.city,
            district: formData.district,
            state: formData.state,
            postal_code: formData.postal_code,
            country: formData.country,
            latitude: parseFloat(formData.latitude) || 0,
            longitude: parseFloat(formData.longitude) || 0
        }

        const success = await updateProfile(payload)
        if (success) {
            navigate('/patient/profile')
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50 relative pb-20">
             {/* Grid Background Pattern */}
             <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
             <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

            {/* 1. Professional Global Header */}
            {/* 1. Professional Global Header - Context Specific */}
            {/* 1. Professional Global Header - Context Specific */}
            <div className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                     {/* Left: Back & Title */}
                    <div className="flex items-center gap-3 sm:gap-4">
                        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full hover:bg-slate-100 text-slate-500 -ml-2 shrink-0">
                             <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                        </Button>
                        <div>
                            <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate max-w-[200px] sm:max-w-none">Edit Profile</h1>
                        </div>
                    </div>

                     {/* Right: Actions */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        <Button variant="outline" onClick={() => navigate(-1)} className="hidden sm:flex border-slate-200 text-slate-600 font-bold">
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit} disabled={saving} size="sm" className="bg-slate-900 hover:bg-slate-800 text-white gap-2 font-bold shadow-lg shadow-slate-900/20 h-9 sm:h-10 px-3 sm:px-4">
                            {saving ? <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" /> : <Save className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                            <span className="hidden xs:inline">Save</span><span className="hidden sm:inline"> Changes</span>
                            <span className="inline xs:hidden">Save</span>
                        </Button>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 relative z-10 w-full">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-start">
                    
                    {/* Left Column: Personal Info */}
                    <div className="space-y-6">
                    
                    {/* Demographics */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-6">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                            <User className="w-5 h-5 text-blue-500" />
                            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Demographics</h2>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="age">Age</Label>
                                <div className="relative">
                                    <Input 
                                        id="age" 
                                        type="number" 
                                        placeholder="Age" 
                                        value={formData.age}
                                        onChange={(e) => setFormData({...formData, age: e.target.value})}
                                        className="pl-10"
                                    />
                                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <Label htmlFor="gender">Gender</Label>
                                <Select 
                                    value={formData.gender} 
                                    onValueChange={(value) => setFormData({...formData, gender: value})}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select gender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Male">Male</SelectItem>
                                        <SelectItem value="Female">Female</SelectItem>
                                        <SelectItem value="Other">Other</SelectItem>
                                        <SelectItem value="Prefer_not_to_say">Prefer not to say</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="medical_history">Medical History</Label>
                            <Textarea 
                                id="medical_history" 
                                placeholder="Any relevant medical conditions, allergies, or past treatments..."
                                className="min-h-[120px] resize-none"
                                value={formData.medical_history}
                                onChange={(e) => setFormData({...formData, medical_history: e.target.value})}
                            />
                            <p className="text-xs text-slate-500">This information helps clinicians prepare for your visit.</p>
                        </div>
                    </section>
                    </div>

                    {/* Right Column: Location */}
                    <div className="space-y-6">

                    {/* Address & Location */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-6">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                            <MapPin className="w-5 h-5 text-emerald-500" />
                            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Location Details</h2>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="street_address">Street Address</Label>
                                <Input 
                                    id="street_address" 
                                    placeholder="123 Main St, Apt 4B" 
                                    value={formData.street_address}
                                    onChange={(e) => setFormData({...formData, street_address: e.target.value})}
                                />
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="district">District</Label>
                                    <Input 
                                        id="district" 
                                        placeholder="District / County" 
                                        value={formData.district}
                                        onChange={(e) => setFormData({...formData, district: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="city">City</Label>
                                    <Input 
                                        id="city" 
                                        placeholder="City" 
                                        value={formData.city}
                                        onChange={(e) => setFormData({...formData, city: e.target.value})}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="state">State / Province</Label>
                                    <Input 
                                        id="state" 
                                        placeholder="State" 
                                        value={formData.state}
                                        onChange={(e) => setFormData({...formData, state: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="postal_code">Postal / Zip Code</Label>
                                    <Input 
                                        id="postal_code" 
                                        placeholder="00000" 
                                        value={formData.postal_code}
                                        onChange={(e) => setFormData({...formData, postal_code: e.target.value})}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="country">Country</Label>
                                <Input 
                                    id="country" 
                                    placeholder="Country" 
                                    value={formData.country}
                                    onChange={(e) => setFormData({...formData, country: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100">
                             <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                                <Label className="text-slate-600">Geographic Coordinates</Label>
                                <Button type="button" variant="outline" size="sm" onClick={handleDetectLocation} className="text-blue-600 border-blue-200 hover:bg-blue-50 w-full sm:w-auto justify-center">
                                    <Locate className="w-3.5 h-3.5 mr-2" />
                                    Detect <span className="hidden sm:inline ml-1">Current Location</span>
                                </Button>
                             </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div className="relative">
                                    <Input 
                                        placeholder="Latitude" 
                                        value={formData.latitude}
                                        onChange={(e) => setFormData({...formData, latitude: e.target.value})}
                                        className="pl-8 bg-slate-50 font-mono text-xs"
                                    />
                                    <span className="absolute left-3 top-3 text-slate-400 text-xs font-bold">Lat</span>
                                </div>
                                <div className="relative">
                                    <Input 
                                        placeholder="Longitude" 
                                        value={formData.longitude} 
                                        onChange={(e) => setFormData({...formData, longitude: e.target.value})}
                                        className="pl-9 bg-slate-50 font-mono text-xs"
                                    />
                                    <span className="absolute left-3 top-3 text-slate-400 text-xs font-bold">Lng</span>
                                </div>
                             </div>
                             
                             {(formData.latitude && formData.longitude && (parseFloat(formData.latitude) !== 0 || parseFloat(formData.longitude) !== 0)) && (
                                <div className="mt-4 h-48 w-full rounded-xl overflow-hidden border border-slate-200">
                                    <iframe 
                                        width="100%" 
                                        height="100%" 
                                        frameBorder="0" 
                                        scrolling="no" 
                                        marginHeight="0" 
                                        marginWidth="0" 
                                        src={`https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(formData.longitude) - 0.0025}%2C${parseFloat(formData.latitude) - 0.0025}%2C${parseFloat(formData.longitude) + 0.0025}%2C${parseFloat(formData.latitude) + 0.0025}&layer=mapnik&marker=${formData.latitude}%2C${formData.longitude}`} 
                                        className="w-full h-full"
                                    />
                                </div>
                             )}

                             <p className="text-[10px] text-slate-400 mt-2">Used for finding nearby clinics and services.</p>
                        </div>
                    </section>
                    </div>
                </form>
            </main>
        </div>
    )
}

export default ProfileEditPage
