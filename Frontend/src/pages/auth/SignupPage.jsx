import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import {
  Building2, LockKeyhole, ArrowRight, UserSquare2,
  Fingerprint, Mail, Sparkles, ShieldCheck, Cpu,
  Eye, EyeOff, ChevronLeft, CheckCircle2, Circle
} from 'lucide-react'
import { toast } from 'sonner'
import { signupDentist } from '@/services/api'
import { Phone } from 'lucide-react'
import Logo from '@/components/Logo'
import { cn } from '@/lib/utils'

/* ─── Feature row (left panel) ──────────────────────────────────────────────── */
const Feature = ({ icon: Icon, title, desc, delay }) => (
  <motion.div
    initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.6, delay }}
    className="flex items-start gap-4"
  >
    <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-400/20 flex items-center justify-center shrink-0">
      <Icon className="w-4.5 h-4.5 text-teal-300" />
    </div>
    <div>
      <p className="text-[14px] font-bold text-white leading-tight">{title}</p>
      <p className="text-[12px] text-teal-100/55 font-medium leading-relaxed mt-0.5">{desc}</p>
    </div>
  </motion.div>
)

/* ─── Input field ────────────────────────────────────────────────────────────── */
const Field = ({ icon: Icon, placeholder, type = 'text', value, onChange }) => {
  const [show, setShow] = useState(false)
  const isPwd = type === 'password'
  return (
    <div className="relative group/field">
      <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within/field:text-teal-600 transition-colors pointer-events-none" />
      <input
        type={isPwd ? (show ? 'text' : 'password') : type}
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        required
        className={cn(
          'w-full h-11 rounded-xl text-[13px] font-medium text-slate-700',
          'bg-slate-50 border border-slate-200',
          'placeholder:text-slate-400',
          'focus:outline-none focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-500/10',
          'transition-all duration-150',
          isPwd ? 'pl-11 pr-11' : 'pl-11 pr-4'
        )}
      />
      {isPwd && (
        <button
          type="button" onClick={() => setShow(v => !v)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-600 transition-colors focus:outline-none"
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      )}
    </div>
  )
}

/* ─── Password requirement row ───────────────────────────────────────────────── */
const PwdReq = ({ met, text }) => (
  <div className={cn('flex items-center gap-2 text-[11px] font-semibold transition-colors', met ? 'text-teal-600' : 'text-slate-400')}>
    {met
      ? <CheckCircle2 className="w-3.5 h-3.5 text-teal-500 shrink-0" />
      : <Circle       className="w-3.5 h-3.5 shrink-0" />
    }
    {text}
  </div>
)

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN
══════════════════════════════════════════════════════════════════════════════ */
const SignupPage = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    fullName: '', clinicName: '', licenseNumber: '', phone: '', email: '', password: ''
  })
  const [certified,  setCertified]  = useState(false)
  const [isLoading,  setIsLoading]  = useState(false)

  // Strict Validations
  const nameValid    = formData.fullName.trim().length > 2 && !/[0-9]/.test(formData.fullName);
  const licenseValid = /^\d{10}$/.test(formData.licenseNumber);
  const emailValid   = formData.email.toLowerCase().endsWith('@gmail.com');
  const phoneValid   = /^[6-9]\d{9}$/.test(formData.phone);
  
  const pwd         = formData.password
  const hasLength   = pwd.length >= 6
  const hasUpper    = /[A-Z]/.test(pwd)
  const hasNumber   = /[0-9]/.test(pwd)
  const hasSpecial  = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd)
  const pwdValid    = hasLength && hasUpper && hasNumber && hasSpecial

  const formReady = nameValid && licenseValid && emailValid && phoneValid && pwdValid && certified;

  const set = (field, val) => setFormData(p => ({ ...p, [field]: val }))

  const handleSignup = async e => {
    e.preventDefault()
    if (!formReady) return
    setIsLoading(true)
    try {
      const res = await signupDentist({
        full_name:      formData.fullName,
        clinic_name:    formData.clinicName,
        license_number: formData.licenseNumber,
        phone:          formData.phone,
        email:          formData.email,
        password:       formData.password,
      })
      if (res.status === 'success') {
        toast.success('Application submitted. Your credentials are being verified.')
        navigate('/login/clinician')
      } else {
        toast.error(res.message || 'Registration failed. Please try again.')
      }
    } catch {
      toast.error('Unable to connect. Please check your internet and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row overflow-hidden font-sans selection:bg-teal-100">

      {/* ══ LEFT — branding panel ══════════════════════════════════════════ */}
      <div className="hidden lg:flex lg:w-[42%] bg-[#0D3540] relative overflow-hidden flex-col justify-between p-12 xl:p-16">

        {/* Dot grid */}
        <div className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: 'radial-gradient(#2dd4bf 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        {/* Glow blobs */}
        <div className="absolute top-[-80px] right-[-80px] w-80 h-80 bg-teal-500/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-80px] left-[-80px] w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px]" />

        <div className="relative z-10 space-y-10">
          {/* Logo */}
          <Link to="/"><Logo theme="dark" variant="dentist" /></Link>

          {/* Headline */}
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="space-y-3 pt-8"
          >
            <h1 className="text-4xl xl:text-5xl font-extrabold text-white leading-tight tracking-tight">
              Better dental care <br />
              <span className="text-teal-400">starts here.</span>
            </h1>
            <p className="text-[14px] text-teal-100/60 font-medium leading-relaxed max-w-sm">
              Create your clinician account and access smart treatment planning, automated cost calculations, and patient management tools.
            </p>
          </motion.div>

          {/* Features */}
          <div className="space-y-5 pt-4">
            <Feature icon={Sparkles}   title="Automated pricing"        desc="Accurate treatment quotes — no manual calculations needed."         delay={0.35} />
            <Feature icon={ShieldCheck} title="Secure & compliant"      desc="Your patient data is encrypted and stored safely at all times."       delay={0.45} />
            <Feature icon={Cpu}         title="Consistent protocols"    desc="Standardised decision support for reliable, reproducible planning."   delay={0.55} />
          </div>
        </div>

        {/* Bottom pill */}
        <div className="relative z-10 flex items-center gap-2 pt-8">
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-[11px] font-bold text-teal-300/60 uppercase tracking-wider">Systems operational</span>
        </div>
      </div>

      {/* ══ RIGHT — form panel ════════════════════════════════════════════ */}
      <div className="flex-1 flex items-start lg:items-center justify-center p-6 sm:p-10 lg:p-12 relative overflow-y-auto">

        {/* Dot grid */}
        <div className="absolute inset-0 pointer-events-none opacity-30"
          style={{ backgroundImage: 'radial-gradient(#e2e8f0 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }} />

        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md relative z-10 py-8 lg:py-0"
        >
          {/* Back to login */}
          <Link
            to="/login/clinician"
            className="inline-flex items-center gap-2 mb-6 text-[12px] font-semibold text-slate-500 hover:text-teal-600 transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center group-hover:border-teal-200 group-hover:bg-teal-50 transition-all">
              <ChevronLeft className="w-3.5 h-3.5" />
            </div>
            Back to sign in
          </Link>

          {/* Mobile logo */}
          <div className="lg:hidden mb-7 space-y-1">
            <Logo variant="dentist" />
            <h2 className="text-[22px] font-bold text-slate-900 tracking-tight mt-4">Create your account</h2>
            <p className="text-[13px] font-medium text-slate-500">Register your clinical credentials to get started.</p>
          </div>

          {/* Form card */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 relative">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-teal-500" />

            <div className="px-7 py-5 border-b border-slate-100 flex items-center gap-3 bg-slate-50/40">
              <div className="w-8 h-8 bg-teal-50 border border-teal-100 rounded-lg flex items-center justify-center">
                <UserSquare2 className="w-4 h-4 text-teal-600" />
              </div>
              <div>
                <p className="text-[14px] font-bold text-slate-900 leading-tight hidden lg:block">Create your account</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] hidden lg:block mt-0.5">Register your clinical credentials</p>
                <p className="text-[12px] font-semibold text-slate-600 lg:hidden">Clinical registration</p>
              </div>
            </div>

            <form onSubmit={handleSignup} className="px-7 py-6 space-y-4">

              {/* Fields */}
              <div className="space-y-1">
                <Field icon={UserSquare2} placeholder="Full name" value={formData.fullName} onChange={v => set('fullName', v)} />
                {formData.fullName && !nameValid && <p className="text-[10px] text-red-500 font-semibold px-1">Names cannot contain numbers.</p>}
              </div>
              <Field icon={Building2}  placeholder="Clinic name" value={formData.clinicName} onChange={v => set('clinicName', v)} />
              <div className="space-y-1">
                <Field icon={Fingerprint} placeholder="Medical license number" value={formData.licenseNumber} onChange={v => set('licenseNumber', v.toUpperCase())} />
                {formData.licenseNumber && !licenseValid && <p className="text-[10px] text-red-500 font-semibold px-1">Must be exactly 10 digits.</p>}
              </div>
              <div className="space-y-1">
                <Field icon={Mail} placeholder="Gmail address (@gmail.com only)" value={formData.email} onChange={v => set('email', v)} type="email" />
                {formData.email && !emailValid && <p className="text-[10px] text-red-500 font-semibold px-1">Only @gmail.com addresses are allowed.</p>}
              </div>
              <div className="space-y-1">
                <Field icon={Phone} placeholder="Phone number (starts 6-9)" value={formData.phone} onChange={v => set('phone', v)} type="tel" />
                {formData.phone && !phoneValid && <p className="text-[10px] text-red-500 font-semibold px-1">10 digits, starting with 6, 7, 8, or 9.</p>}
              </div>

              {/* Password + requirements */}
              <div className="space-y-3">
                <Field icon={LockKeyhole} placeholder="Create a password" value={formData.password} onChange={v => set('password', v)} type="password" />

                {formData.password.length > 0 && (
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 grid grid-cols-2 gap-2">
                    <PwdReq met={hasLength}  text="6+ characters" />
                    <PwdReq met={hasUpper}   text="Uppercase letter" />
                    <PwdReq met={hasNumber}  text="At least one number" />
                    <PwdReq met={hasSpecial} text="Special character" />
                  </div>
                )}
              </div>

              {/* Certification checkbox */}
              <div
                onClick={() => setCertified(v => !v)}
                className={cn(
                  'flex items-start gap-3 p-4 rounded-xl border cursor-pointer select-none transition-all duration-150',
                  certified ? 'bg-teal-50/50 border-teal-100' : 'bg-slate-50 border-slate-100 hover:border-slate-200'
                )}
              >
                <div className={cn(
                  'mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all duration-150',
                  certified ? 'bg-teal-500 border-teal-500' : 'bg-white border-slate-300'
                )}>
                  {certified && <CheckCircle2 className="w-3 h-3 text-white" />}
                </div>
                <p className="text-[12px] font-medium text-slate-600 leading-relaxed">
                  I confirm that I hold a valid clinical licence and agree to the{' '}
                  <span className="text-teal-600 font-semibold">Terms of Service</span>.
                </p>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading || !formReady}
                className={cn(
                  'w-full h-11 rounded-xl text-[13px] font-bold text-white',
                  'bg-[#0D3540] hover:bg-[#0D3540]/90',
                  'shadow-sm',
                  'disabled:opacity-40 disabled:pointer-events-none',
                  'transition-all duration-150',
                  'flex items-center justify-center gap-2'
                )}
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating account…
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>

              {/* Sign in link */}
              <p className="text-center text-[12px] font-medium text-slate-400">
                Already have an account?{' '}
                <Link to="/login/clinician" className="text-teal-600 font-semibold hover:text-teal-700 transition-colors">
                  Sign in
                </Link>
              </p>
            </form>
          </div>

          {/* Footer note */}
          <p className="text-center text-[11px] font-medium text-slate-400 mt-5 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3 h-3" />
            Your data is encrypted and never shared.
          </p>
        </motion.div>
      </div>
    </div>
  )
}

export default SignupPage