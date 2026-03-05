import { useMemo, useState, useEffect, useRef } from 'react'
import { useHabits } from '../context/HabitContext'
import { useLogs, formatDate, getToday } from '../context/LogContext'
import { calculateStreak, getLongestStreak } from '../utils/streakUtils'
import { api } from '../api'
import '../styles/Badges.css'

const BADGE_DEFINITIONS = [
    {
        id: 'first_flame',
        name: 'İlk Alev',
        icon: '🔥',
        condition: 'İlk alışkanlığını 7 gün üst üste tamamla',
        check: (habits, logs) => {
            return habits.some(h => getLongestStreak(h.id, logs) >= 7)
        },
        getProgress: (habits, logs) => {
            const max = Math.max(0, ...habits.map(h => getLongestStreak(h.id, logs)))
            return { current: Math.min(max, 7), target: 7 }
        }
    },
    {
        id: 'perfect_week',
        name: 'Mükemmel Hafta',
        icon: '🏆',
        condition: 'Bir haftayı %100 tamamla',
        check: (habits, logs) => {
            if (habits.length === 0) return false
            for (let i = 6; i >= 0; i--) {
                const d = new Date()
                d.setDate(d.getDate() - i)
                const dateStr = formatDate(d)
                const allDone = habits.every(h =>
                    logs.some(l => l.habitId === h.id && l.date === dateStr && l.completed)
                )
                if (!allDone) return false
            }
            return true
        },
        getProgress: (habits, logs) => {
            if (habits.length === 0) return { current: 0, target: 7 }
            let consecutive = 0
            for (let i = 0; i < 7; i++) {
                const d = new Date()
                d.setDate(d.getDate() - i)
                const dateStr = formatDate(d)
                const allDone = habits.every(h =>
                    logs.some(l => l.habitId === h.id && l.date === dateStr && l.completed)
                )
                if (allDone) consecutive++
                else break
            }
            return { current: consecutive, target: 7 }
        }
    },
    {
        id: 'monthly_champion',
        name: 'Aylık Şampiyon',
        icon: '🌟',
        condition: 'Bir ayı %90 ve üzeri tamamla',
        check: (habits, logs) => {
            if (habits.length === 0) return false
            let total = 0, completed = 0
            for (let i = 0; i < 30; i++) {
                const d = new Date()
                d.setDate(d.getDate() - i)
                const dateStr = formatDate(d)
                habits.forEach(h => {
                    total++
                    if (logs.some(l => l.habitId === h.id && l.date === dateStr && l.completed)) completed++
                })
            }
            return total > 0 && (completed / total) >= 0.9
        },
        getProgress: (habits, logs) => {
            if (habits.length === 0) return { current: 0, target: 90 }
            let total = 0, completed = 0
            for (let i = 0; i < 30; i++) {
                const d = new Date()
                d.setDate(d.getDate() - i)
                const dateStr = formatDate(d)
                habits.forEach(h => {
                    total++
                    if (logs.some(l => l.habitId === h.id && l.date === dateStr && l.completed)) completed++
                })
            }
            const rate = total > 0 ? Math.round((completed / total) * 100) : 0
            return { current: rate, target: 90 }
        }
    },
    {
        id: 'speed_train',
        name: 'Hız Treni',
        icon: '⚡',
        condition: '50 günlük streak',
        check: (habits, logs) => {
            return habits.some(h => getLongestStreak(h.id, logs) >= 50)
        },
        getProgress: (habits, logs) => {
            const max = Math.max(0, ...habits.map(h => getLongestStreak(h.id, logs)))
            return { current: Math.min(max, 50), target: 50 }
        }
    },
    {
        id: 'target_hunter',
        name: 'Hedef Avcısı',
        icon: '🎯',
        condition: '10 farklı alışkanlık oluştur',
        check: (habits) => habits.length >= 10,
        getProgress: (habits) => ({ current: Math.min(habits.length, 10), target: 10 })
    },
    {
        id: 'versatile',
        name: 'Çok Yönlü',
        icon: '🌈',
        condition: '5 farklı kategoride alışkanlık tamamla',
        check: (habits, logs) => {
            const categories = new Set()
            habits.forEach(h => {
                if (logs.some(l => l.habitId === h.id && l.completed)) {
                    categories.add(h.category)
                }
            })
            return categories.size >= 5
        },
        getProgress: (habits, logs) => {
            const categories = new Set()
            habits.forEach(h => {
                if (logs.some(l => l.habitId === h.id && l.completed)) {
                    categories.add(h.category)
                }
            })
            return { current: Math.min(categories.size, 5), target: 5 }
        }
    },
    {
        id: 'starter',
        name: 'Başlangıç',
        icon: '🌱',
        condition: 'İlk alışkanlığını oluştur',
        check: (habits) => habits.length >= 1,
        getProgress: (habits) => ({ current: Math.min(habits.length, 1), target: 1 })
    },
    {
        id: 'first_complete',
        name: 'İlk Adım',
        icon: '✨',
        condition: 'İlk alışkanlığını tamamla',
        check: (habits, logs) => logs.some(l => l.completed),
        getProgress: (habits, logs) => ({
            current: logs.some(l => l.completed) ? 1 : 0,
            target: 1,
        })
    },
]

// Simple confetti effect
function Confetti({ show, onDone }) {
    const canvasRef = useRef(null)

    useEffect(() => {
        if (!show) return
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight

        const particles = []
        const colors = ['#7C3AED', '#F59E0B', '#10B981', '#EF4444', '#3B82F6', '#EC4899']

        for (let i = 0; i < 100; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height,
                vx: (Math.random() - 0.5) * 4,
                vy: Math.random() * 3 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 6 + 3,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
            })
        }

        let frame = 0
        const maxFrames = 120

        function animate() {
            if (frame >= maxFrames) {
                ctx.clearRect(0, 0, canvas.width, canvas.height)
                onDone?.()
                return
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height)

            particles.forEach(p => {
                p.x += p.vx
                p.y += p.vy
                p.vy += 0.05
                p.rotation += p.rotationSpeed

                ctx.save()
                ctx.translate(p.x, p.y)
                ctx.rotate((p.rotation * Math.PI) / 180)
                ctx.fillStyle = p.color
                ctx.globalAlpha = 1 - frame / maxFrames
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size)
                ctx.restore()
            })

            frame++
            requestAnimationFrame(animate)
        }

        animate()
    }, [show, onDone])

    if (!show) return null

    return (
        <div className="confetti-container">
            <canvas ref={canvasRef} />
        </div>
    )
}

export default function BadgesPage() {
    const { habits } = useHabits()
    const { logs } = useLogs()
    const [showConfetti, setShowConfetti] = useState(false)
    const [newBadge, setNewBadge] = useState(null)
    const [savedBadges, setSavedBadges] = useState({})

    // Load saved badges from API on mount
    useEffect(() => {
        api.getBadges()
            .then(data => setSavedBadges(data.badges || {}))
            .catch(() => setSavedBadges({}))
    }, [])

    // Check and store earned badges
    const earnedBadges = useMemo(() => {
        const earned = {}

        BADGE_DEFINITIONS.forEach(badge => {
            const wasEarned = savedBadges[badge.id]
            const isNowEarned = badge.check(habits, logs)

            if (isNowEarned) {
                earned[badge.id] = wasEarned || new Date().toISOString()
            }
        })

        // Save and detect new
        const newKeys = Object.keys(earned).filter(k => !savedBadges[k])
        if (newKeys.length > 0) {
            // Save to API
            api.updateBadges(earned).catch(err => console.error('Badge kaydetme hatası:', err))
            setSavedBadges(earned)

            // Trigger confetti for new badge
            const newest = BADGE_DEFINITIONS.find(b => b.id === newKeys[0])
            if (newest) {
                setTimeout(() => {
                    setNewBadge(newest)
                    setShowConfetti(true)
                }, 300)
            }
        }

        return earned
    }, [habits, logs, savedBadges])

    const earnedCount = Object.keys(earnedBadges).length
    const totalBadges = BADGE_DEFINITIONS.length

    return (
        <div className="badges-page">
            <h2>🏆 Rozetler</h2>

            {/* Summary */}
            <div className="badges-summary">
                <div className="badges-summary-item">
                    <div className="badges-summary-value">{earnedCount}</div>
                    <div className="badges-summary-label">Kazanılan</div>
                </div>
                <div className="badges-summary-item">
                    <div className="badges-summary-value">{totalBadges - earnedCount}</div>
                    <div className="badges-summary-label">Kilitli</div>
                </div>
                <div className="badges-summary-item">
                    <div className="badges-summary-value">%{Math.round((earnedCount / totalBadges) * 100)}</div>
                    <div className="badges-summary-label">İlerleme</div>
                </div>
            </div>

            {/* Confetti */}
            <Confetti show={showConfetti} onDone={() => setShowConfetti(false)} />

            {/* New Badge Notification */}
            {newBadge && (
                <div className="modal-overlay" onClick={() => setNewBadge(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{newBadge.icon}</div>
                        <h3 style={{ marginBottom: '0.5rem' }}>Yeni Rozet Kazandın! 🎉</h3>
                        <p style={{ fontWeight: 600, fontSize: '1.2rem', marginBottom: '0.5rem' }}>{newBadge.name}</p>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{newBadge.condition}</p>
                        <button className="btn btn-primary" onClick={() => setNewBadge(null)}>Harika! 🎊</button>
                    </div>
                </div>
            )}

            {/* Badges Grid */}
            <div className="badges-grid">
                {BADGE_DEFINITIONS.map(badge => {
                    const isEarned = !!earnedBadges[badge.id]
                    const progress = badge.getProgress(habits, logs)
                    const progressPercent = Math.round((progress.current / progress.target) * 100)

                    return (
                        <div key={badge.id} className={`badge-card ${isEarned ? 'earned' : 'locked'}`}>
                            <span className="badge-icon">{badge.icon}</span>
                            <div className="badge-name">{badge.name}</div>
                            <div className="badge-condition">{badge.condition}</div>

                            {isEarned ? (
                                <div className="badge-earned-date">
                                    ✅ Kazanıldı
                                </div>
                            ) : (
                                <div className="badge-progress">
                                    <div className="badge-progress-text">
                                        {progress.current} / {progress.target}
                                    </div>
                                    <div className="badge-progress-bar">
                                        <div
                                            className="badge-progress-fill"
                                            style={{ width: `${Math.min(progressPercent, 100)}%` }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
