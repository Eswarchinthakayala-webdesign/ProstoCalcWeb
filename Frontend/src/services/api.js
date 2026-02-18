import axios from 'axios'

// Create Axios Instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
})

// --- Clinician Auth ---

export const loginDentist = async (email, password) => {
  try {
    const response = await api.post('/login_dentist', { email, password })
    return response.data
  } catch (error) {
    throw error.response?.data || { status: 'error', message: error.message }
  }
}

export const signupDentist = async (data) => {
  // data: { full_name, email, password, clinic_name?, license_number? }
  // Note: Backend currently only uses full_name, email, password
  try {
    const response = await api.post('/signup_dentist', data)
    return response.data
  } catch (error) {
    throw error.response?.data || { status: 'error', message: error.message }
  }
}

// --- Patient Auth ---

export const loginPatient = async (email, password) => {
  try {
    const response = await api.post('/login_patient', { email, password })
    return response.data
  } catch (error) {
    throw error.response?.data || { status: 'error', message: error.message }
  }
}

export const signupPatient = async (data) => {
  // data: { full_name, email, password, phone? }
  // Note: Backend currently only uses full_name, email, password
  try {
    const response = await api.post('/signup_patient', data)
    return response.data
  } catch (error) {
    throw error.response?.data || { status: 'error', message: error.message }
  }
}

export const getPatientDetails = async (patientId) => {
  try {
    const response = await api.get('/get_patient_details', { params: { patient_id: patientId } })
    return response.data
  } catch (error) {
    throw error.response?.data || { status: 'error', message: error.message }
  }
}

export const getDentistDetails = async (dentistId) => {
  try {
    const response = await api.get('/get_dentist_details', { params: { dentist_id: dentistId } })
    return response.data
  } catch (error) {
    throw error.response?.data || { status: 'error', message: error.message }
  }
}

export const saveDentistFullProfile = async (data) => {
  try {
    const response = await api.post('/save_dentist_full_profile', data)
    return response.data
  } catch (error) {
    throw error.response?.data || { status: 'error', message: error.message }
  }
}

export const getDentistSettings = async (dentistId) => {
  try {
    const response = await api.get('/get_dentist_settings', { params: { dentist_id: dentistId } })
    return response.data
  } catch (error) {
    throw error.response?.data || { status: 'error', message: error.message }
  }
}

export const saveDentistSettings = async (data) => {
  try {
    const response = await api.post('/save_dentist_settings', data)
    return response.data
  } catch (error) {
    throw error.response?.data || { status: 'error', message: error.message }
  }
}

export const savePatientFullProfile = async (data) => {
  try {
    const response = await api.post('/save_patient_full_profile', data)
    return response.data
  } catch (error) {
    throw error.response?.data || { status: 'error', message: error.message }
  }
}

export const forgotPassword = async (email, role) => {
  // role: 'dentist' | 'patient'
  try {
    const response = await api.post('/forgot_password', { email, role })
    return response.data
  } catch (error) {
    throw error.response?.data || { status: 'error', message: error.message }
  }
}

export default api
