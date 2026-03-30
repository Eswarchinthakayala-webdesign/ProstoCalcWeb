import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Bell, 
  BellOff,
  ChevronLeft, 
  CheckCircle2, 
  Clock, 
  Info, 
  AlertTriangle,
  Search,
  Loader2,
  Check,
  Calendar,
  Zap,
  Activity,
  ShieldCheck,
  LayoutDashboard,
  Link as LucideLink,
  CheckCheck,
  X,
  SlidersHorizontal
} from 'lucide-react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { getNotifications, markNotificationRead } from '@/services/api'
import ClinicianSidebar, { MobileSidebarTrigger } from '@/components/ClinicianSidebar'
import { useSidebar } from '@/context/SidebarContext'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import NotificationBell from '@/components/NotificationBell'
import PatientSidebar, { PatientSidebarTrigger } from '@/components/PatientSidebar'
import BackgroundOrbs from '@/components/BackgroundOrbs'

const HighlightText = ({ text, highlight }) => {
  if (!highlight.trim() || !text) return <span>{text || ""}</span>
  const regex = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, "gi")
  const parts = text.split(regex)
  
  return (
    <span>
      {parts.map((part, i) => 
        regex.test(part) ? (
          <mark key={i} className="bg-teal-100 text-teal-900 rounded-[2px] px-0.5 font-bold no-underline inline-block leading-tight">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  )
}

/* ═══════════════════════════════════════════════════════════════════
   PREMIUM STAT CARD — Fully responsive with glassmorphism
   ═══════════════════════════════════════════════════════════════════ */
const StatCard = ({ title, value, subtext, icon: Icon, accent, barColor, delay = 0 }) => {
  const accents = {
    teal:   { bg: 'rgba(13,148,136,0.08)', text: '#0d9488', border: 'rgba(13,148,136,0.15)', bar: '#0d9488', glow: 'rgba(13,148,136,0.08)' },
    amber:  { bg: 'rgba(245,158,11,0.08)', text: '#d97706', border: 'rgba(245,158,11,0.15)', bar: '#f59e0b', glow: 'rgba(245,158,11,0.08)' },
    indigo: { bg: 'rgba(99,102,241,0.08)', text: '#6366f1', border: 'rgba(99,102,241,0.15)', bar: '#6366f1', glow: 'rgba(99,102,241,0.08)' },
    rose:   { bg: 'rgba(244,63,94,0.08)', text: '#f43f5e', border: 'rgba(244,63,94,0.15)', bar: '#f43f5e', glow: 'rgba(244,63,94,0.08)' },
    blue:   { bg: 'rgba(59,130,246,0.08)', text: '#3b82f6', border: 'rgba(59,130,246,0.15)', bar: '#3b82f6', glow: 'rgba(59,130,246,0.08)' },
  }
  const t = accents[accent] || accents.teal

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay * 0.08, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="group relative overflow-hidden cursor-default"
      style={{
        background: 'white',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        padding: 'clamp(14px, 3vw, 24px)',
        transition: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      }}
      whileHover={{ y: -3, boxShadow: '0 20px 40px -12px rgba(0,0,0,0.08)' }}
    >
      {/* Top accent bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: t.bar }} />
      
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 'clamp(10px, 2vw, 16px)' }}>
        <div 
          style={{ 
            width: 'clamp(32px, 7vw, 42px)', 
            height: 'clamp(32px, 7vw, 42px)', 
            borderRadius: '12px', 
            background: t.bg, 
            border: `1px solid ${t.border}`, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: t.text,
            transition: 'transform 0.3s ease',
          }}
          className="group-hover:scale-110"
        >
          <Icon style={{ width: 'clamp(16px, 3.5vw, 20px)', height: 'clamp(16px, 3.5vw, 20px)' }} />
        </div>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: t.bar, opacity: 0.35, animation: 'pulse 2s infinite' }} />
      </div>

      <h3 style={{ 
        fontSize: 'clamp(20px, 5vw, 32px)', 
        fontWeight: 900, 
        color: '#0f172a', 
        letterSpacing: '-0.02em', 
        lineHeight: 1, 
        marginBottom: 4 
      }}>
        {value}
      </h3>
      <p style={{ 
        fontSize: 'clamp(8px, 1.8vw, 10px)', 
        fontWeight: 800, 
        color: '#94a3b8', 
        textTransform: 'uppercase', 
        letterSpacing: '0.15em', 
        marginBottom: 'clamp(10px, 2vw, 16px)' 
      }}>
        {title}
      </p>
      
      <div style={{ paddingTop: 'clamp(8px, 1.5vw, 12px)', borderTop: '1px solid #f1f5f9' }}>
        <p style={{ fontSize: 'clamp(8px, 1.6vw, 10px)', color: '#64748b', fontWeight: 700, fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: t.bar, opacity: 0.5, flexShrink: 0 }} />
          {subtext}
        </p>
      </div>
    </motion.div>
  )
}

/* ═══════════════════════════════════════════════════════════════════
   GRID NOTIFICATION CARD — Enhanced for all screen sizes
   ═══════════════════════════════════════════════════════════════════ */
const GridNotificationCard = ({ notif, onMarkRead, themeColor, index = 0, isMobile, highlight = '' }) => {
  const isRead = notif.is_read === 1
  
  const getMeta = () => {
    const title = notif.title.toLowerCase()
    if (title.includes('appointment')) return { icon: Calendar, color: '#d97706', bg: 'rgba(245,158,11,0.06)', border: 'rgba(245,158,11,0.12)', label: 'Schedule' }
    if (title.includes('message')) return { icon: Info, color: '#6366f1', bg: 'rgba(99,102,241,0.06)', border: 'rgba(99,102,241,0.12)', label: 'Intercom' }
    if (title.includes('alert') || title.includes('critical')) return { icon: AlertTriangle, color: '#f43f5e', bg: 'rgba(244,63,94,0.06)', border: 'rgba(244,63,94,0.12)', label: 'Priority' }
    if (title.includes('request')) return { icon: Bell, color: '#0d9488', bg: 'rgba(13,148,136,0.06)', border: 'rgba(13,148,136,0.12)', label: 'Feed' }
    return { icon: Bell, color: themeColor === 'teal' ? '#0d9488' : '#3b82f6', bg: themeColor === 'teal' ? 'rgba(13,148,136,0.06)' : 'rgba(59,130,246,0.06)', border: themeColor === 'teal' ? 'rgba(13,148,136,0.12)' : 'rgba(59,130,246,0.12)', label: 'Feed' }
  }
  
  const meta = getMeta()

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
      whileHover={{ y: -4, boxShadow: '0 20px 40px -12px rgba(0,0,0,0.08)' }}
      onClick={() => !isRead && onMarkRead(notif.id)}
      style={{
        position: 'relative',
        padding: 'clamp(16px, 3vw, 24px)',
        borderRadius: 16,
        border: `1px solid ${isRead ? '#f1f5f9' : '#e2e8f0'}`,
        background: isRead ? 'rgba(248,250,252,0.6)' : 'white',
        opacity: isRead ? 0.6 : 1,
        cursor: isRead ? 'default' : 'pointer',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        minHeight: isMobile ? 'auto' : 'clamp(160px, 20vw, 180px)',
      }}
    >
      {/* Badge */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 'clamp(10px, 2vw, 16px)' }}>
        <div style={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          gap: 5, 
          padding: '4px 10px', 
          borderRadius: 8, 
          background: meta.bg, 
          border: `1px solid ${meta.border}` 
        }}>
          <meta.icon style={{ width: 12, height: 12, color: meta.color }} />
          <span style={{ fontSize: 'clamp(7px, 1.5vw, 9px)', fontWeight: 900, color: meta.color, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            {meta.label}
          </span>
        </div>
        {!isRead && (
          <span style={{ 
            width: 8, height: 8, borderRadius: '50%', 
            background: meta.color, 
            boxShadow: `0 0 8px ${meta.color}40`,
            animation: 'pulse 2s infinite' 
          }} />
        )}
      </div>

      {/* Title */}
      <h4 style={{ 
        fontSize: 'clamp(13px, 2.6vw, 15px)', 
        fontWeight: 800, 
        letterSpacing: '-0.01em', 
        color: isRead ? '#64748b' : '#0f172a', 
        marginBottom: 6, 
        lineHeight: 1.35,
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>
        <HighlightText text={notif.title} highlight={highlight} />
      </h4>
      
      {/* Message */}
      <p style={{ 
        fontSize: 'clamp(11px, 2.2vw, 12px)', 
        lineHeight: 1.65, 
        color: isRead ? '#94a3b8' : '#64748b', 
        fontWeight: isRead ? 500 : 600, 
        marginBottom: 'clamp(12px, 3vw, 24px)',
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>
        <HighlightText text={notif.message} highlight={highlight} />
      </p>

      {/* Footer */}
      <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Clock style={{ width: 13, height: 13, color: '#cbd5e1' }} />
          <span style={{ fontSize: 'clamp(8px, 1.6vw, 10px)', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            {new Date(notif.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' }).toUpperCase()}
          </span>
        </div>
        <div style={{ 
          width: 24, height: 24, borderRadius: '50%', 
          border: `1px solid ${isRead ? 'rgba(13,148,136,0.2)' : '#f1f5f9'}`, 
          background: isRead ? 'rgba(13,148,136,0.06)' : '#fafbfc',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s ease',
        }}>
          <Check style={{ width: 13, height: 13, color: isRead ? '#0d9488' : '#e2e8f0' }} />
        </div>
      </div>
    </motion.div>
  )
}

/* ═══════════════════════════════════════════════════════════════════
   MAIN PAGE COMPONENT
   ═══════════════════════════════════════════════════════════════════ */
const NotificationsPage = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { isCollapsed } = useSidebar()
  const isDesktop = useMediaQuery('(min-width: 1280px)')
  const isMobile = useMediaQuery('(max-width: 640px)')
  const isTablet = useMediaQuery('(max-width: 1024px)')
  const [notifications, setNotifications] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [showMobileSearch, setShowMobileSearch] = useState(false)
  
  const themeColor = user?.role === 'dentist' ? 'teal' : 'blue'
  const primaryColor = themeColor === 'teal' ? '#0d9488' : '#3b82f6'

  const fetchNotifs = async () => {
    try {
      setIsLoading(true)
      const res = await getNotifications(user.id, user.role.toUpperCase())
      if (res.status === 'success') {
        setNotifications(res.data)
      }
    } catch (err) {
      console.error(err)
      toast.error("Failed to load notifications")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (user?.id) fetchNotifs()
  }, [user?.id])

  const handleMarkRead = async (id) => {
    try {
      const res = await markNotificationRead(id)
      if (res.status === 'success') {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n))
        toast.success('Notification marked as read')
      }
    } catch (err) {
      console.error(err)
    }
  }

  const markAllRead = async () => {
    const unread = notifications.filter(n => n.is_read === 0)
    if (unread.length === 0) return
    
    try {
      toast.promise(Promise.all(unread.map(n => markNotificationRead(n.id))), {
        loading: 'Marking all as read...',
        success: () => {
          setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })))
          return 'All notifications marked as read'
        },
        error: 'Failed to update notifications'
      })
    } catch (err) {
      console.error(err)
    }
  }

  const filteredNotifs = notifications.filter(n => {
    const matchesFilter = filter === 'UNREAD' ? n.is_read === 0 : true
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          n.message.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const stats = {
    total: notifications.length,
    unread: notifications.filter(n => n.is_read === 0).length,
    critical: notifications.filter(n => n.title.toLowerCase().includes('alert') || n.title.toLowerCase().includes('critical')).length,
    archived: notifications.filter(n => n.is_read === 1).length
  }

  return (
    <div className="flex h-screen overflow-hidden font-sans selection:bg-blue-100 relative" style={{ background: '#f8fafc' }}>
      {user?.role === 'dentist' ? <ClinicianSidebar /> : (
        <>
          <BackgroundOrbs />
          <PatientSidebar />
        </>
      )}
      
      <motion.div 
        initial={false}
        animate={{ 
          marginLeft: isDesktop ? (isCollapsed ? 100 : 300) : 0,
          transition: { type: 'spring', damping: 25, stiffness: 200 }
        }}
        className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {/* ═══════════════ HEADER ═══════════════ */}
        {/* ═══ HEADER ═══ */}
        <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shrink-0">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-16 sm:h-[72px] flex items-center justify-between gap-4">
              {/* Left: Back + Title */}
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                {user?.role === 'dentist' ? <MobileSidebarTrigger /> : <PatientSidebarTrigger />}
                <button 
                  onClick={() => navigate(-1)} 
                  className="hidden xl:flex w-9 h-9 bg-slate-50 border border-slate-200 rounded-lg items-center justify-center text-slate-400 hover:text-teal-600 hover:border-teal-200 transition-all active:scale-95 shrink-0"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="min-w-0">
                  <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-none">Activity Feed</h1>
                  <p className="text-[11px] text-slate-400 font-medium mt-0.5 hidden sm:flex items-center gap-2">
                    <span className="text-teal-600 font-semibold flex items-center gap-1">
                      <Activity className="w-3 h-3" />
                      Neural Protocol
                    </span>
                    <span className="text-slate-300">·</span>
                    <span>V-2.40 Live Intelligence</span>
                  </p>
                </div>
              </div>

              {/* Right: Actions */}
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="relative hidden md:block w-48 lg:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input 
                    className="pl-9 h-9 bg-slate-50 border-slate-200 rounded-lg text-sm font-medium focus:ring-teal-500 focus:border-teal-400 transition-all" 
                    placeholder="Query activity..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <NotificationBell />

                <Link to={user?.role === 'patient' ? '/dashboard/patient/profile' : '/dentist/profile'} className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-lg border border-slate-200 bg-white hover:border-teal-200 hover:bg-teal-50/30 transition-all cursor-pointer">
                  <div className={`w-8 h-8 ${user?.role === 'patient' ? 'bg-blue-600' : 'bg-teal-600'} rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-sm`}>
                    {user?.full_name?.charAt(0)}
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-semibold text-slate-800 leading-none">{user?.role === 'patient' ? user?.full_name?.split(' ')[0] : `Dr. ${user?.full_name?.split(' ')[0]}`}</p>
                    <p className={`text-[9px] font-medium ${user?.role === 'patient' ? 'text-blue-600' : 'text-teal-600'} mt-0.5 uppercase tracking-wider`}>{user?.role === 'patient' ? 'Verified Patient' : 'Clinician'}</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
          
          <AnimatePresence>
            {showMobileSearch && isTablet && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-white border-t border-slate-100 px-4 py-3 md:hidden overflow-hidden"
              >
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input 
                    className="pl-9 h-11 bg-slate-50 border-slate-100 rounded-xl text-sm font-medium"
                    placeholder="Search activity..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* ═══════════════ MAIN CONTENT ═══════════════ */}
        <main style={{ 
          flex: 1, 
          maxWidth: 1600, 
          margin: '0 auto', 
          width: '100%', 
          padding: isMobile ? '20px 12px' : 'clamp(24px, 4vw, 48px) clamp(16px, 3vw, 32px)',
        }}>
          
          {/* ── KPI Stats Grid ── */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', 
            gap: isMobile ? 10 : 'clamp(12px, 2vw, 24px)', 
            marginBottom: isMobile ? 24 : 'clamp(28px, 4vw, 48px)' 
          }}>
            <StatCard title="Total Signals" value={stats.total} subtext="Full activity cluster" icon={Activity} accent="indigo" delay={0} />
            <StatCard title="Priority Nodes" value={stats.unread} subtext="Pending interaction" icon={AlertTriangle} accent="amber" delay={1} />
            <StatCard title="Critical Alerts" value={stats.critical} subtext="System level warnings" icon={Zap} accent="rose" delay={2} />
            <StatCard title="Verified Data" value={stats.archived} subtext="Historical records" icon={CheckCircle2} accent="blue" delay={3} />
          </div>

          {/* ── Filter & Search — Responsive ── */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.35 }}
            style={{ 
              display: 'flex', 
              flexDirection: isMobile ? 'column' : 'row', 
              alignItems: isMobile ? 'stretch' : 'center', 
              justifyContent: 'space-between', 
              gap: isMobile ? 12 : 16, 
              marginBottom: isMobile ? 24 : 'clamp(28px, 4vw, 48px)' 
            }}
          >
            {/* Tab Filters */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center',
              gap: isMobile ? 6 : 0,
              flexWrap: 'wrap',
            }}>
              <div style={{ 
                display: 'flex', 
                background: '#f8fafc', 
                padding: 5, 
                borderRadius: 999, 
                border: '1px solid #f1f5f9',
              }}>
                {['ALL', 'UNREAD'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    style={{
                      padding: isMobile ? '8px 20px' : '9px 28px',
                      borderRadius: 999,
                      fontSize: isMobile ? 9 : 10,
                      fontWeight: 900,
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                      border: filter === f ? '1px solid #e2e8f0' : '1px solid transparent',
                      background: filter === f ? 'white' : 'transparent',
                      color: filter === f ? primaryColor : '#94a3b8',
                      boxShadow: filter === f ? '0 1px 3px rgba(0,0,0,0.04)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {f === 'ALL' ? 'Universal Stack' : 'Priority Stream'}
                  </button>
                ))}
              </div>

              {/* Mark All Read button */}
              {stats.unread > 0 && (
                <button
                  onClick={markAllRead}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: isMobile ? '7px 12px' : '8px 16px',
                    borderRadius: 999,
                    border: '1px solid #e2e8f0',
                    background: 'white',
                    fontSize: isMobile ? 9 : 10,
                    fontWeight: 800,
                    color: primaryColor,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    whiteSpace: 'nowrap',
                    marginLeft: isMobile ? 0 : 10,
                  }}
                  className="hover:bg-teal-50 hover:border-teal-200 active:scale-95"
                >
                  <CheckCheck style={{ width: 13, height: 13 }} />
                  Mark all read
                </button>
              )}
            </div>
            
            {/* Desktop inline search (below tabs for tablet) */}
            {!isMobile && isTablet && (
              <div style={{ position: 'relative', width: '100%', maxWidth: 400 }}>
                <Search style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#94a3b8' }} />
                <Input 
                  type="text"
                  placeholder="Search notifications..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 h-11 bg-slate-50 border-slate-100 rounded-full text-[12px] font-semibold text-slate-600 focus:ring-teal-500/5 focus:border-teal-400 transition-all placeholder:text-slate-300"
                />
              </div>
            )}

            {/* Desktop search large */}
            {!isTablet && (
              <div style={{ position: 'relative', width: '100%', maxWidth: 380 }}>
                <Search style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#94a3b8' }} />
                <Input 
                  type="text"
                  placeholder="Query activity logs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 h-12 bg-slate-50 border-slate-100 rounded-full text-xs font-bold text-slate-700 focus:ring-teal-500/5 focus:border-teal-400 transition-all placeholder:text-slate-300"
                />
              </div>
            )}
          </motion.div>

          {/* ── Notification Grid Feed ── */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: isMobile 
              ? '1fr' 
              : isTablet 
                ? 'repeat(2, 1fr)' 
                : isDesktop 
                  ? 'repeat(auto-fill, minmax(280px, 1fr))'
                  : 'repeat(3, 1fr)',
            gap: isMobile ? 10 : 'clamp(12px, 2vw, 20px)', 
          }}>
            {isLoading ? (
              <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: isMobile ? '60px 20px' : '100px 20px' }}>
                <div style={{ position: 'relative' }}>
                  <Loader2 style={{ width: 40, height: 40, color: primaryColor, animation: 'spin 1s linear infinite' }} />
                  <div style={{ position: 'absolute', inset: 0, filter: 'blur(14px)', opacity: 0.18, background: primaryColor, animation: 'pulse 2s infinite' }} />
                </div>
                <p style={{ fontSize: 10, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.2em', marginTop: 24, animation: 'pulse 2s infinite', textAlign: 'center' }}>
                  Loading notifications...
                </p>
              </div>
            ) : filteredNotifs.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ 
                  gridColumn: '1 / -1', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  padding: isMobile ? '60px 20px' : '100px 20px', 
                  background: 'rgba(255,255,255,0.5)', 
                  border: '2px dashed #e2e8f0', 
                  borderRadius: isMobile ? 24 : 40, 
                  textAlign: 'center' 
                }}
              >
                <div style={{ 
                  width: isMobile ? 64 : 80, 
                  height: isMobile ? 64 : 80, 
                  borderRadius: isMobile ? 20 : 28, 
                  border: '1px solid #f1f5f9', 
                  background: 'white', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  marginBottom: isMobile ? 16 : 28,
                  boxShadow: '0 8px 25px rgba(100,116,139,0.08)',
                }}>
                  <BellOff style={{ width: isMobile ? 28 : 36, height: isMobile ? 28 : 36, color: '#e2e8f0' }} />
                </div>
                <h3 style={{ fontSize: isMobile ? 18 : 22, fontWeight: 900, color: '#0f172a', letterSpacing: '-0.02em' }}>
                  No Notifications
                </h3>
                <p style={{ fontSize: isMobile ? 11 : 12, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 10, maxWidth: 320, lineHeight: 1.6 }}>
                  {filter === 'UNREAD' ? 'All caught up! No unread notifications.' : 'No notifications found matching your search.'}
                </p>
                <Button 
                  onClick={() => { setFilter('ALL'); setSearchQuery(''); }}
                  variant="outline" 
                  style={{
                    marginTop: isMobile ? 20 : 28,
                    borderRadius: 14,
                    border: '1px solid #e2e8f0',
                    color: '#475569',
                    fontWeight: 800,
                    fontSize: 10,
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                    padding: '0 28px',
                    height: isMobile ? 40 : 46,
                    transition: 'all 0.2s ease',
                  }}
                  className="hover:bg-white hover:border-slate-300 hover:shadow-lg active:scale-95"
                >
                  Reset Filters
                </Button>
              </motion.div>
            ) : (
              <AnimatePresence mode="popLayout">
                {filteredNotifs.map((notif, idx) => (
                  <GridNotificationCard 
                    key={notif.id} 
                    notif={notif} 
                    onMarkRead={handleMarkRead} 
                    themeColor={themeColor}
                    index={idx}
                    isMobile={isMobile}
                    highlight={searchQuery}
                  />
                ))}
              </AnimatePresence>
            )}
          </div>

          {/* ── Footer ── */}
          <footer style={{ 
            marginTop: isMobile ? 40 : 60, 
            padding: isMobile ? '24px 0' : '40px 0', 
            borderTop: '1px solid rgba(226,232,240,0.5)', 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            textAlign: 'center', 
            gap: isMobile ? 20 : 28 
          }}>
            <div style={{ 
              display: 'flex', 
              flexDirection: isMobile ? 'column' : 'row', 
              alignItems: 'center', 
              gap: isMobile ? 20 : 'clamp(32px, 6vw, 72px)' 
            }}>
              {[
                { icon: ShieldCheck, title: 'End-to-End Encryption', sub: 'Interaction Secure' },
                { icon: LayoutDashboard, title: 'Cloud Synchronized', sub: 'Global Availability' },
              ].map(({ icon: FIcon, title, sub }) => (
                <div key={title} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ 
                    width: isMobile ? 40 : 48, 
                    height: isMobile ? 40 : 48, 
                    borderRadius: 14, 
                    background: '#f8fafc', 
                    border: '1px solid #f1f5f9',
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    color: '#94a3b8', 
                    marginBottom: 10 
                  }}>
                    <FIcon style={{ width: isMobile ? 18 : 22, height: isMobile ? 18 : 22 }} />
                  </div>
                  <p style={{ fontSize: isMobile ? 9 : 10, fontWeight: 900, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                    {title}
                  </p>
                  <p style={{ fontSize: 9, fontWeight: 500, color: '#94a3b8', textTransform: 'uppercase', marginTop: 3 }}>
                    {sub}
                  </p>
                </div>
              ))}
            </div>
            <p style={{ 
              maxWidth: 400, 
              fontSize: isMobile ? 9 : 10, 
              color: '#94a3b8', 
              fontWeight: 600, 
              lineHeight: 1.7, 
              textTransform: 'uppercase', 
              letterSpacing: '0.08em', 
              opacity: 0.6,
              padding: '0 16px',
            }}>
              All activities are logged and verified via the clinical audit protocol. Notifications are automatically purged after 90 days of inactivity.
            </p>
          </footer>
        </main>
      </motion.div>

      {/* Global Keyframe Animations */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  )
}

export default NotificationsPage
