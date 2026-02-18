import { Stethoscope } from 'lucide-react'

const Logo = ({ className = '', theme = 'light', variant = 'default' }) => {
  const isDark = theme === 'dark'
  const titleColor = isDark ? 'text-white' : 'text-slate-900'
  const highlightColor = isDark ? 'text-blue-400' : 'text-blue-600'
  
  // Gradient logic based on variant
  const gradientClass = variant === 'patient' 
    ? 'from-blue-600 to-cyan-600' // Blue gradient for patients
    : 'from-cyan-500 to-teal-400' // Cyan/Teal gradient for dentists (or default)
    
  // Default to blue-cyan if not explicitly patient or dentist to match previous default
  const finalGradient = variant === 'patient' 
    ? 'bg-gradient-to-br from-blue-600 to-blue-500' // Patient: Blue Gradient
    : (variant === 'dentist' ? 'bg-gradient-to-br from-cyan-500 to-cyan-400' : 'bg-gradient-to-br from-blue-600 to-cyan-500') // Dentist: Cyan Gradient


  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Icon Circle */}
      <div className={`w-10 h-10 md:w-12 md:h-12 ${finalGradient} rounded-full flex items-center justify-center shadow-lg shadow-blue-500/20`}>
        <Stethoscope className="w-5 h-5 md:w-6 md:h-6 text-white" strokeWidth={2.5} />
      </div>

      {/* Text Container */}
      <div className="flex flex-col justify-center">
        <h1 className={`text-xl md:text-2xl font-black tracking-tight ${titleColor} leading-none`}>
          Prosto<span className={highlightColor}>Calc</span>
        </h1>
      </div>
    </div>
  )
}

export default Logo
