import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { Hexagon, Stethoscope, Mail, LockKeyhole, ArrowRight, ShieldCheck, CheckCircle2, Cpu, Zap, Globe, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import TechBackground from '@/components/TechBackground'
import { loginDentist } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import Logo from '@/components/Logo'

// --- Premium UI Components ---

const GlassCard = ({ children, className = '' }) => (
  <div className={`relative bg-white/40 backdrop-blur-2xl border border-white/40 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] rounded-[2.5rem] overflow-hidden ${className}`}>
    <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-blue-50/10 pointer-events-none" />
    <div className="relative z-10">{children}</div>
  </div>
)

const PremiumInput = ({ icon: Icon, placeholder, type = "text", value, onChange, ...props }) => {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === "password"
  
  return (
    <div className="relative group">
      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-all duration-300">
        <Icon className="w-5 h-5 group-focus-within:scale-110" />
      </div>
      <Input
        type={isPassword ? (showPassword ? "text" : "password") : type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-14 pr-12 h-16 bg-white/30 border-slate-200/50 focus:bg-white/80 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 rounded-2xl shadow-sm transition-all duration-300 placeholder:text-slate-400 font-medium text-slate-700 text-lg"
        {...props}
      />
      {isPassword && (
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors focus:outline-none"
        >
          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      )}
    </div>
  )
}


const VisualFeature = ({ icon: Icon, title, description, delay }) => (
  <motion.div 
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.8, delay }}
    className="flex items-start gap-4 p-4 rounded-3xl hover:bg-white/5 transition-colors cursor-default group"
  >
    <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
      <Icon className="w-6 h-6" />
    </div>
    <div className="space-y-1">
      <h4 className="text-white font-bold text-lg">{title}</h4>
      <p className="text-blue-100/60 text-sm leading-relaxed">{description}</p>
    </div>
  </motion.div>
)

const LoginPage = () => {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await loginDentist(email, password)
      
      if (response.status === 'success') {
        toast.success("Authentication Successful", {
          description: `Welcome back, Dr. ${response.user.full_name?.split(' ')[0] || 'Clinician'}.`,
        })
        login({ ...response.user, role: 'dentist' })
        navigate('/dashboard/clinician')
      } else {
        toast.error("Authentication Failed", {
          description: response.message || "Invalid clinical credentials.",
        })
      }
    } catch (error) {
       toast.error("System Error", {
          description: "Unable to establish secure connection to core services.",
       })
    } finally {
       setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row overflow-hidden font-sans selection:bg-blue-100 selection:text-blue-900">
      <TechBackground />

      {/* --- Left Column: Visual/Branding (Desktop Only) --- */}
      <div className="hidden lg:flex w-[40%] bg-[#0D2659] relative overflow-hidden flex-col justify-between p-16">
        {/* Abstract Background Design */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px]" />
          <div className="absolute inset-0 opacity-10" 
               style={{ backgroundImage: 'radial-gradient(#40A6F2 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>

        <div className="relative z-10 space-y-8">
          <Link to="/" className="inline-flex items-center gap-3">
             <Logo theme="dark" variant="dentist" />
          </Link>

          <div className="space-y-4 pt-10">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-5xl font-black text-white leading-tight tracking-tight"
            >
              Precision Prosthodontic <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Cost Automation.</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-lg text-blue-100/70 max-w-md font-medium leading-relaxed"
            >
              The ultimate chairside calculator for clinical decision support and automated treatment pricing.
            </motion.p>
          </div>

          <div className="space-y-2 pt-8">
            <VisualFeature 
              icon={Cpu} 
              title="Smart Price Calculation" 
              description="Instant, accurate treatment quotations based on complex clinical variables." 
              delay={0.4}
            />
            <VisualFeature 
              icon={Zap} 
              title="Decision Support" 
              description="Intelligent material and protocol recommendations for every case." 
              delay={0.5}
            />
            <VisualFeature 
              icon={Globe} 
              title="Chairside Efficiency" 
              description="Generate and discuss treatment options with patients in real-time." 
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
          className="w-full max-w-lg relative z-10"
        >
          {/* Back Navigation */}
          <div className="absolute -top-12 lg:-top-20 left-0">
             <Link to="/login" className="flex items-center gap-2 text-slate-500 hover:text-blue-600 font-bold text-sm transition-all group">
                <div className="w-8 h-8 rounded-full bg-white border border-slate-100 flex items-center justify-center group-hover:bg-blue-50 group-hover:border-blue-100 transition-colors">
                   <ArrowRight className="w-4 h-4 rotate-180" />
                </div>
                Portal Switch
             </Link>
          </div>

          <div className="lg:hidden mb-10 flex flex-col items-center text-center">
             <div className="mb-4 flex justify-center">
                <Logo variant="dentist" />
             </div>
             <h2 className="text-3xl font-black text-slate-900 tracking-tight">Clinician Login</h2>
             <p className="text-slate-500 font-medium">Professional access to ProstoCalc clinical tools.</p>
          </div>

          <GlassCard className="p-10 md:p-12">
            <form onSubmit={handleLogin} className="space-y-10">
              
              <div className="hidden lg:block space-y-2">
                <h3 className="text-3xl font-black text-slate-900 tracking-tight">Clinician Access</h3>
                <p className="text-slate-500 font-medium">Verify your professional credentials to continue.</p>
              </div>

              {/* Input Fields */}
              <div className="space-y-5">
                <PremiumInput 
                  icon={Mail} 
                  placeholder="Clinical Email Address" 
                  type="email"
                  value={email}
                  onChange={setEmail}
                  required
                />
                <div className="space-y-2">
                    <PremiumInput 
                        icon={LockKeyhole} 
                        placeholder="Secure Password" 
                        type="password"
                        value={password}
                        onChange={setPassword}
                        required
                    />
                    <div className="flex justify-end pr-2">
                        <Link to="/forgot-password" size="sm" className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors">
                            Forgot Password?
                        </Link>
                    </div>
                </div>
              </div>

              {/* Action Section */}
              <div className="space-y-6">
                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full h-16 bg-[#0D2659] hover:bg-[#0D2659]/90 text-white font-black text-xl rounded-2xl shadow-[0_20px_40px_-12px_rgba(13,38,89,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98] group relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none" />
                    {isLoading ? (
                        <span className="flex items-center gap-3">
                            <span className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin" />
                            Authorizing...
                        </span>
                    ) : (
                        <span className="flex items-center justify-center gap-2">
                            Secure Login <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </span>
                    )}
                  </Button>

                  <div className="flex items-center gap-4 py-2">
                    <div className="flex-1 h-px bg-slate-100" />
                    <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase">New to the network?</span>
                    <div className="flex-1 h-px bg-slate-100" />
                  </div>

                  <Link to="/signup/clinician">
                    <Button 
                        variant="ghost"
                        type="button" 
                        className="w-full h-16 bg-white border border-slate-200 hover:bg-slate-50 text-slate-900 font-bold text-lg rounded-2xl transition-all"
                    >
                        Apply for Clinician Access
                    </Button>
                  </Link>
              </div>
            </form>
          </GlassCard>


        </motion.div>
      </div>

        {/* Global Shimmer Animation for the button */}
        <style dangerouslySetInnerHTML={{ __html: `
            @keyframes shimmer {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(100%); }
            }
        ` }} />
    </div>
  )
}

export default LoginPage
