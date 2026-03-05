import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { api } from '../api'

const HabitContext = createContext(null)

export function useHabits() {
    const context = useContext(HabitContext)
    if (!context) throw new Error('useHabits must be used within HabitProvider')
    return context
}

const CATEGORIES = [
    { id: 'spor', label: 'Spor', icon: '🏃' },
    { id: 'saglik', label: 'Sağlık & Beslenme', icon: '🥗' },
    { id: 'egitim', label: 'Eğitim', icon: '📚' },
    { id: 'kisisel', label: 'Kişisel Gelişim', icon: '🧠' },
    { id: 'is', label: 'İş & Üretkenlik', icon: '💼' },
    { id: 'yaraticilik', label: 'Yaratıcılık', icon: '🎨' },
    { id: 'diger', label: 'Diğer', icon: '🌿' },
]

const HABIT_COLORS = [
    '#EF4444', '#F97316', '#F59E0B', '#10B981',
    '#14B8A6', '#3B82F6', '#6366F1', '#8B5CF6',
    '#EC4899', '#F43F5E',
]

const HABIT_EMOJIS = [
    '💪', '🏃', '🧘', '📖', '💧', '🥗', '😴', '🎯',
    '✍️', '🧠', '🎨', '🎵', '💊', '🚶', '🍎', '☕',
    '📱', '💻', '🌅', '🧹', '💰', '🙏', '📝', '🎓',
    '🏋️', '🚴', '🧊', '🌿', '⭐', '🔥',
]

export { CATEGORIES, HABIT_COLORS, HABIT_EMOJIS }

export function HabitProvider({ children }) {
    const { user } = useAuth()
    const [habits, setHabits] = useState([])

    // Load habits from API when user changes
    useEffect(() => {
        if (user) {
            api.getHabits()
                .then(data => setHabits(data.habits))
                .catch(err => console.error('Habit yükleme hatası:', err))
        } else {
            setHabits([])
        }
    }, [user?.id])

    const addHabit = useCallback(async (habitData) => {
        const data = await api.createHabit(habitData)
        setHabits(prev => [...prev, data.habit])
        return data.habit
    }, [])

    const updateHabit = useCallback(async (id, updates) => {
        const data = await api.updateHabit(id, updates)
        setHabits(prev => prev.map(h => h.id === id ? data.habit : h))
    }, [])

    const deleteHabit = useCallback(async (id) => {
        await api.deleteHabit(id)
        setHabits(prev => prev.filter(h => h.id !== id))
    }, [])

    const getHabitsByCategory = useCallback((categoryId) => {
        if (!categoryId || categoryId === 'all') return habits
        return habits.filter(h => h.category === categoryId)
    }, [habits])

    const getHabitById = useCallback((id) => {
        return habits.find(h => h.id === id)
    }, [habits])

    return (
        <HabitContext.Provider value={{
            habits,
            addHabit,
            updateHabit,
            deleteHabit,
            getHabitsByCategory,
            getHabitById,
        }}>
            {children}
        </HabitContext.Provider>
    )
}
