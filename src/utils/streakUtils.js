// Streak calculation utilities

import { formatDate, getToday } from '../context/LogContext'

/**
 * Calculate current streak for a habit
 * Streak = consecutive days completed, must include today or yesterday
 */
export function calculateStreak(habitId, logs) {
    const habitLogs = logs
        .filter(l => l.habitId === habitId && l.completed)
        .map(l => l.date)
        .sort()
        .reverse()

    if (habitLogs.length === 0) return 0

    const today = getToday()
    const yesterday = formatDate(new Date(Date.now() - 86400000))

    // Streak must include today or yesterday to be active
    if (habitLogs[0] !== today && habitLogs[0] !== yesterday) return 0

    let streak = 1
    for (let i = 0; i < habitLogs.length - 1; i++) {
        const current = new Date(habitLogs[i])
        const prev = new Date(habitLogs[i + 1])
        const diff = Math.round((current - prev) / 86400000)
        if (diff === 1) {
            streak++
        } else {
            break
        }
    }
    return streak
}

/**
 * Calculate the longest streak ever for a habit
 */
export function getLongestStreak(habitId, logs) {
    const habitLogs = logs
        .filter(l => l.habitId === habitId && l.completed)
        .map(l => l.date)
        .sort()

    if (habitLogs.length === 0) return 0

    let longest = 1
    let current = 1

    for (let i = 1; i < habitLogs.length; i++) {
        const prev = new Date(habitLogs[i - 1])
        const curr = new Date(habitLogs[i])
        const diff = Math.round((curr - prev) / 86400000)

        if (diff === 1) {
            current++
            longest = Math.max(longest, current)
        } else if (diff > 1) {
            current = 1
        }
        // diff === 0 means same day, skip
    }

    return longest
}

/**
 * Get streak freeze count for a user (resets monthly)
 */
export function getStreakFreezes(userId) {
    const key = `habitflow_freezes_${userId}`
    const data = JSON.parse(localStorage.getItem(key) || '{}')
    const currentMonth = new Date().getMonth() + '-' + new Date().getFullYear()

    if (data.month !== currentMonth) {
        // Reset to 2 freezes per month
        return { remaining: 2, month: currentMonth, used: [] }
    }

    return data
}

/**
 * Use a streak freeze for a specific date
 */
export function useStreakFreeze(userId, habitId, date) {
    const freezes = getStreakFreezes(userId)

    if (freezes.remaining <= 0) {
        return { success: false, message: 'Bu ay freeze hakkın kalmadı!' }
    }

    freezes.remaining--
    freezes.used.push({ habitId, date: formatDate(date), usedAt: new Date().toISOString() })

    const key = `habitflow_freezes_${userId}`
    const currentMonth = new Date().getMonth() + '-' + new Date().getFullYear()
    localStorage.setItem(key, JSON.stringify({ ...freezes, month: currentMonth }))

    return { success: true, remaining: freezes.remaining }
}

/**
 * Get motivational messages for streak events
 */
export function getStreakMessage(streak) {
    if (streak >= 50) return { emoji: '⚡', text: 'İnanılmaz! 50 günlük seri — sen bir efsanesin!' }
    if (streak >= 30) return { emoji: '🏆', text: 'Muhteşem! 30 gün — artık bu bir yaşam tarzı!' }
    if (streak >= 21) return { emoji: '💎', text: 'Harika! 21 gün — alışkanlık oluştu!' }
    if (streak >= 14) return { emoji: '🔥', text: '2 hafta tamam! Devam et, durma!' }
    if (streak >= 7) return { emoji: '🌟', text: '1 hafta! Müthiş gidiyorsun!' }
    if (streak >= 3) return { emoji: '💪', text: '3 gün seri! İyi başlangıç!' }
    if (streak >= 1) return { emoji: '✨', text: 'İlk adım atıldı! Yarın da devam!' }
    return { emoji: '🌱', text: 'Bugün başla, yarın devam et!' }
}

/**
 * Message when a streak is broken
 */
export function getStreakBrokenMessage() {
    const messages = [
        { emoji: '💪', text: 'Serin bitti ama sen bitmezsin! Bugünden yeniden başla!' },
        { emoji: '🔄', text: 'Her düşüş yeni bir başlangıçtır. Hadi tekrar dene!' },
        { emoji: '🌅', text: 'Yeni bir gün, yeni bir fırsat. Serine yeniden başla!' },
        { emoji: '⭐', text: 'Başarısızlık yok, sadece öğrenme var. Hadi devam!' },
        { emoji: '🚀', text: 'Bir gün kaçırmak normal. Önemli olan devam etmek!' },
    ]
    return messages[Math.floor(Math.random() * messages.length)]
}

/**
 * Get total stats for a habit
 */
export function getHabitStats(habitId, logs) {
    const habitLogs = logs.filter(l => l.habitId === habitId && l.completed)
    const totalCompleted = habitLogs.length
    const currentStreak = calculateStreak(habitId, logs)
    const longestStreak = getLongestStreak(habitId, logs)

    // Last 7 days completion
    const last7days = []
    for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const dateStr = formatDate(date)
        last7days.push({
            date: dateStr,
            dayName: date.toLocaleDateString('tr-TR', { weekday: 'short' }),
            completed: habitLogs.some(l => l.date === dateStr),
        })
    }

    // Last 30 days completion rate
    let last30completed = 0
    for (let i = 0; i < 30; i++) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const dateStr = formatDate(date)
        if (habitLogs.some(l => l.date === dateStr)) last30completed++
    }
    const last30rate = Math.round((last30completed / 30) * 100)

    return {
        totalCompleted,
        currentStreak,
        longestStreak,
        last7days,
        last30rate,
    }
}
