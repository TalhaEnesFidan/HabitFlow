import { useState, useMemo } from 'react'
import { useHabits, CATEGORIES } from '../context/HabitContext'
import { useLogs, formatDate, getToday } from '../context/LogContext'
import { calculateStreak, getLongestStreak } from '../utils/streakUtils'
import { Link } from 'react-router-dom'
import '../styles/Stats.css'

export default function StatsPage() {
    const { habits } = useHabits()
    const { logs, isCompleted } = useLogs()
    const [calendarMonth, setCalendarMonth] = useState(new Date())

    // ---- GENEL İSTATİSTİKLER ----
    const generalStats = useMemo(() => {
        if (habits.length === 0) return null

        const totalCompleted = logs.filter(l => l.completed).length
        const allStreaks = habits.map(h => calculateStreak(h.id, logs))
        const allLongest = habits.map(h => getLongestStreak(h.id, logs))
        const maxCurrentStreak = Math.max(0, ...allStreaks)
        const maxLongestStreak = Math.max(0, ...allLongest)

        // Last 7 days completion rate
        let last7total = 0, last7completed = 0
        for (let i = 0; i < 7; i++) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            const dateStr = formatDate(d)
            habits.forEach(h => {
                last7total++
                if (logs.some(l => l.habitId === h.id && l.date === dateStr && l.completed)) {
                    last7completed++
                }
            })
        }
        const weeklyRate = last7total > 0 ? Math.round((last7completed / last7total) * 100) : 0

        // Last 30 days completion rate
        let last30total = 0, last30completed = 0
        for (let i = 0; i < 30; i++) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            const dateStr = formatDate(d)
            habits.forEach(h => {
                last30total++
                if (logs.some(l => l.habitId === h.id && l.date === dateStr && l.completed)) {
                    last30completed++
                }
            })
        }
        const monthlyRate = last30total > 0 ? Math.round((last30completed / last30total) * 100) : 0

        // Most consistent habit
        let bestHabit = null
        let bestRate = 0
        habits.forEach(h => {
            const hLogs = logs.filter(l => l.habitId === h.id && l.completed)
            const rate = hLogs.length
            if (rate > bestRate) {
                bestRate = rate
                bestHabit = h
            }
        })

        return {
            totalHabits: habits.length,
            totalCompleted,
            maxCurrentStreak,
            maxLongestStreak,
            weeklyRate,
            monthlyRate,
            bestHabit,
        }
    }, [habits, logs])

    // ---- HAFTALIK HEATMAP (son 7 gün) ----
    const heatmapData = useMemo(() => {
        const days = []
        for (let i = 6; i >= 0; i--) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            const dateStr = formatDate(d)
            const total = habits.length
            const completed = habits.filter(h =>
                logs.some(l => l.habitId === h.id && l.date === dateStr && l.completed)
            ).length
            const rate = total > 0 ? completed / total : 0

            let level = 0
            if (rate > 0 && rate <= 0.25) level = 1
            else if (rate > 0.25 && rate <= 0.5) level = 2
            else if (rate > 0.5 && rate <= 0.75) level = 3
            else if (rate > 0.75) level = 4

            days.push({
                date: dateStr,
                dayName: d.toLocaleDateString('tr-TR', { weekday: 'short' }),
                dayNum: d.getDate(),
                completed,
                total,
                rate: Math.round(rate * 100),
                level,
                isToday: dateStr === getToday(),
            })
        }
        return days
    }, [habits, logs])

    // ---- AYLIK TAKVİM ----
    const calendarData = useMemo(() => {
        const year = calendarMonth.getFullYear()
        const month = calendarMonth.getMonth()
        const firstDay = new Date(year, month, 1)
        const lastDay = new Date(year, month + 1, 0)
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        // Days offset (Monday = 0)
        let startOffset = firstDay.getDay() - 1
        if (startOffset < 0) startOffset = 6

        const days = []

        // Empty cells for offset
        for (let i = 0; i < startOffset; i++) {
            days.push({ empty: true })
        }

        // Actual days
        for (let d = 1; d <= lastDay.getDate(); d++) {
            const date = new Date(year, month, d)
            const dateStr = formatDate(date)
            const isFuture = date > today
            const isToday = dateStr === getToday()

            let rate = 0
            if (!isFuture && habits.length > 0) {
                const completed = habits.filter(h =>
                    logs.some(l => l.habitId === h.id && l.date === dateStr && l.completed)
                ).length
                rate = Math.round((completed / habits.length) * 100)
            }

            let rateClass = 'complete-0'
            if (isFuture) rateClass = 'future'
            else if (rate === 100) rateClass = 'complete-100'
            else if (rate >= 75) rateClass = 'complete-75'
            else if (rate >= 50) rateClass = 'complete-50'
            else if (rate >= 25) rateClass = 'complete-25'
            else if (rate === 0 && dateStr <= getToday()) rateClass = 'complete-0'

            days.push({
                day: d,
                dateStr,
                rate,
                rateClass,
                isFuture,
                isToday,
            })
        }

        return days
    }, [calendarMonth, habits, logs])

    // ---- KATEGORİ BAZINDA BAŞARI ----
    const categoryStats = useMemo(() => {
        return CATEGORIES.map(cat => {
            const catHabits = habits.filter(h => h.category === cat.id)
            if (catHabits.length === 0) return null

            let total = 0, completed = 0
            for (let i = 0; i < 7; i++) {
                const d = new Date()
                d.setDate(d.getDate() - i)
                const dateStr = formatDate(d)
                catHabits.forEach(h => {
                    total++
                    if (logs.some(l => l.habitId === h.id && l.date === dateStr && l.completed)) {
                        completed++
                    }
                })
            }

            const rate = total > 0 ? Math.round((completed / total) * 100) : 0
            return { ...cat, habitCount: catHabits.length, rate, completed, total }
        }).filter(Boolean)
    }, [habits, logs])

    // ---- EN İYİ ALIŞKANLIKLAR ----
    const bestHabits = useMemo(() => {
        return habits.map(h => {
            let total = 0, completed = 0
            for (let i = 0; i < 30; i++) {
                const d = new Date()
                d.setDate(d.getDate() - i)
                const dateStr = formatDate(d)
                total++
                if (logs.some(l => l.habitId === h.id && l.date === dateStr && l.completed)) {
                    completed++
                }
            }
            const rate = total > 0 ? Math.round((completed / total) * 100) : 0
            return { ...h, rate, completed }
        }).sort((a, b) => b.rate - a.rate)
    }, [habits, logs])

    if (habits.length === 0) {
        return (
            <div className="stats-page">
                <h2>📈 İstatistikler</h2>
                <div className="stats-empty">
                    <div className="stats-empty-icon">📊</div>
                    <h3>Henüz veri yok</h3>
                    <p style={{ marginBottom: '1rem' }}>Alışkanlık ekleyip takip etmeye başladığında istatistiklerin burada görünecek.</p>
                    <Link to="/aliskanlik/yeni" className="btn btn-primary">
                        ➕ İlk Alışkanlığını Ekle
                    </Link>
                </div>
            </div>
        )
    }

    const monthNames = [
        'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
        'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
    ]

    return (
        <div className="stats-page">
            <h2>📈 İstatistikler</h2>

            {/* Genel İstatistikler */}
            {generalStats && (
                <div className="stats-summary">
                    <div className="stats-card">
                        <div className="stats-card-icon">🎯</div>
                        <div className="stats-card-value">{generalStats.totalCompleted}</div>
                        <div className="stats-card-label">Toplam Tamamlanan</div>
                    </div>
                    <div className="stats-card">
                        <div className="stats-card-icon">🔥</div>
                        <div className="stats-card-value">{generalStats.maxCurrentStreak}</div>
                        <div className="stats-card-label">Aktif En Uzun Seri</div>
                    </div>
                    <div className="stats-card">
                        <div className="stats-card-icon">🏆</div>
                        <div className="stats-card-value">{generalStats.maxLongestStreak}</div>
                        <div className="stats-card-label">Tüm Zamanların Rekoru</div>
                    </div>
                    <div className="stats-card">
                        <div className="stats-card-icon">📅</div>
                        <div className="stats-card-value">%{generalStats.weeklyRate}</div>
                        <div className="stats-card-label">Haftalık Başarı</div>
                    </div>
                    <div className="stats-card">
                        <div className="stats-card-icon">📊</div>
                        <div className="stats-card-value">%{generalStats.monthlyRate}</div>
                        <div className="stats-card-label">Aylık Başarı</div>
                    </div>
                    <div className="stats-card">
                        <div className="stats-card-icon">💪</div>
                        <div className="stats-card-value">{generalStats.totalHabits}</div>
                        <div className="stats-card-label">Aktif Alışkanlık</div>
                    </div>
                </div>
            )}

            {/* Haftalık Isı Haritası */}
            <div className="stats-section">
                <h3 className="stats-section-title">🗓️ Son 7 Gün</h3>
                <div className="heatmap-container">
                    <div className="heatmap-grid">
                        {heatmapData.map((day, i) => (
                            <div key={i} style={{ textAlign: 'center' }}>
                                <div className="heatmap-day-label">{day.dayName}</div>
                                <div
                                    className={`heatmap-cell level-${day.level} ${day.isToday ? 'today' : ''}`}
                                    title={`${day.date}: ${day.completed}/${day.total} (%${day.rate})`}
                                >
                                    {day.dayNum}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="heatmap-legend">
                        <span>Az</span>
                        <div className="heatmap-legend-cell level-0" style={{ background: 'var(--border-light)' }} />
                        <div className="heatmap-legend-cell" style={{ background: 'rgba(16, 185, 129, 0.25)' }} />
                        <div className="heatmap-legend-cell" style={{ background: 'rgba(16, 185, 129, 0.5)' }} />
                        <div className="heatmap-legend-cell" style={{ background: 'rgba(16, 185, 129, 0.75)' }} />
                        <div className="heatmap-legend-cell" style={{ background: 'var(--success)' }} />
                        <span>Çok</span>
                    </div>
                </div>
            </div>

            {/* Aylık Takvim */}
            <div className="stats-section">
                <h3 className="stats-section-title">📅 Aylık Görünüm</h3>
                <div className="calendar-container">
                    <div className="calendar-header">
                        <button
                            className="calendar-nav-btn"
                            onClick={() => {
                                const prev = new Date(calendarMonth)
                                prev.setMonth(prev.getMonth() - 1)
                                setCalendarMonth(prev)
                            }}
                        >
                            ‹
                        </button>
                        <span className="calendar-month">
                            {monthNames[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
                        </span>
                        <button
                            className="calendar-nav-btn"
                            onClick={() => {
                                const next = new Date(calendarMonth)
                                next.setMonth(next.getMonth() + 1)
                                if (next <= new Date()) setCalendarMonth(next)
                            }}
                        >
                            ›
                        </button>
                    </div>
                    <div className="calendar-grid">
                        {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(d => (
                            <div key={d} className="calendar-day-header">{d}</div>
                        ))}
                        {calendarData.map((day, i) => (
                            <div
                                key={i}
                                className={`calendar-day ${day.empty ? 'empty' : ''} ${day.rateClass || ''} ${day.isToday ? 'is-today' : ''} ${!day.empty ? 'has-data' : ''}`}
                                title={day.empty ? '' : `${day.dateStr}: %${day.rate}`}
                            >
                                {day.day || ''}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Kategori Bazında Başarı */}
            {categoryStats.length > 0 && (
                <div className="stats-section">
                    <h3 className="stats-section-title">📂 Kategori Bazında Başarı (Haftalık)</h3>
                    <div className="bar-chart-container">
                        <div className="bar-chart">
                            {categoryStats.map((cat, i) => (
                                <div key={i} className="bar-item">
                                    <div className="bar-value">%{cat.rate}</div>
                                    <div
                                        className="bar-fill"
                                        style={{
                                            height: `${Math.max(cat.rate, 3)}%`,
                                            background: `linear-gradient(180deg, var(--primary), var(--primary-light))`,
                                        }}
                                    />
                                    <div className="bar-label">{cat.icon} {cat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* En İyi Alışkanlıklar */}
            {bestHabits.length > 0 && (
                <div className="stats-section">
                    <h3 className="stats-section-title">🏅 Alışkanlık Sıralaması (Son 30 Gün)</h3>
                    <div className="best-habits">
                        {bestHabits.slice(0, 5).map((h, i) => {
                            const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''
                            return (
                                <div key={h.id} className="best-habit-item">
                                    <div className={`best-habit-rank ${rankClass}`}>
                                        {i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}
                                    </div>
                                    <span style={{ fontSize: '1.3rem' }}>{h.emoji}</span>
                                    <div className="best-habit-info">
                                        <div className="best-habit-name">{h.name}</div>
                                        <div className="best-habit-rate">%{h.rate} başarı · {h.completed}/30 gün</div>
                                    </div>
                                    <div className="best-habit-bar">
                                        <div
                                            className="best-habit-bar-fill"
                                            style={{
                                                width: `${h.rate}%`,
                                                background: h.color,
                                            }}
                                        />
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}
