import './App.css'
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import AppLayout from './layout/app-layout'
import LandingPage from './pages/LandingPage'
import AboutPage from './pages/AboutPage'
import { Toaster } from 'sonner'
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import RoleSelectionPage from './pages/auth/RoleSelectionPage'
import PatientLoginPage from './pages/auth/PatientLoginPage'
import PatientSignupPage from './pages/auth/PatientSignupPage'
import RequireAuth from './components/RequireAuth'
import ClinicianDashboard from './pages/dashboard/ClinicianDashboard'
import PatientDashboard from './pages/dashboard/PatientDashboard'
import RedirectIfAuthenticated from './components/RedirectIfAuthenticated'
import { AuthProvider, useAuth } from './context/AuthContext'
import ClinicRadar from './pages/patient/ClinicRadar'
import AIChat from './pages/patient/AIChat'
import ClinicianAIChat from './pages/dashboard/ClinicianAIChat'
import PatientHub from './pages/patient/PatientHub'
import HealthTrackers from './pages/patient/HealthTrackers'
import ExerciseTraining from './pages/patient/ExerciseTraining'
import ClinicalJourney from './pages/patient/ClinicalJourney'
import MedicationSchedule from './pages/patient/MedicationSchedule'
import ProfilePage from './pages/patient/ProfilePage'
import ProfileEditPage from './pages/patient/ProfileEditPage'
import DentistProfilePage from './pages/dentist/ProfilePage'
import DentistProfileEditPage from './pages/dentist/ProfileEditPage'

const DashboardRedirect = () => {
  const { user } = useAuth()
  if (user?.role === 'dentist') return <Navigate to="/dashboard/clinician" replace />
  if (user?.role === 'patient') return <Navigate to="/dashboard/patient" replace />
  return <Navigate to="/" replace />
}

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: '/',
        element: <LandingPage />
      },
      {
        path: '/about',
        element: <AboutPage />
      },
    ]
  },
  // Auth Routes (Protected from already logged-in users)
  {
    element: <RedirectIfAuthenticated />,
    children: [
      {
        path: '/login',
        element: <><Toaster position="bottom-right" /><RoleSelectionPage /></>
      },
      {
        path: '/signup',
        element: <><Toaster position="bottom-right" /><RoleSelectionPage /></>
      },
      {
        path: '/login/clinician',
        element: <><Toaster position="bottom-right" /><LoginPage /></>
      },
      {
        path: '/signup/clinician',
        element: <><Toaster position="bottom-right" /><SignupPage /></>
      },
      {
        path: '/login/patient',
        element: <><Toaster position="bottom-right" /><PatientLoginPage /></>
      },
      {
        path: '/signup/patient',
        element: <><Toaster position="bottom-right" /><PatientSignupPage /></>
      },
    ]
  },
  
  // Dashboard Routes
  {
    path: '/dashboard',
    element: <><Toaster position="bottom-right" /><RequireAuth /></>,
    children: [
        {
            index: true,
            element: <DashboardRedirect />
        }
    ]
  },
  
  // Clinician Routes (Protected)
  {
    element: <><Toaster position="bottom-right" /><RequireAuth allowedRoles={['dentist']} /></>,
    children: [
        {
            path: '/dashboard/clinician',
            element: <ClinicianDashboard />
        },
        {
            path: '/dashboard/clinician/ai-chat/:sessionId?',
            element: <ClinicianAIChat />
        },
        {
            path: '/dentist/profile',
            element: <DentistProfilePage />
        },
        {
            path: '/dentist/profile/edit',
            element: <DentistProfileEditPage />
        }
    ]
  },

  // Patient Routes (Protected)
  {
    element: <><Toaster position="bottom-right" /><RequireAuth allowedRoles={['patient']} /></>,
    children: [
        {
            path: '/dashboard/patient',
            element: <PatientDashboard />
        },
        {
            path: '/patient/radar',
            element: <ClinicRadar />
        },
        {
            path: '/patient/ai-chat/:sessionId?',
            element: <AIChat />
        },
        {
            path: '/patient/hub',
            element: <PatientHub />
        },
        {
            path: '/patient/trackers',
            element: <HealthTrackers />
        },
        {
            path: '/patient/therapy',
            element: <ExerciseTraining />
        },
        {
            path: '/patient/journey',
            element: <ClinicalJourney />
        },
        {
            path: '/patient/medication',
            element: <MedicationSchedule />
        },
        {
            path: '/patient/profile',
            element: <ProfilePage />
        },
        {
            path: '/patient/profile/update',
            element: <ProfileEditPage />
        }
    ]
  }
])

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}

export default App