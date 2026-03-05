import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useHabits, CATEGORIES, HABIT_COLORS, HABIT_EMOJIS } from '../context/HabitContext'
import '../styles/NewHabit.css'

const GOAL_TYPES = [
    { id: 'check', label: '✅ Tamamla' },
    { id: 'count', label: '🔢 Adet' },
    { id: 'duration', label: '⏱️ Dakika' },
    { id: 'amount', label: '💧 Miktar' },
]

const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

export default function NewHabitPage() {
    const { addHabit } = useHabits()
    const navigate = useNavigate()

    const [form, setForm] = useState({
        name: '',
        description: '',
        emoji: '💪',
        color: HABIT_COLORS[0],
        category: 'kisisel',
        goalType: 'check',
        goalValue: 1,
        goalUnit: '',
        frequency: 'daily',
        days: [0, 1, 2, 3, 4, 5, 6],
        reminderTime: '',
    })
    const [error, setError] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        setError('')

        if (!form.name.trim()) {
            setError('Alışkanlık adı zorunludur!')
            return
        }

        addHabit(form)
        navigate('/dashboard')
    }

    const toggleDay = (dayIndex) => {
        setForm(prev => ({
            ...prev,
            days: prev.days.includes(dayIndex)
                ? prev.days.filter(d => d !== dayIndex)
                : [...prev.days, dayIndex].sort()
        }))
    }

    return (
        <div className="new-habit-page">
            <h2>✨ Yeni Alışkanlık Oluştur</h2>

            <div className="card">
                {error && <div className="auth-error">{error}</div>}

                <form className="habit-form" onSubmit={handleSubmit}>
                    {/* Emoji & Preview */}
                    <div className="emoji-picker-section">
                        <label className="form-label">Emoji Seç</label>
                        <div className="emoji-preview">
                            <div
                                className="emoji-preview-icon"
                                style={{ background: form.color + '20', border: `2px solid ${form.color}` }}
                            >
                                {form.emoji}
                            </div>
                            <div>
                                <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>
                                    {form.name || 'Alışkanlık Adı'}
                                </div>
                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                    {form.description || 'Açıklama ekle...'}
                                </div>
                            </div>
                        </div>
                        <div className="emoji-grid">
                            {HABIT_EMOJIS.map(emoji => (
                                <button
                                    type="button"
                                    key={emoji}
                                    className={`emoji-option ${form.emoji === emoji ? 'selected' : ''}`}
                                    onClick={() => setForm({ ...form, emoji })}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Name */}
                    <div className="form-group">
                        <label className="form-label">Alışkanlık Adı *</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Örn: Su iç, Kitap oku, Spor yap..."
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                    </div>

                    {/* Description */}
                    <div className="form-group">
                        <label className="form-label">Açıklama / İçerik</label>
                        <textarea
                            className="form-textarea"
                            placeholder="Bu alışkanlık neleri kapsıyor? Detayları yaz..."
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                        />
                    </div>

                    {/* Color */}
                    <div className="color-picker-section">
                        <label className="form-label">Renk Seç</label>
                        <div className="color-grid">
                            {HABIT_COLORS.map(color => (
                                <button
                                    type="button"
                                    key={color}
                                    className={`color-option ${form.color === color ? 'selected' : ''}`}
                                    style={{ background: color }}
                                    onClick={() => setForm({ ...form, color })}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Category */}
                    <div className="form-group">
                        <label className="form-label">Kategori</label>
                        <div className="category-grid">
                            {CATEGORIES.map(cat => (
                                <button
                                    type="button"
                                    key={cat.id}
                                    className={`category-option ${form.category === cat.id ? 'selected' : ''}`}
                                    onClick={() => setForm({ ...form, category: cat.id })}
                                >
                                    <span>{cat.icon}</span> {cat.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Goal Type */}
                    <div className="form-group">
                        <label className="form-label">Hedef Türü</label>
                        <div className="goal-type-options">
                            {GOAL_TYPES.map(gt => (
                                <button
                                    type="button"
                                    key={gt.id}
                                    className={`goal-type-option ${form.goalType === gt.id ? 'selected' : ''}`}
                                    onClick={() => setForm({ ...form, goalType: gt.id })}
                                >
                                    {gt.label}
                                </button>
                            ))}
                        </div>
                        {form.goalType !== 'check' && (
                            <div className="goal-value-row">
                                <input
                                    type="number"
                                    className="form-input"
                                    min="1"
                                    value={form.goalValue}
                                    onChange={(e) => setForm({ ...form, goalValue: parseInt(e.target.value) || 1 })}
                                />
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder={form.goalType === 'count' ? 'adet' : form.goalType === 'duration' ? 'dakika' : 'litre'}
                                    value={form.goalUnit}
                                    onChange={(e) => setForm({ ...form, goalUnit: e.target.value })}
                                    style={{ flex: 1 }}
                                />
                            </div>
                        )}
                    </div>

                    {/* Frequency */}
                    <div className="form-group">
                        <label className="form-label">Tekrar Sıklığı</label>
                        <div className="frequency-options">
                            <button
                                type="button"
                                className={`frequency-option ${form.frequency === 'daily' ? 'selected' : ''}`}
                                onClick={() => setForm({ ...form, frequency: 'daily', days: [0, 1, 2, 3, 4, 5, 6] })}
                            >
                                Her Gün
                            </button>
                            <button
                                type="button"
                                className={`frequency-option ${form.frequency === 'custom' ? 'selected' : ''}`}
                                onClick={() => setForm({ ...form, frequency: 'custom' })}
                            >
                                Belirli Günler
                            </button>
                        </div>
                        {form.frequency === 'custom' && (
                            <div className="day-selector">
                                {DAYS.map((day, i) => (
                                    <button
                                        type="button"
                                        key={i}
                                        className={`day-btn ${form.days.includes(i) ? 'selected' : ''}`}
                                        onClick={() => toggleDay(i)}
                                    >
                                        {day}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="form-actions">
                        <button type="button" className="btn btn-ghost" onClick={() => navigate('/dashboard')}>
                            İptal
                        </button>
                        <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                            ✨ Alışkanlık Oluştur
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
