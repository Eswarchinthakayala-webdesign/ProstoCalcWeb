import { useState, useEffect, useCallback } from 'react'
import api from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'

export const useMedications = () => {
    const { user } = useAuth()
    const [medications, setMedications] = useState([])
    const [isLoading, setIsLoading] = useState(true)

    const fetchMedications = useCallback(async () => {
        if (!user) return
        try {
            setIsLoading(true)
            const res = await api.get(`/get_medications?patient_id=${user.id}`)
            if (res.data?.status === 'success') {
                setMedications(res.data.data)
            }
        } catch (error) {
            console.error("Failed to fetch medications:", error)
            toast.error("Could not load medication schedule.")
        } finally {
            setIsLoading(false)
        }
    }, [user])

    useEffect(() => {
        if (user) fetchMedications()
    }, [user, fetchMedications])

    const addMedication = async (medData) => {
        try {
            const res = await api.post('/add_medication', {
                patient_id: user.id,
                ...medData
            })
            if (res.data?.status === 'success') {
                toast.success("Medication node added to schedule.")
                fetchMedications()
                return true
            }
            return false
        } catch (error) {
            toast.error("Failed to add medication.")
            return false
        }
    }

    const logIntake = async (medicationId, status = 'taken') => {
        try {
            const res = await api.post('/log_medication', {
                medication_id: medicationId,
                status
            })
            if (res.data?.status === 'success') {
                toast.success(`Protocol ${status === 'taken' ? 'completed' : 'updated'}.`)
                fetchMedications()
                return true
            }
            return false
        } catch (error) {
            toast.error("Failed to log intake.")
            return false
        }
    }

    const deleteMedication = async (id) => {
        try {
            const res = await api.post('/delete_medication', { id })
            if (res.data?.status === 'success') {
                toast.success("Medication de-scheduled.")
                fetchMedications()
                return true
            }
            return false
        } catch (error) {
            toast.error("Failed to delete medication.")
            return false
        }
    }

    return {
        medications,
        isLoading,
        addMedication,
        logIntake,
        deleteMedication,
        refresh: fetchMedications
    }
}
