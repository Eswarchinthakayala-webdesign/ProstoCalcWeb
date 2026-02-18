import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { FileText, UserCircle, Phone, Mail, KeyRound, ArrowRight, CheckSquare, ShieldCheck, CheckCircle2, HeartPulse, History, Sparkles, Activity, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import TechBackground from '@/components/TechBackground'
import { signupPatient } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import Logo from '@/components/Logo'

// --- Premium UI Components ---

const GlassCard = ({ children, className = '' }) => (
  <div className={`relative bg-white/40 backdrop-blur-2xl border border-white/40 shadow-[0_32px_64px_-16px_rgba(59,130,246,0.15)] rounded-[2.5rem] overflow-hidden ${className}`}>
    <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-blue-50/10 pointer-events-none" />
    <div className="relative z-10">{children}</div>
  </div>
)

const PremiumInput = ({ icon: Icon, placeholder, type = "text", value, onChange, ...props }) => {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === "password"
  
  return (
    <div className="relative group">
      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-all duration-300">
        <Icon className="w-5 h-5 group-focus-within:scale-110" />
      </div>
      <Input
        type={isPassword ? (showPassword ? "text" : "password") : type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-14 pr-12 h-16 bg-white/30 border-slate-200/50 focus:bg-white/80 focus:border-blue-400/50 focus:ring-4 focus:ring-blue-400/5 rounded-2xl shadow-sm transition-all duration-300 placeholder:text-slate-400 font-medium text-slate-700 text-lg"
        {...props}
      />
      {isPassword && (
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-500 transition-colors focus:outline-none"
        >
          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      )}
    </div>
  )
}

const PasswordRequirement = ({ met, text }) => (
  <div className={`flex items-center gap-2 text-xs font-bold transition-all ${met ? 'text-blue-600' : 'text-slate-400'}`}>
    <div className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${met ? 'bg-blue-500 scale-125' : 'bg-slate-200'}`} />
    {text}
  </div>
)

const VisualFeature = ({ icon: Icon, title, description, delay }) => (
  <motion.div 
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.8, delay }}
    className="flex items-start gap-4 p-4 rounded-3xl hover:bg-white/5 transition-colors cursor-default group"
  >
    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-blue-200 group-hover:scale-110 transition-transform">
      <Icon className="w-6 h-6" />
    </div>
    <div className="space-y-1">
      <h4 className="text-white font-bold text-lg">{title}</h4>
      <p className="text-blue-100/60 text-sm leading-relaxed">{description}</p>
    </div>
  </motion.div>
)

const PatientSignupPage = () => {
    const navigate = useNavigate()
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    })
    const [agreed, setAgreed] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    // Password Validation
    const hasMinLength = formData.password.length >= 6
    const hasUppercase = /[A-Z]/.test(formData.password)
    const hasNumber = /[0-9]/.test(formData.password)
    const hasSpecialChar = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(formData.password)
    const passwordsMatch = formData.password && formData.password === formData.confirmPassword
    
    const isPasswordValid = hasMinLength && hasUppercase && hasNumber && hasSpecialChar && passwordsMatch

    const handleSignup = async (e) => {
        e.preventDefault()
        if (!isPasswordValid || !agreed) return

        setIsLoading(true)
        try {
            const response = await signupPatient({
                full_name: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                password: formData.password
            })

            if (response.status === 'success') {
                toast.success("Profile Initialized", {
                    description: "Your secure health gateway has been created.",
                })
                navigate('/login/patient')
            } else {
                toast.error("Initialization Failed", {
                    description: response.message || "Unable to create health profile.",
                })
            }
        } catch (error) {
            toast.error("Network Error", {
                description: "Failed to establish secure initialization gateway.",
            })
        } finally {
            setIsLoading(false)
        }
    }

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

  return (
    <div className="min-h-screen flex flex-col md:flex-row overflow-hidden font-sans selection:bg-blue-100 selection:text-blue-900 bg-white">
      <TechBackground />

      {/* --- Left Column: Visual/Patient Experience (Desktop Only) --- */}
      <div className="hidden lg:flex w-[40%] bg-gradient-to-br from-blue-600 to-cyan-600 relative overflow-hidden flex-col justify-between p-16">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-cyan-400/10 rounded-full blur-[100px]" />
          <div className="absolute inset-0 opacity-10" 
               style={{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>

        <div className="relative z-10 space-y-8">
          <Link to="/" className="inline-flex items-center gap-3">
             <Logo theme="dark" variant="patient" />
          </Link>

          <div className="space-y-4 pt-10">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-5xl font-black text-white leading-tight tracking-tight"
            >
              Your Personal <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-blue-100">Treatment Gateway.</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-lg text-blue-50/70 max-w-md font-medium leading-relaxed"
            >
              Join thousands of patients accessing transparent pricing and clinical care plans.
            </motion.p>
          </div>

          <div className="space-y-2 pt-8">
            <VisualFeature 
              icon={Sparkles} 
              title="Financial Clarity" 
              description="No more surprises. View automated price estimates instantly." 
              delay={0.4}
            />
            <VisualFeature 
              icon={Activity} 
              title="Decision Support" 
              description="Empowering you with information to choose the right treatment." 
              delay={0.5}
            />
            <VisualFeature 
              icon={ShieldCheck} 
              title="Secure Records" 
              description="Your clinical data is protected by industry-standard HIPAA protocols." 
              delay={0.6}
            />
          </div>
        </div>


      </div>

      {/* --- Right Column: Form Section --- */}
      <div className="flex-1 relative flex items-center justify-center p-6 lg:p-12 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-lg relative z-10 py-12"
        >
          {/* Back Navigation */}
          <div className="absolute top-0 left-0">
             <Link to="/signup" className="flex items-center gap-2 text-slate-500 hover:text-blue-600 font-bold text-sm transition-all group">
                <div className="w-8 h-8 rounded-full bg-white border border-slate-100 flex items-center justify-center group-hover:bg-blue-50 group-hover:border-blue-100 transition-colors">
                   <ArrowRight className="w-4 h-4 rotate-180" />
                </div>
                Change Role
             </Link>
          </div>

          <div className="lg:hidden mb-10 flex flex-col items-center text-center">
             <div className="mb-4 flex justify-center">
                <Logo variant="patient" />
             </div>
             <h2 className="text-3xl font-black text-slate-900 tracking-tight">Patient Portal</h2>
             <p className="text-slate-500 font-medium tracking-tight">Register your health profile.</p>
          </div>

          <GlassCard className="p-10 md:p-12">
            <form onSubmit={handleSignup} className="space-y-8">
              
              <div className="hidden lg:block space-y-2">
                <h3 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">Create Profile</h3>
                <p className="text-slate-500 font-medium">Initialize your secure clinical health portal.</p>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                <PremiumInput 
                  icon={UserCircle} 
                  placeholder="Legal Patient Full Name" 
                  value={formData.fullName}
                  onChange={(v) => handleChange('fullName', v)}
                  required
                />
                <PremiumInput 
                  icon={Mail} 
                  placeholder="Primary Email Address" 
                  type="email"
                  value={formData.email}
                  onChange={(v) => handleChange('email', v)}
                  required
                />
                <PremiumInput 
                  icon={Phone} 
                  placeholder="Verified Mobile Number" 
                  type="tel"
                  value={formData.phone}
                  onChange={(v) => handleChange('phone', v)}
                  required
                />
                <div className="space-y-4">
                    <PremiumInput 
                        icon={KeyRound} 
                        placeholder="Create Security Key" 
                        type="password"
                        value={formData.password}
                        onChange={(v) => handleChange('password', v)}
                        required
                    />
                    <PremiumInput 
                        icon={ShieldCheck} 
                        placeholder="Confirm Security Key" 
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(v) => handleChange('confirmPassword', v)}
                        required
                    />
                    
                    {/* Requirements */}
                    <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100 grid grid-cols-1 sm:grid-cols-2 gap-x-2 gap-y-3">
                        <PasswordRequirement met={hasMinLength} text="6+ Characters" />
                        <PasswordRequirement met={hasUppercase} text="One Upper" />
                        <PasswordRequirement met={hasNumber} text="One Digit" />
                        <PasswordRequirement met={hasSpecialChar} text="One Symbol" />
                        <PasswordRequirement met={passwordsMatch} text="Keys Match" />
                    </div>
                </div>
              </div>

              {/* Agreement */}
              <div 
                className={`flex gap-4 items-start p-5 rounded-2xl border transition-all cursor-pointer select-none ${agreed ? 'bg-blue-50 border-blue-200 shadow-sm' : 'bg-slate-50 border-slate-100 hover:border-slate-200'}`}
                onClick={() => setAgreed(!agreed)}
              >
                <div className={`mt-0.5 min-w-[24px] h-6 rounded-lg border-2 flex items-center justify-center transition-all ${agreed ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-300'}`}>
                    {agreed && <CheckSquare className="w-4 h-4 text-white" />}
                </div>
                <p className="text-xs font-bold text-slate-600 leading-relaxed uppercase tracking-tight">
                    I authorize medical data processing in accordance with <span className="text-blue-600 underline">Privacy Protocols.</span>
                </p>
              </div>

              {/* Action Section */}
              <div className="space-y-6 pt-4">
                  <Button 
                    type="submit" 
                    disabled={isLoading || !isPasswordValid || !agreed}
                    className="w-full h-16 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-black text-xl rounded-2xl shadow-[0_20px_40px_-12px_rgba(37,99,235,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98] group relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none" />
                    {isLoading ? (
                        <span className="flex items-center gap-3">
                            <span className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin" />
                            Establishing...
                        </span>
                    ) : (
                        <span className="flex items-center justify-center gap-2 text-lg">
                            Finalize Profile <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </span>
                    )}
                  </Button>

                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-400">
                        Already have a health profile?{' '}
                        <Link to="/login/patient" className="text-blue-600 hover:underline decoration-2 underline-offset-2">
                            Access Portal
                        </Link>
                    </p>
                  </div>
              </div>
            </form>
          </GlassCard>
        </motion.div>
      </div>

        {/* Global Shimmer Animation */}
        <style dangerouslySetInnerHTML={{ __html: `
            @keyframes shimmer {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(100%); }
            }
        ` }} />
    </div>
  )
}

export default PatientSignupPage
