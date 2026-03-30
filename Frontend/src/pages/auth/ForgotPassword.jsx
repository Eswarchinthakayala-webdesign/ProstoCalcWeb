import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import {
  Mail, KeyRound, ArrowRight, ShieldCheck,
  ChevronLeft, CheckCircle2, Circle, Stethoscope,
  UserCircle, Lock, RefreshCcw, Eye, EyeOff
} from 'lucide-react'
import { toast } from 'sonner'
import Logo from '@/components/Logo'
import { cn } from '@/lib/utils'
import { forgotPassword, verifyOtp, resetPassword } from '@/services/api'

/* ─── Password requirement row ───────────────────────────────────────────────── */
const PwdReq = ({ met, text, color }) => (
  <div className={cn(
    'flex items-center gap-2 text-[11px] font-semibold transition-colors',
    met ? (color === 'teal' ? 'text-teal-600' : 'text-blue-600') : 'text-slate-400'
  )}>
    {met
      ? <CheckCircle2 className={cn('w-3.5 h-3.5 shrink-0', color === 'teal' ? 'text-teal-500' : 'text-blue-500')} />
      : <Circle className="w-3.5 h-3.5 shrink-0" />
    }
    {text}
  </div>
)

/* ─── Shared input ───────────────────────────────────────────────────────────── */
const Field = ({ icon: Icon, placeholder, type = 'text', value, onChange, maxLength, color = 'blue', tracking = false }) => {
  const [show, setShow] = useState(false)
  const isPwd = type === 'password'
  return (
    <div className="relative group/field">
      <Icon className={cn(
        'absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors pointer-events-none',
        color === 'teal' ? 'group-focus-within/field:text-teal-600' : 'group-focus-within/field:text-blue-600'
      )} />
      <input
        type={isPwd ? (show ? 'text' : 'password') : type}
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        maxLength={maxLength}
        required
        className={cn(
          'w-full h-11 rounded-xl text-[13px] font-medium text-slate-700',
          'bg-slate-50 border border-slate-200',
          'placeholder:text-slate-400',
          'focus:outline-none focus:bg-white focus:ring-2 transition-all duration-150',
          color === 'teal' ? 'focus:border-teal-400 focus:ring-teal-500/10' : 'focus:border-blue-400 focus:ring-blue-500/10',
          tracking ? 'tracking-[0.4em] text-[16px] font-bold' : '',
          isPwd ? 'pl-11 pr-11' : 'pl-11 pr-4'
        )}
      />
      {isPwd && (
        <button
          type="button" onClick={() => setShow(v => !v)}
          className={cn(
            'absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors focus:outline-none',
            color === 'teal' ? 'hover:text-teal-600' : 'hover:text-blue-600'
          )}
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      )}
    </div>
  )
}

/* ─── Step progress dots ─────────────────────────────────────────────────────── */
const StepDots = ({ step, color }) => (
  <div className="flex items-center justify-center gap-2 pt-2 pb-1">
    {[1, 2, 3].map(s => (
      <div key={s} className={cn(
        'rounded-full transition-all duration-300',
        s === step
          ? cn('w-5 h-1.5', color === 'teal' ? 'bg-teal-500' : 'bg-blue-500')
          : s < step
          ? cn('w-1.5 h-1.5', color === 'teal' ? 'bg-teal-300' : 'bg-blue-300')
          : 'w-1.5 h-1.5 bg-slate-200'
      )} />
    ))}
  </div>
)

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN
══════════════════════════════════════════════════════════════════════════════ */
const ForgotPassword = () => {
  const navigate = useNavigate()
  const [step,            setStep]            = useState(1)
  const [loading,         setLoading]         = useState(false)
  const [role,            setRole]            = useState('patient')
  const [email,           setEmail]           = useState('')
  const [otp,             setOtp]             = useState('')
  const [password,        setPassword]        = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const color = role === 'dentist' ? 'teal' : 'blue'

  const hasLength  = password.length >= 6
  const hasUpper   = /[A-Z]/.test(password)
  const hasNumber  = /[0-9]/.test(password)
  const hasSpecial = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)
  const pMatch     = password && password === confirmPassword
  const pValid     = hasLength && hasUpper && hasNumber && hasSpecial && pMatch

  const handleSendOTP = async (e) => {
    e?.preventDefault()
    if (!email) return toast.error('Please enter your email address.')
    setLoading(true)
    try {
      const res = await forgotPassword(email, role)
      if (res.status === 'success') { toast.success(res.message || 'Code sent to your email.'); setStep(2) }
      else toast.error(res.message || 'Failed to send code.')
    } catch (err) { toast.error('Unable to connect. Please try again.') }
    finally { setLoading(false) }
  }

  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    if (!otp) return toast.error('Please enter the verification code.')
    setLoading(true)
    try {
      const res = await verifyOtp(email, role, otp)
      if (res.status === 'success') { toast.success('Identity verified.'); setStep(3) }
      else toast.error(res.message || 'Incorrect code. Please try again.')
    } catch { toast.error('Unable to connect. Please try again.') }
    finally { setLoading(false) }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    if (!pValid) return toast.error('Please meet all password requirements.')
    setLoading(true)
    try {
      const res = await resetPassword({ email, role, password, otp })
      if (res.status === 'success') {
        toast.success('Password updated. You can now sign in.')
        navigate(role === 'dentist' ? '/login/clinician' : '/login/patient')
      } else toast.error(res.message || 'Failed to reset password.')
    } catch { toast.error('Unable to connect. Please try again.') }
    finally { setLoading(false) }
  }

  /* ── Left panel copy ── */
  const panelCopy = {
    1: { h: <>Recover your <br /><span className={color === 'teal' ? 'text-teal-400' : 'text-blue-400'}>account.</span></>, p: "Enter your email address and we'll send you a one-time verification code." },
    2: { h: <>Verify your <br /><span className={color === 'teal' ? 'text-teal-400' : 'text-blue-400'}>identity.</span></>, p: `We sent a 6-digit code to ${email}. Enter it below to continue.` },
    3: { h: <>Set a new <br /><span className={color === 'teal' ? 'text-teal-400' : 'text-blue-400'}>password.</span></>, p: "Choose a strong password to secure your account." },
  }

  const stepIcon = { 1: RefreshCcw, 2: ShieldCheck, 3: Lock }
  const stepTitle = { 1: 'Forgot password', 2: 'Verify code', 3: 'New password' }
  const StepIcon = stepIcon[step]

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row overflow-hidden font-sans selection:bg-teal-100">

      {/* ══ LEFT — branding panel ══════════════════════════════════════════ */}
      <div className={cn(
        'hidden lg:flex lg:w-[42%] relative overflow-hidden flex-col justify-between p-12 xl:p-16 transition-colors duration-500',
        role === 'dentist' ? 'bg-[#0D3540]' : 'bg-[#0D2659]'
      )}>
        {/* Dot grid */}
        <div className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: `radial-gradient(${role === 'dentist' ? '#2dd4bf' : '#60a5fa'} 1px, transparent 1px)`, backgroundSize: '32px 32px' }} />
        <div className={cn('absolute top-[-80px] right-[-80px] w-80 h-80 rounded-full blur-[100px] transition-colors duration-700', role === 'dentist' ? 'bg-teal-500/20' : 'bg-blue-500/20')} />
        <div className="absolute bottom-[-80px] left-[-80px] w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px]" />

        <div className="relative z-10 space-y-10">
          <Link to="/"><Logo theme="dark" variant={role} /></Link>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4 }}
              className="space-y-4 pt-8"
            >
              <h1 className="text-4xl xl:text-5xl font-extrabold text-white leading-tight tracking-tight">
                {panelCopy[step].h}
              </h1>
              <p className={cn('text-[14px] font-medium leading-relaxed max-w-sm', role === 'dentist' ? 'text-teal-100/60' : 'text-blue-100/60')}>
                {panelCopy[step].p}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Step progress */}
          <div className="flex items-center gap-4 pt-4">
            {[
              { n: 1, label: 'Email' },
              { n: 2, label: 'Verify' },
              { n: 3, label: 'Reset' },
            ].map(({ n, label }, i) => (
              <React.Fragment key={n}>
                <div className="flex items-center gap-2">
                  <div className={cn(
                    'w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold border transition-all',
                    n < step  ? (role === 'dentist' ? 'bg-teal-500 border-teal-500 text-white' : 'bg-blue-500 border-blue-500 text-white') :
                    n === step ? 'bg-white/15 border-white/20 text-white' :
                    'bg-white/5 border-white/10 text-white/30'
                  )}>
                    {n < step ? <CheckCircle2 className="w-3.5 h-3.5" /> : n}
                  </div>
                  <span className={cn('text-[11px] font-semibold', n === step ? 'text-white' : 'text-white/30')}>{label}</span>
                </div>
                {i < 2 && <div className={cn('flex-1 h-px', n < step ? (role === 'dentist' ? 'bg-teal-500/50' : 'bg-blue-500/50') : 'bg-white/10')} />}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 pt-8">
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          <span className={cn('text-[11px] font-bold uppercase tracking-wider', role === 'dentist' ? 'text-teal-300/60' : 'text-blue-300/60')}>
            Systems operational
          </span>
        </div>
      </div>

      {/* ══ RIGHT — form panel ════════════════════════════════════════════ */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-12 relative overflow-y-auto">
        <div className="absolute inset-0 pointer-events-none opacity-30"
          style={{ backgroundImage: 'radial-gradient(#e2e8f0 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }} />

        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md relative z-10"
        >
          {/* Back to sign in */}
          <Link
            to={role === 'dentist' ? '/login/clinician' : '/login/patient'}
            className={cn(
              'inline-flex items-center gap-2 mb-8 text-[12px] font-semibold text-slate-500 transition-colors group',
              role === 'dentist' ? 'hover:text-teal-600' : 'hover:text-blue-600'
            )}
          >
            <div className={cn(
              'w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center transition-all',
              role === 'dentist' ? 'group-hover:border-teal-200 group-hover:bg-teal-50' : 'group-hover:border-blue-200 group-hover:bg-blue-50'
            )}>
              <ChevronLeft className="w-3.5 h-3.5" />
            </div>
            Back to sign in
          </Link>

          {/* Form card */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 relative">
            <div className={cn('absolute top-0 left-0 right-0 h-[3px] transition-colors duration-500', color === 'teal' ? 'bg-teal-500' : 'bg-blue-500')} />

            {/* Card header */}
            <div className="px-7 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/40">
              <div className="flex items-center gap-3">
                <div className={cn(
                  'w-8 h-8 border rounded-lg flex items-center justify-center',
                  color === 'teal' ? 'bg-teal-50 border-teal-100' : 'bg-blue-50 border-blue-100'
                )}>
                  <StepIcon className={cn('w-4 h-4', color === 'teal' ? 'text-teal-600' : 'text-blue-600')} />
                </div>
                <div>
                  <p className="text-[14px] font-bold text-slate-900 leading-tight">{stepTitle[step]}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mt-0.5">
                    Step {step} of 3
                  </p>
                </div>
              </div>
              <StepDots step={step} color={color} />
            </div>

            <div className="px-7 py-6">

              {/* ── STEP 1: Email ── */}
              {step === 1 && (
                <form onSubmit={handleSendOTP} className="space-y-5">

                  {/* Role toggle */}
                  <div className="p-1 bg-slate-100 rounded-xl flex gap-1">
                    <button
                      type="button"
                      onClick={() => setRole('patient')}
                      className={cn(
                        'flex-1 py-2 text-[12px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5',
                        role === 'patient' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                      )}
                    >
                      <UserCircle className="w-3.5 h-3.5" /> Patient
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('dentist')}
                      className={cn(
                        'flex-1 py-2 text-[12px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5',
                        role === 'dentist' ? 'bg-teal-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
                      )}
                    >
                      <Stethoscope className="w-3.5 h-3.5" /> Clinician
                    </button>
                  </div>

                  <Field icon={Mail} placeholder="Email address" type="email" value={email} onChange={setEmail} color={color} />

                  <button
                    type="submit" disabled={loading}
                    className={cn(
                      'w-full h-11 rounded-xl text-[13px] font-bold text-white transition-all duration-150 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:pointer-events-none',
                      color === 'teal' ? 'bg-teal-500 hover:bg-teal-600 shadow-teal-500/20' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'
                    )}
                  >
                    {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Send verification code</span><ArrowRight className="w-3.5 h-3.5" /></>}
                  </button>
                </form>
              )}

              {/* ── STEP 2: OTP ── */}
              {step === 2 && (
                <form onSubmit={handleVerifyOTP} className="space-y-5">

                  <div className={cn('px-4 py-3 rounded-xl border text-[12px] font-medium text-slate-600 flex items-start gap-2', color === 'teal' ? 'bg-teal-50/50 border-teal-100' : 'bg-blue-50/50 border-blue-100')}>
                    <Mail className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-400" />
                    Code sent to <span className="font-semibold text-slate-700 ml-1">{email}</span>
                  </div>

                  <Field
                    icon={ShieldCheck}
                    placeholder="Enter 6-digit code"
                    type="text"
                    value={otp}
                    onChange={v => setOtp(v.replace(/\D/g, '').slice(0, 6))}
                    maxLength={6}
                    color={color}
                    tracking={true}
                  />

                  <button
                    type="submit" disabled={loading || otp.length < 6}
                    className={cn(
                      'w-full h-11 rounded-xl text-[13px] font-bold text-white transition-all duration-150 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:pointer-events-none',
                      color === 'teal' ? 'bg-teal-500 hover:bg-teal-600 shadow-teal-500/20' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'
                    )}
                  >
                    {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Verify code</span><ArrowRight className="w-3.5 h-3.5" /></>}
                  </button>

                  <p className="text-center text-[12px] font-medium text-slate-400">
                    Didn't receive it?{' '}
                    <button
                      type="button" onClick={handleSendOTP}
                      className={cn('font-semibold transition-colors', color === 'teal' ? 'text-teal-600 hover:text-teal-700' : 'text-blue-600 hover:text-blue-700')}
                    >
                      Resend code
                    </button>
                  </p>
                </form>
              )}

              {/* ── STEP 3: New password ── */}
              {step === 3 && (
                <form onSubmit={handleResetPassword} className="space-y-5">
                  <div className="space-y-3">
                    <Field icon={KeyRound}    placeholder="New password"     type="password" value={password}        onChange={setPassword}        color={color} />
                    <Field icon={ShieldCheck} placeholder="Confirm password" type="password" value={confirmPassword} onChange={setConfirmPassword} color={color} />
                  </div>

                  {password.length > 0 && (
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 grid grid-cols-2 gap-2">
                      <PwdReq met={hasLength}  text="6+ characters"   color={color} />
                      <PwdReq met={hasUpper}   text="Uppercase letter" color={color} />
                      <PwdReq met={hasNumber}  text="One number"       color={color} />
                      <PwdReq met={hasSpecial} text="Special character" color={color} />
                      <PwdReq met={pMatch}     text="Passwords match"  color={color} />
                    </div>
                  )}

                  <button
                    type="submit" disabled={loading || !pValid}
                    className={cn(
                      'w-full h-11 rounded-xl text-[13px] font-bold text-white transition-all duration-150 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:pointer-events-none',
                      color === 'teal' ? 'bg-teal-500 hover:bg-teal-600 shadow-teal-500/20' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'
                    )}
                  >
                    {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Save new password</span><ArrowRight className="w-3.5 h-3.5" /></>}
                  </button>
                </form>
              )}

            </div>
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

export default ForgotPassword