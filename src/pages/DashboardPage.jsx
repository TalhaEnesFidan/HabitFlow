import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useHabits, CATEGORIES } from '../context/HabitContext'
import { useLogs, formatDate, getToday } from '../context/LogContext'
import '../styles/Dashboard.css'

// Streak calculation helper
function calculateStreak(habitId, logs) {
    const habitLogs = logs.filter(l => l.habitId === habitId && l.completed)
    if (habitLogs.length === 0) return 0

    const dates = habitLogs.map(l => l.date).sort().reverse()
    const today = getToday()
    const yesterday = formatDate(new Date(Date.now() - 86400000))

    // Streak must include today or yesterday
    if (dates[0] !== today && dates[0] !== yesterday) return 0

    let streak = 1
    for (let i = 0; i < dates.length - 1; i++) {
        const current = new Date(dates[i])
        const prev = new Date(dates[i + 1])
        const diff = (current - prev) / 86400000
        if (diff === 1) {
            streak++
        } else {
            break
        }
    }
    return streak
}

export default function DashboardPage() {
    const { habits, deleteHabit } = useHabits()
    const { toggleHabit, setProgress, isCompleted, getLog, logs } = useLogs()

    const [selectedDate, setSelectedDate] = useState(new Date())
    const [activeCategory, setActiveCategory] = useState('all')
    const [deleteConfirm, setDeleteConfirm] = useState(null) // habit to delete

    const todayStr = getToday()

    // Use string-based date comparison (no timezone issues)
    const selectedDateStr = formatDate(selectedDate)
    const isToday = selectedDateStr === todayStr

    // Min date: 2 days back
    const minDateObj = new Date()
    minDateObj.setDate(minDateObj.getDate() - 2)
    const minDateStr = formatDate(minDateObj)

    const navigateDate = (direction) => {
        const newDate = new Date(selectedDate)
        newDate.setDate(newDate.getDate() + direction)
        const newDateStr = formatDate(newDate)

        // Can't go forward past today, can't go back more than 2 days
        if (newDateStr <= todayStr && newDateStr >= minDateStr) {
            setSelectedDate(newDate)
        }
    }

    // Get day of week (0 = Monday)
    const getDayOfWeek = (date) => {
        const day = date.getDay()
        return day === 0 ? 6 : day - 1
    }

    // Filter habits for selected date (based on frequency)
    const filteredHabits = useMemo(() => {
        let result = habits.filter(h => {
            if (h.frequency === 'daily') return true
            const dayOfWeek = getDayOfWeek(selectedDate)
            return h.days && h.days.includes(dayOfWeek)
        })

        if (activeCategory !== 'all') {
            result = result.filter(h => h.category === activeCategory)
        }

        return result
    }, [habits, selectedDate, activeCategory])

    // Completion stats
    const completedCount = filteredHabits.filter(h => isCompleted(h.id, selectedDate)).length
    const totalCount = filteredHabits.length
    const completionPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

    const isPast = selectedDateStr < todayStr

    const dayNames = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']

    const motivationalMessages = [
        'Harika! Bugün tam gaz devam! 🎉',
        'Süpersin! Tüm alışkanlıklarını tamamladın! 🏆',
        'Muhteşem! Bugün %100 başarı! 🌟',
    ]

    const handleDelete = (habit) => {
        setDeleteConfirm(habit)
    }

    const confirmDelete = () => {
        if (deleteConfirm) {
            deleteHabit(deleteConfirm.id)
            setDeleteConfirm(null)
        }
    }

    return (
        <div className="dashboard-page">
            {/* Date Navigation */}
            <div className="date-nav">
                <button
                    className="date-nav-btn"
                    onClick={() => navigateDate(-1)}
                    disabled={selectedDateStr <= minDateStr}
                >
                    ‹
                </button>
                <div className="date-nav-center">
                    <div className="date-display">
                        <div className="date-display-day">
                            {isToday ? 'Bugün' : dayNames[selectedDate.getDay()]}
                        </div>
                        <div className="date-display-full">
                            {selectedDate.toLocaleDateString('tr-TR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                            })}
                        </div>
                    </div>
                    {isToday && <span className="today-badge">Bugün</span>}
                </div>
                <button
                    className="date-nav-btn"
                    onClick={() => navigateDate(1)}
                    disabled={isToday}
                >
                    ›
                </button>
            </div>

            {/* Daily Progress */}
            <div className="daily-progress">
                <div className="daily-progress-header">
                    <span className="daily-progress-title">Günlük İlerleme</span>
                    <span className="daily-progress-percent">{completionPercent}%</span>
                </div>
                <div className="daily-progress-bar">
                    <div
                        className={`daily-progress-bar-fill ${completionPercent === 100 ? 'complete' : ''}`}
                        style={{ width: `${completionPercent}%` }}
                    />
                </div>
                <div className="daily-progress-stats">
                    <div>Tamamlanan: <span>{completedCount}</span></div>
                    <div>Toplam: <span>{totalCount}</span></div>
                    <div>Kalan: <span>{totalCount - completedCount}</span></div>
                </div>
            </div>

            {/* Category Filter */}
            {habits.length > 0 && (
                <div className="category-filter">
                    <button
                        className={`category-filter-btn ${activeCategory === 'all' ? 'active' : ''}`}
                        onClick={() => setActiveCategory('all')}
                    >
                        🌟 Tümü
                    </button>
                    {CATEGORIES.map(cat => {
                        const count = habits.filter(h => h.category === cat.id).length
                        if (count === 0) return null
                        return (
                            <button
                                key={cat.id}
                                className={`category-filter-btn ${activeCategory === cat.id ? 'active' : ''}`}
                                onClick={() => setActiveCategory(cat.id)}
                            >
                                {cat.icon} {cat.label} ({count})
                            </button>
                        )
                    })}
                </div>
            )}

            {/* Habits List */}
            {filteredHabits.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">
                        {habits.length === 0 ? '🌱' : '📭'}
                    </div>
                    <h3>
                        {habits.length === 0 ? 'Henüz alışkanlık eklemedin' : 'Bu kategoride alışkanlık yok'}
                    </h3>
                    <p>
                        {habits.length === 0
                            ? 'İlk alışkanlığını oluşturarak başla!'
                            : 'Başka bir kategori seç veya yeni alışkanlık ekle.'
                        }
                    </p>
                    <Link to="/aliskanlik/yeni" className="btn btn-primary">
                        ➕ Yeni Alışkanlık Ekle
                    </Link>
                </div>
            ) : (
                <div className="habits-list">
                    {filteredHabits.map(habit => {
                        const done = isCompleted(habit.id, selectedDate)
                        const log = getLog(habit.id, selectedDate)
                        const streak = calculateStreak(habit.id, logs)
                        const showFailed = isPast && !done

                        return (
                            <div
                                key={habit.id}
                                className={`habit-card ${done ? 'completed' : ''} ${showFailed ? 'not-completed-past' : ''}`}
                                style={{ '--habit-color': habit.color }}
                            >
                                <div
                                    style={{
                                        position: 'absolute',
                                        left: 0,
                                        top: 0,
                                        bottom: 0,
                                        width: 4,
                                        background: done ? 'var(--success)' : showFailed ? 'var(--danger)' : habit.color,
                                        borderRadius: '0 4px 4px 0',
                                    }}
                                />

                                <div
                                    className="habit-card-icon"
                                    style={{
                                        background: done
                                            ? 'var(--success-light)'
                                            : showFailed
                                                ? 'var(--danger-light)'
                                                : habit.color + '18',
                                    }}
                                >
                                    {habit.emoji}
                                </div>

                                <div className="habit-card-info">
                                    <div className="habit-card-name">{habit.name}</div>
                                    {habit.description && (
                                        <div className="habit-card-desc">{habit.description}</div>
                                    )}
                                    {streak > 0 && (
                                        <div className="habit-card-streak">
                                            🔥 {streak} gün seri
                                        </div>
                                    )}
                                </div>

                                <div className="habit-card-actions">
                                    {/* Delete button */}
                                    <button
                                        className="habit-delete-btn"
                                        onClick={() => handleDelete(habit)}
                                        title="Alışkanlığı sil"
                                    >
                                        🗑️
                                    </button>

                                    {/* Quantitative goals */}
                                    {habit.goalType !== 'check' && (
                                        <div className="progress-controls">
                                            <button
                                                className="progress-btn"
                                                onClick={() => {
                                                    const current = log?.progressValue || 0
                                                    if (current > 0) {
                                                        setProgress(habit.id, selectedDate, current - 1)
                                                    }
                                                }}
                                            >
                                                −
                                            </button>
                                            <span className="progress-value">
                                                {log?.progressValue || 0}/{habit.goalValue}
                                                {habit.goalUnit ? ` ${habit.goalUnit}` : ''}
                                            </span>
                                            <button
                                                className="progress-btn"
                                                onClick={() => {
                                                    const current = log?.progressValue || 0
                                                    setProgress(habit.id, selectedDate, current + 1)
                                                }}
                                            >
                                                +
                                            </button>
                                        </div>
                                    )}

                                    {/* Simple toggle button */}
                                    <button
                                        className={`complete-btn ${done ? 'done' : ''} ${showFailed ? 'failed' : ''}`}
                                        onClick={() => {
                                            if (habit.goalType === 'check') {
                                                toggleHabit(habit.id, selectedDate)
                                            } else {
                                                // For quantitative goals, toggle full completion
                                                if (done) {
                                                    setProgress(habit.id, selectedDate, 0)
                                                } else {
                                                    setProgress(habit.id, selectedDate, habit.goalValue)
                                                }
                                            }
                                        }}
                                    >
                                        {done ? '✓' : showFailed ? '✕' : ''}
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Motivational message when all done */}
            {completionPercent === 100 && totalCount > 0 && (
                <div className="motivation-msg">
                    {motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)]}
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirm && (
                <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                            {deleteConfirm.emoji}
                        </div>
                        <h3>"{deleteConfirm.name}" silinsin mi?</h3>
                        <p style={{ color: 'var(--text-secondary)', margin: '1rem 0' }}>
                            Bu alışkanlık ve tüm ilerleme kayıtları kalıcı olarak silinecek.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>
                                Vazgeç
                            </button>
                            <button className="btn btn-danger" onClick={confirmDelete}>
                                🗑️ Sil
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
