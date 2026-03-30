import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  MapPin, Search, Navigation, Phone, Building2, MessageSquare,
  Clock, ArrowUpRight, Zap, Send, X, CheckCircle2, Loader2,
  RotateCcw, Mountain, Hospital, Crosshair, Star, ChevronRight,
  Filter, SlidersHorizontal, Menu, Globe, List, Map as MapIcon
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription
} from '@/components/ui/sheet'
import {
  Map as MapLibre,
  MapMarker,
  MarkerContent,
  MapRoute,
  MarkerLabel,
  MapControls,
  useMap as useMapLibre
} from '@/components/ui/map'
import { getNearbyClinics, sendConsultationRequest, checkRequestStatus } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'
import PatientSidebar, { PatientSidebarTrigger } from '@/components/PatientSidebar'
import { useSidebar } from '@/context/SidebarContext'
import { Textarea } from '@/components/ui/textarea'
import { Slider } from '@/components/ui/slider'
import { useTheme } from '@/context/ThemeContext'

// ─── Helpers ────────────────────────────────────────────────────────────────
const formatDuration = (seconds) => {
  const mins = Math.round(seconds / 60)
  if (mins < 60) return `${mins} min`
  const hours = Math.floor(mins / 60)
  const remainingMins = mins % 60
  return `${hours}h ${remainingMins}m`
}

const formatDistance = (meters) => {
  if (meters < 1000) return `${Math.round(meters)} m`
  return `${(meters / 1000).toFixed(1)} km`
}

// ─── 3D Map Controller ───────────────────────────────────────────────────────
const Map3DController = ({ className = "top-4 right-4" }) => {
  const { map, isLoaded } = useMapLibre()

  const handle3DView = () => map?.easeTo({ pitch: 45, bearing: -10, duration: 1000 })
  const handleReset  = () => map?.easeTo({ pitch: 0, bearing: 0, duration: 1000 })

  if (!isLoaded) return null

  return (
    <div className={`absolute z-10 flex flex-col gap-2 ${className}`}>
      <button
        onClick={handle3DView}
        className="w-8 h-8 md:w-9 md:h-9 rounded-xl shadow-lg bg-white/90 dark:bg-zinc-900/90 backdrop-blur border border-slate-200 dark:border-zinc-800 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800 transition-all active:scale-95 group"
        title="3D View"
      >
        <Mountain className="w-4 h-4 group-hover:text-blue-600 transition-colors" />
      </button>
      <button
        onClick={handleReset}
        className="w-8 h-8 md:w-9 md:h-9 rounded-xl shadow-lg bg-white/90 dark:bg-zinc-900/90 backdrop-blur border border-slate-200 dark:border-zinc-800 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800 transition-all active:scale-95 group"
        title="Reset Orientation"
      >
        <RotateCcw className="w-4 h-4 group-hover:text-blue-600 transition-colors" />
      </button>
    </div>
  )
}

// ─── Map Location Sync (flies to user location on change) ────────────────────
const MapLocationSync = ({ userLocation }) => {
  const { map, isLoaded } = useMapLibre()
  const hasFlewRef = useRef(false)

  useEffect(() => {
    if (!map || !isLoaded || !userLocation) return
    map.flyTo({
      center: [userLocation.lng, userLocation.lat],
      zoom: 13,
      speed: 1.4,
      curve: 1.4,
      essential: true
    })
    hasFlewRef.current = true
  }, [map, isLoaded, userLocation])

  return null
}

// ─── Sidebar Clinic Card ─────────────────────────────────────────────────────
const SidebarClinicCard = ({ clinic, isSelected, onClick }) => (
  <motion.div
    layout
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    onClick={onClick}
    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden flex flex-col group ${
      isSelected
        ? 'bg-blue-50/50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-900/50 shadow-lg shadow-blue-500/5'
        : 'bg-white dark:bg-zinc-900/50 border-slate-200 dark:border-zinc-800 hover:border-blue-200 dark:hover:border-blue-700 hover:shadow-md'
    }`}
  >
    <div className={`absolute top-0 left-0 right-0 h-[3px] transition-colors ${
      isSelected ? 'bg-blue-600' : 'bg-slate-200 dark:bg-zinc-800 group-hover:bg-blue-400'
    }`} />

    <div className="flex items-start gap-3">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-all ${
        isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'bg-blue-50 dark:bg-blue-950 border-blue-100 dark:border-blue-900 text-blue-600 group-hover:bg-blue-600 group-hover:text-white'
      }`}>
        <Hospital className="w-4.5 h-4.5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate tracking-tight">
              {clinic.clinic_name || clinic.full_name}
            </p>
            <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 truncate mt-0.5 uppercase tracking-widest">
              Dr. {clinic.full_name}
            </p>
          </div>
          <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg shrink-0 border ${
            isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}>
            {clinic.distance?.toFixed(1)} km
          </span>
        </div>

        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-50 dark:border-zinc-900">
          {clinic.clinic_city && (
            <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-tight">
              <MapPin className="w-3 h-3 text-slate-300" />
              {clinic.clinic_city}
            </div>
          )}
          {clinic.specialization && (
            <>
              <span className="w-1 h-1 rounded-full bg-slate-200" />
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-tight truncate">
                {clinic.specialization}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  </motion.div>
)

// ─── Clinic Detail Panel (Sheet) ─────────────────────────────────────────────
const ClinicDetailContent = ({ clinic, userLocation, onClose }) => {
  const { user } = useAuth()
  const { theme } = useTheme()
  const navigate = useNavigate()
  const [requestStatus, setRequestStatus] = useState(null)
  const [requestId, setRequestId] = useState(null)
  const [isSending, setIsSending] = useState(false)
  const [message, setMessage] = useState('I would like to request a consultation regarding my dental record.')
  const [showRequestForm, setShowRequestForm] = useState(false)
  const [routes, setRoutes] = useState([])
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0)
  const [isRouting, setIsRouting] = useState(false)

  const checkStatus = useCallback(async () => {
    if (!user?.id || !clinic?.id) return
    try {
      const res = await checkRequestStatus(user.id, clinic.id)
      if (res.status === 'success' && res.exists) {
        setRequestStatus(res.request_status)
        setRequestId(res.id)
      }
      else {
        setRequestStatus(null)
        setRequestId(null)
      }
    } catch (e) { console.error(e) }
  }, [user?.id, clinic?.id])

  useEffect(() => { checkStatus() }, [checkStatus])

  useEffect(() => {
    const fetchRoute = async () => {
      if (!userLocation || !clinic.latitude || !clinic.longitude) return
      setIsRouting(true)
      try {
        const res = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${userLocation.lng},${userLocation.lat};${clinic.longitude},${clinic.latitude}?overview=full&geometries=geojson&alternatives=true`
        )
        const data = await res.json()
        if (data.routes?.length > 0) {
          setRoutes(data.routes.map(r => ({
            coordinates: r.geometry.coordinates,
            duration: r.duration,
            distance: r.distance
          })))
        }
      } catch (e) { console.error('Routing failed:', e) }
      finally { setIsRouting(false) }
    }
    fetchRoute()
  }, [userLocation, clinic.latitude, clinic.longitude])

  const handleSendRequest = async () => {
    if (!user?.id) { toast.error('Please log in to request a consultation'); return }
    setIsSending(true)
    try {
      const res = await sendConsultationRequest({ patient_id: user.id, dentist_id: clinic.id, message })
      if (res.status === 'success') {
        toast.success('Consultation request sent!')
        setRequestStatus('PENDING')
        setRequestId(res.id)
        setShowRequestForm(false)
      } else toast.error(res.message)
    } catch (e) { toast.error(e.message) }
    finally { setIsSending(false) }
  }

  const handleOpenGoogleMaps = () => {
    const dest = `${clinic.latitude},${clinic.longitude}`
    let url = `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=driving`
    if (userLocation) url += `&origin=${userLocation.lat},${userLocation.lng}`
    window.open(url, '_blank')
  }

  return (
    <div className="h-full flex flex-col bg-white dark:bg-black">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-blue-600 to-indigo-800 p-6 text-white flex-shrink-0">
        <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
          <Zap className="w-40 h-40 absolute -right-6 -top-6 rotate-12" />
        </div>
        <button 
          type="button" 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }} 
          className="absolute top-4 right-4 z-[60] w-10 h-10 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center backdrop-blur-md border border-white/20 transition-all active:scale-90"
        >
          <X className="w-5 h-5 text-white" />
        </button>
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0 backdrop-blur">
            <Hospital className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-black leading-tight tracking-tight">{clinic.clinic_name || clinic.full_name}</h2>
            <p className="text-blue-100 text-sm font-semibold mt-0.5">Dr. {clinic.full_name}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-blue-100 text-xs font-semibold">{clinic.specialization || 'General Dentistry'}</span>
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-3 mt-5 relative z-10">
          <div className="bg-white/15 backdrop-blur rounded-xl p-3 text-center border border-white/10 shadow-lg">
            <p className="text-[10px] font-black text-blue-100 uppercase tracking-widest opacity-70">Distance</p>
            <p className="text-base font-black mt-0.5">
              {routes[selectedRouteIndex] ? formatDistance(routes[selectedRouteIndex].distance) : (clinic.distance ? `${clinic.distance.toFixed(1)} km` : '—')}
            </p>
          </div>
          <div className="bg-white/15 backdrop-blur rounded-xl p-3 text-center border border-white/10 shadow-lg">
            <p className="text-[10px] font-black text-blue-100 uppercase tracking-widest opacity-70">Drive Time</p>
            <p className="text-base font-black mt-0.5">
              {routes[selectedRouteIndex] ? formatDuration(routes[selectedRouteIndex].duration) : (isRouting ? '…' : '—')}
            </p>
          </div>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
        {/* Route alternatives */}
        {routes.length > 1 && (
          <div className="px-4 pt-4 flex gap-2">
            {routes.map((route, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedRouteIndex(idx)}
                className={`flex-1 p-2.5 rounded-xl border text-left transition-all ${
                  selectedRouteIndex === idx
                    ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/30'
                    : 'bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-blue-300'
                }`}
              >
                <p className={`text-[9px] font-black uppercase tracking-widest ${selectedRouteIndex === idx ? 'text-blue-100' : 'text-slate-400'}`}>
                  {idx === 0 ? 'Fastest' : `Alt ${idx}`}
                </p>
                <p className="text-sm font-black mt-0.5">{formatDuration(route.duration)}</p>
                <p className={`text-[10px] font-semibold ${selectedRouteIndex === idx ? 'text-blue-100' : 'text-slate-400'}`}>{formatDistance(route.distance)}</p>
              </button>
            ))}
          </div>
        )}

        {/* Mini map */}
        <div className="mx-4 mt-4 h-52 rounded-2xl overflow-hidden relative border border-slate-100 dark:border-zinc-800 shadow-sm">
          <MapLibre
            theme={theme === 'dark' ? 'dark' : 'light'}
            viewport={{
              center: userLocation
                ? [(userLocation.lng + parseFloat(clinic.longitude)) / 2, (userLocation.lat + parseFloat(clinic.latitude)) / 2]
                : [parseFloat(clinic.longitude), parseFloat(clinic.latitude)],
              zoom: userLocation ? 12 : 14
            }}
            className="w-full h-full"
          >
            {routes.map((route, idx) => (
              <MapRoute
                key={`route-${idx}`}
                id={`route-${idx}-${clinic.id}`}
                coordinates={route.coordinates}
                color={idx === selectedRouteIndex ? '#2563eb' : '#94a3b8'}
                width={idx === selectedRouteIndex ? 6 : 3}
                opacity={idx === selectedRouteIndex ? 1 : 0.6}
                onClick={() => setSelectedRouteIndex(idx)}
              />
            ))}
            <Map3DController className="top-3 left-3" />
            <MapMarker longitude={parseFloat(clinic.longitude)} latitude={parseFloat(clinic.latitude)}>
              <MarkerContent>
                <div className="w-7 h-7 bg-blue-600 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white">
                  <Hospital className="w-3.5 h-3.5" />
                </div>
              </MarkerContent>
            </MapMarker>
            {userLocation && (
              <MapMarker longitude={userLocation.lng} latitude={userLocation.lat}>
                <MarkerContent>
                  <div className="relative">
                    <div className="absolute -inset-2 bg-rose-500/20 rounded-full animate-ping" />
                    <div className="w-3.5 h-3.5 bg-rose-600 rounded-full border-2 border-white shadow-lg relative z-10" />
                  </div>
                </MarkerContent>
              </MapMarker>
            )}
            <MapControls
              position="bottom-right"
              className="scale-75 origin-bottom-right"
              showZoom
              showCompass
              showLocate
              showFullscreen
            />
          </MapLibre>
          {isRouting && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] flex items-center justify-center z-20">
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            </div>
          )}
        </div>

        {/* Navigate button */}
        <div className="px-4 mt-4">
          <button
            onClick={handleOpenGoogleMaps}
            className="w-full h-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm flex items-center justify-center gap-2 transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98]"
          >
            <Navigation className="w-5 h-5" />
            Navigate with Google Maps
          </button>
        </div>

        {/* Address */}
        {clinic.clinic_address && (
          <div className="mx-4 mt-4 p-4 bg-slate-50 dark:bg-zinc-950/50 rounded-2xl border border-slate-100 dark:border-zinc-800 group hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors cursor-default">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-1">Address</p>
                <p className="text-sm font-semibold text-slate-700 dark:text-zinc-300 leading-relaxed group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                  {clinic.clinic_address}{clinic.clinic_city ? `, ${clinic.clinic_city}` : ''}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Phone */}
        {clinic.clinic_phone && (
          <div className="mx-4 mt-3 p-4 bg-slate-50 dark:bg-zinc-950/50 rounded-2xl border border-slate-100 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-rose-500 flex-shrink-0" />
                <div>
                  <p className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-0.5">Phone</p>
                  <p className="text-sm font-black text-slate-800 dark:text-zinc-200">{clinic.clinic_phone}</p>
                </div>
              </div>
              <a
                href={`tel:${clinic.clinic_phone}`}
                className="w-10 h-10 bg-rose-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-rose-500/20 hover:bg-rose-600 transition-colors"
              >
                <Phone className="w-4 h-4 fill-current" />
              </a>
            </div>
          </div>
        )}

        {/* Consultation Section */}
        <div className="mx-4 mt-4 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare className="w-4 h-4 text-blue-600" />
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Consultation</h4>
          </div>

          {requestStatus ? (
            <div className={`p-5 rounded-2xl border flex flex-col items-center gap-3 text-center ${
              requestStatus === 'APPROVED' ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900/50' : 'bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900/50'
            }`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                requestStatus === 'APPROVED' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
              }`}>
                {requestStatus === 'APPROVED' ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
              </div>
              <div>
                <h5 className={`font-black text-base ${requestStatus === 'APPROVED' ? 'text-emerald-800 dark:text-emerald-400' : 'text-amber-800 dark:text-amber-400'}`}>
                  {requestStatus === 'APPROVED' ? 'Request Approved' : 'Pending Review'}
                </h5>
                <p className={`text-xs font-semibold mt-1 ${requestStatus === 'APPROVED' ? 'text-emerald-600 dark:text-emerald-500' : 'text-amber-600 dark:text-amber-500'}`}>
                  {requestStatus === 'APPROVED'
                    ? 'Your request has been approved. Go to your dashboard to start chatting.'
                    : 'Your request is under review. The clinician will respond shortly.'}
                </p>
              </div>
              {requestStatus === 'APPROVED' && (
                <Button 
                  onClick={() => navigate(`/patient/consultation/${requestId}/chat`)}
                  className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs h-10"
                >
                  Open Chat
                </Button>
              )}
            </div>
          ) : (
            <div className="bg-gradient-to-br from-indigo-600 to-blue-800 rounded-2xl p-5 text-white relative overflow-hidden shadow-xl dark:shadow-blue-900/20 shadow-blue-100">
              <div className="absolute top-0 right-0 p-5 opacity-10 pointer-events-none">
                <Zap className="w-20 h-20 rotate-12" />
              </div>
              {!showRequestForm ? (
                <div className="relative z-10 space-y-4">
                  <div>
                    <h5 className="text-base font-black leading-tight uppercase tracking-tight">Request Consultation</h5>
                    <p className="text-xs font-semibold text-blue-100 mt-1 opacity-80 leading-relaxed">
                      Start a direct secure channel with Dr. {clinic.full_name} to discuss your medical needs.
                    </p>
                  </div>
                  <Button
                    onClick={() => setShowRequestForm(true)}
                    className="w-full bg-white text-blue-700 hover:bg-white/90 font-black text-xs h-11 rounded-xl shadow-xl active:scale-95 transition-all"
                  >
                    Establish Connection
                  </Button>
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 space-y-3">
                  <div className="flex justify-between items-center">
                    <h5 className="text-xs font-black tracking-wider uppercase">Clinical Concern</h5>
                    <button onClick={() => setShowRequestForm(false)} className="text-white/60 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <Textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your concern..."
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40 min-h-[100px] rounded-xl font-semibold text-sm focus:ring-white/30"
                  />
                  <Button
                    onClick={handleSendRequest}
                    disabled={isSending || !message.trim()}
                    className="w-full bg-white text-blue-700 hover:bg-white/90 font-black text-xs h-11 rounded-xl shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    {isSending
                      ? <div className="w-4 h-4 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" />
                      : <><Send className="w-3.5 h-3.5" /> Dispatch Request</>
                    }
                  </Button>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────
const ClinicRadar = () => {
  const { user } = useAuth()
  const { theme } = useTheme()
  const [clinics, setClinics] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [userLocation, setUserLocation] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedClinic, setSelectedClinic] = useState(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [scanRadius, setScanRadius] = useState(50)
  const [showFilters, setShowFilters] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768)
  const { isCollapsed } = useSidebar()

  // Auto-open sidebar when resizing to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setSidebarOpen(true)
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const fetchClinics = useCallback(async (lat, lng, radiusOverride) => {
    setIsLoading(true)
    const effectiveRadius = radiusOverride ?? scanRadius
    console.log(`[Radar] Scanning ${effectiveRadius}km around [${lat}, ${lng}]`)
    try {
      const res = await getNearbyClinics(lat, lng, effectiveRadius)
      if (res.status === 'success') setClinics(res.data)
      else toast.error(res.message)
    } catch (e) {
      console.error(e)
      toast.error('Failed to fetch nearby clinics')
    } finally {
      setIsLoading(false)
    }
  }, [scanRadius])

  const handleGetCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) { toast.error('Geolocation not supported'); return }
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude } }) => {
        setUserLocation({ lat: latitude, lng: longitude })
        fetchClinics(latitude, longitude)
        toast.success('Location synced')
      },
      (err) => {
        console.error(err)
        toast.error('Could not get your location')
        if (user?.latitude && user?.longitude) {
          const lat = parseFloat(user.latitude), lng = parseFloat(user.longitude)
          setUserLocation({ lat, lng })
          fetchClinics(lat, lng)
        }
      },
      { enableHighAccuracy: true }
    )
  }, [user, fetchClinics])

  useEffect(() => {
    if (user?.latitude && user?.longitude && (parseFloat(user.latitude) !== 0 || parseFloat(user.longitude) !== 0)) {
      const lat = parseFloat(user.latitude), lng = parseFloat(user.longitude)
      setUserLocation({ lat, lng })
      fetchClinics(lat, lng)
    } else {
      handleGetCurrentLocation()
    }
  }, []) // eslint-disable-line

  const filteredClinics = clinics.filter(c =>
    c.clinic_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.specialization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.clinic_city?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleDetails = (clinic) => {
    setSelectedClinic(clinic)
    setIsSheetOpen(true)
    // On mobile, close sidebar when selecting a clinic to show the sheet/map
    if (window.innerWidth < 768) setSidebarOpen(false)
  }

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-black overflow-hidden font-sans relative selection:bg-blue-100">
      <PatientSidebar />
      <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'xl:ml-[100px]' : 'xl:ml-[300px]'} h-screen flex relative shadow-xl z-10`}>

      {/* Mobile Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-black/20 backdrop-blur-sm z-20 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* ── LEFT SIDEBAR ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {(sidebarOpen) && (
          <motion.aside
            key="sidebar"
            initial={{ x: '-100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="w-full md:w-[380px] flex-shrink-0 h-full flex flex-col bg-white dark:bg-zinc-950 border-r border-slate-200 dark:border-zinc-800 shadow-xl z-30 absolute md:relative"
          >
            {/* Sidebar Header */}
            <div className="flex-shrink-0 px-4 pt-5 pb-4 border-b border-slate-100 dark:border-zinc-900">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[10px] font-black tracking-[0.2em] text-blue-600 dark:text-blue-400 uppercase">Clinical Radar</p>
                  <h1 className="text-xl font-black text-slate-900 dark:text-white leading-tight flex items-center gap-2 mt-0.5">
                    Nearby Clinics
                    <span className="text-[11px] font-black bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2.5 py-0.5 rounded-lg border border-blue-200 dark:border-blue-800">
                      {filteredClinics.length}
                    </span>
                  </h1>
                </div>
                {/* Close on mobile */}
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="md:hidden w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11 bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 focus:bg-white dark:focus:bg-black focus:border-blue-400 dark:focus:border-blue-500 rounded-xl text-sm font-semibold transition-all text-slate-900 dark:text-zinc-100"
                  placeholder="Search clinics, doctors, city..."
                />
              </div>

              {/* Radius + Filter toggle */}
              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={() => setShowFilters(v => !v)}
                  className={`flex items-center gap-1.5 px-3 h-8 rounded-lg border text-[11px] font-black transition-colors ${
                    showFilters ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                  }`}
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  Filters
                </button>
                <div className="flex-1 flex items-center gap-2 px-3 h-8 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                  <Globe className="w-3 h-3 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                  <span className="text-[11px] font-black text-slate-500 dark:text-zinc-400">{scanRadius} km</span>
                  <div className="flex-1">
                    <Slider
                      value={[scanRadius]}
                      onValueChange={([v]) => setScanRadius(v)}
                      onValueCommit={() => { if (userLocation) fetchClinics(userLocation.lat, userLocation.lng) }}
                      min={1} max={200} step={1}
                      disabled={isLoading}
                      className="h-1"
                    />
                  </div>
                </div>
                <button
                  onClick={handleGetCurrentLocation}
                  className="w-8 h-8 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-300 transition-colors flex-shrink-0"
                >
                  {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Crosshair className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Clinic List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2" style={{ scrollbarWidth: 'thin' }}>
              {isLoading ? (
                [1,2,3,4,5].map(i => (
                  <div key={i} className="h-20 bg-slate-100 rounded-2xl animate-pulse" />
                ))
              ) : filteredClinics.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-zinc-900 rounded-2xl flex items-center justify-center text-slate-300 dark:text-zinc-700 mb-4">
                    <Hospital className="w-8 h-8" />
                  </div>
                  <h3 className="text-sm font-black text-slate-700 mb-1">No clinics found</h3>
                  <p className="text-xs font-semibold text-slate-400 max-w-[200px]">
                    Try increasing your search radius or adjusting filters.
                  </p>
                  <button
                    onClick={handleGetCurrentLocation}
                    className="mt-4 px-4 h-9 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center gap-2 hover:bg-blue-700 transition-colors"
                  >
                    <Crosshair className="w-3.5 h-3.5" /> Re-sync Location
                  </button>
                </div>
              ) : (
                filteredClinics.map(clinic => (
                  <SidebarClinicCard
                    key={clinic.id}
                    clinic={clinic}
                    isSelected={selectedClinic?.id === clinic.id}
                    onClick={() => handleDetails(clinic)}
                  />
                ))
              )}
            </div>

            {/* Sidebar Footer */}
            <div className="flex-shrink-0 px-4 py-3 border-t border-slate-100 dark:border-zinc-900 bg-slate-50 dark:bg-zinc-950">
              <p className="text-[10px] font-semibold text-slate-400 text-center">
                Showing {filteredClinics.length} verified clinics within {scanRadius} km
              </p>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── RIGHT MAP ────────────────────────────────────────────────────── */}
      <div className="flex-1 relative h-full overflow-hidden">

        {/* Mobile sidebar toggle & Global Menu */}
        <div className="absolute top-4 left-4 z-[45] flex items-center gap-2">
          <PatientSidebarTrigger className="shadow-xl" />
          
          {!sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="h-9 px-4 rounded-xl bg-white dark:bg-zinc-900 shadow-xl border border-slate-100 dark:border-zinc-800 flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all active:scale-95 md:hidden"
            >
              <Menu className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-wider">Clinics</span>
            </button>
          )}
        </div>

        <MapLibre
          theme={theme === 'dark' ? 'dark' : 'light'}
          viewport={{
            center: [80.2707, 13.0827],
            zoom: 11
          }}
          className="w-full h-full"
        >
          <Map3DController className="top-4 right-4" />
          <MapLocationSync userLocation={userLocation} />

          {/* User marker */}
          {userLocation && (
            <MapMarker longitude={userLocation.lng} latitude={userLocation.lat}>
              <MarkerContent>
                <div className="relative flex items-center justify-center">
                  <div className="absolute w-10 h-10 bg-rose-500/20 rounded-full animate-ping" />
                  <div className="w-4 h-4 bg-rose-600 rounded-full border-2 border-white shadow-lg relative z-10" />
                </div>
                <MarkerLabel position="bottom" className="bg-white/95 backdrop-blur px-2 py-0.5 rounded-md shadow-sm border border-slate-100 font-black text-[9px] text-rose-600 uppercase mt-1">
                  Your Location
                </MarkerLabel>
              </MarkerContent>
            </MapMarker>
          )}

          {/* Clinic markers */}
          {filteredClinics.map(clinic => (
            <MapMarker
              key={clinic.id}
              longitude={parseFloat(clinic.longitude)}
              latitude={parseFloat(clinic.latitude)}
              onClick={() => handleDetails(clinic)}
            >
              <MarkerContent className="group/marker cursor-pointer">
                <div className="relative flex items-center justify-center">
                  <div className={`absolute w-10 h-10 rounded-full transition-all ${
                    selectedClinic?.id === clinic.id
                      ? 'bg-blue-500/30 animate-ping'
                      : 'bg-blue-500/10 group-hover/marker:bg-blue-500/20'
                  }`} />
                  <div className={`w-8 h-8 rounded-full border-2 border-white shadow-lg relative z-10 flex items-center justify-center transition-transform group-hover/marker:scale-110 ${
                    selectedClinic?.id === clinic.id ? 'bg-blue-700 scale-110' : 'bg-blue-600'
                  }`}>
                    <Hospital className="w-4 h-4 text-white" />
                  </div>
                </div>
                <MarkerLabel position="top" className="bg-white/95 backdrop-blur px-2 py-0.5 rounded-md shadow-sm border border-slate-100 font-black text-[9px] text-blue-700 uppercase opacity-0 group-hover/marker:opacity-100 transition-opacity mt-1">
                  {clinic.clinic_name || clinic.full_name}
                </MarkerLabel>
              </MarkerContent>
            </MapMarker>
          ))}

          <MapControls
            position="bottom-left"
            showZoom
            showCompass
            showLocate
            showFullscreen
            onLocate={(coords) => {
              setUserLocation({ lat: coords.latitude, lng: coords.longitude })
              fetchClinics(coords.latitude, coords.longitude)
            }}
          />
        </MapLibre>


        {/* Map bottom-right info badge */}
        <div className="absolute bottom-6 right-6 z-10">
          <div className="bg-white/95 backdrop-blur rounded-2xl px-4 py-2.5 shadow-xl border border-slate-200 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-[11px] font-black text-slate-600 uppercase tracking-wider">
              {filteredClinics.length} Clinics · {scanRadius} km
            </span>
          </div>
        </div>
      </div>

      {/* ── DETAIL SHEET ─────────────────────────────────────────────────── */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-md p-0 border-none [&>button:first-of-type]:hidden bg-white shadow-2xl overflow-hidden"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Clinic Details</SheetTitle>
            <SheetDescription>View clinic details and request a consultation</SheetDescription>
          </SheetHeader>
          {selectedClinic && (
            <ClinicDetailContent
              clinic={selectedClinic}
              userLocation={userLocation}
              onClose={() => setIsSheetOpen(false)}
            />
          )}
        </SheetContent>
      </Sheet>
      </div>
    </div>
  )
}

export default ClinicRadar
