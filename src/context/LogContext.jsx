import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { api } from '../api'

const LogContext = createContext(null)

export function useLogs() {
    const context = useContext(LogContext)
    if (!context) throw new Error('useLogs must be used within LogProvider')
    return context
}

// Helper: format date as YYYY-MM-DD
export function formatDate(date) {
    const d = new Date(date)
    return d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0')
}

// Helper: get today's date string
export function getToday() {
    return formatDate(new Date())
}

export function LogProvider({ children }) {
    const { user } = useAuth()
    const [logs, setLogs] = useState([])

    // Load logs from API when user changes
    useEffect(() => {
        if (user) {
            api.getLogs()
                .then(data => setLogs(data.logs))
                .catch(err => console.error('Log yükleme hatası:', err))
        } else {
            setLogs([])
        }
    }, [user?.id])

    // Toggle habit completion for a date
    const toggleHabit = useCallback(async (habitId, date) => {
        const dateStr = formatDate(date)
        try {
            const data = await api.toggleHabit(habitId, dateStr)
            setLogs(data.logs)
        } catch (err) {
            console.error('Toggle hatası:', err)
        }
    }, [])

    // Set progress value for quantitative habits
    const setProgress = useCallback(async (habitId, date, value) => {
        const dateStr = formatDate(date)
        try {
            const data = await api.setProgress(habitId, dateStr, value)
            setLogs(data.logs)
        } catch (err) {
            console.error('Progress hatası:', err)
        }
    }, [])

    // Check if a habit is completed on a date
    const isCompleted = useCallback((habitId, date) => {
        const dateStr = formatDate(date)
        return logs.some(l => l.habitId === habitId && l.date === dateStr && l.completed)
    }, [logs])

    // Get log for a habit on a date
    const getLog = useCallback((habitId, date) => {
        const dateStr = formatDate(date)
        return logs.find(l => l.habitId === habitId && l.date === dateStr)
    }, [logs])

    // Get all logs for a specific date
    const getLogsByDate = useCallback((date) => {
        const dateStr = formatDate(date)
        return logs.filter(l => l.date === dateStr)
    }, [logs])

    // Get all logs for a specific habit
    const getLogsByHabit = useCallback((habitId) => {
        return logs.filter(l => l.habitId === habitId)
    }, [logs])

    // Get completion count for a date
    const getCompletionCount = useCallback((date, habitIds) => {
        const dateStr = formatDate(date)
        const dayLogs = logs.filter(l => l.date === dateStr && l.completed && habitIds.includes(l.habitId))
        return dayLogs.length
    }, [logs])

    // Get completion rate for a date range
    const getCompletionRate = useCallback((startDate, endDate, habitIds) => {
        const start = new Date(startDate)
        const end = new Date(endDate)
        let totalDays = 0
        let totalCompleted = 0

        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            const dateStr = formatDate(d)
            const dayHabits = habitIds.length
            const dayCompleted = logs.filter(l => l.date === dateStr && l.completed && habitIds.includes(l.habitId)).length
            totalDays += dayHabits
            totalCompleted += dayCompleted
        }

        return totalDays > 0 ? Math.round((totalCompleted / totalDays) * 100) : 0
    }, [logs])

    return (
        <LogContext.Provider value={{
            logs,
            toggleHabit,
            setProgress,
            isCompleted,
            getLog,
            getLogsByDate,
            getLogsByHabit,
            getCompletionCount,
            getCompletionRate,
        }}>
            {children}
        </LogContext.Provider>
    )
}
