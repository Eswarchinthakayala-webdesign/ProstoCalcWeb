import { useState, useEffect, useCallback } from 'react'
import api from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'

export const useHealthTrackers = () => {
    const { user } = useAuth()
    const [analytics, setAnalytics] = useState(null)
    const [mouthHistory, setMouthHistory] = useState([])
    const [isLoading, setIsLoading] = useState(true)

    const fetchAnalytics = useCallback(async () => {
        if (!user) return
        try {
            setIsLoading(true)
            const res = await api.get(`/get_streak_analytics?patient_id=${user.id}`)
            if (res.data?.status === 'success') {
                setAnalytics(res.data.data)
            }
        } catch (error) {
            console.error("Failed to fetch streak analytics:", error)
        } finally {
            setIsLoading(false)
        }
    }, [user])

    const fetchMouthOpening = useCallback(async () => {
        if (!user) return
        try {
            const res = await api.get(`/get_mouth_opening_history?patient_id=${user.id}`)
            if (res.data?.status === 'success') {
                setMouthHistory(res.data.data)
            }
        } catch (error) {
            console.error("Failed to fetch mouth opening history:", error)
        }
    }, [user])

    useEffect(() => {
        if (user) {
            fetchAnalytics()
            fetchMouthOpening()
        }
    }, [user, fetchAnalytics, fetchMouthOpening])

    const logMouthOpening = async (valueMm) => {
        if (!user) return
        try {
            const res = await api.post('/add_mouth_opening', {
                patient_id: user.id,
                value_mm: parseFloat(valueMm)
            })
            if (res.data?.status === 'success') {
                toast.success("Mouth opening logged.")
                fetchMouthOpening()
            }
        } catch (error) {
            toast.error("Failed to log mouth opening.")
        }
    }

    const logHabitEntry = async (data) => {
        if (!user) return
        try {
            const res = await api.post('/log_habit_entry', {
                patient_id: user.id,
                ...data
            })
            if (res.data?.status === 'success') {
                toast.success("Daily habit protocol synchronized.")
                fetchAnalytics()
            }
        } catch (error) {
            toast.error("Failed to sync habit node.")
        }
    }

    return {
        analytics,
        mouthHistory,
        isLoading,
        logMouthOpening,
        logHabitEntry,
        refresh: fetchAnalytics
    }
}
