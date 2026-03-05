import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useHabits } from '../context/HabitContext'
import { useLogs } from '../context/LogContext'
import { useNavigate } from 'react-router-dom'
import '../styles/Profile.css'

const AVATARS = ['😊', '😎', '🤩', '🥳', '😇', '🤗', '🦁', '🐱', '🐶', '🦊', '🐻', '🐼', '🐸', '🐵', '🦄', '🐲', '🌟', '⭐', '🔥', '💎', '🎯', '🎸', '🎮', '⚽']

export default function ProfilePage() {
    const { user, updateProfile, deleteAccount } = useAuth()
    const { habits } = useHabits()
    const { logs } = useLogs()
    const navigate = useNavigate()

    const [showAvatarPicker, setShowAvatarPicker] = useState(false)
    const [editing, setEditing] = useState(false)
    const [editName, setEditName] = useState(user?.username || '')
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

    const totalCompletions = logs.filter(l => l.completed).length
    const joinDate = user?.createdAt
        ? new Date(user.createdAt).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' })
        : 'Bilinmiyor'

    const handleAvatarSelect = async (emoji) => {
        try {
            await updateProfile({ avatar: emoji })
            setShowAvatarPicker(false)
        } catch (err) {
            console.error('Avatar güncelleme hatası:', err)
        }
    }

    const handleSaveName = async () => {
        if (editName.trim()) {
            try {
                await updateProfile({ username: editName.trim() })
                setEditing(false)
            } catch (err) {
                console.error('İsim güncelleme hatası:', err)
            }
        }
    }

    const handleDeleteAccount = async () => {
        try {
            await deleteAccount()
            navigate('/')
        } catch (err) {
            console.error('Hesap silme hatası:', err)
        }
    }

    const handleExportData = () => {
        const data = {
            user: { username: user.username, email: user.email },
            habits,
            logs,
            exportDate: new Date().toISOString(),
        }
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `habitflow_backup_${new Date().toISOString().split('T')[0]}.json`
        a.click()
        URL.revokeObjectURL(url)
    }

    return (
        <div className="profile-page">
            <h2>👤 Profil & Ayarlar</h2>

            {/* Profile Header */}
            <div className="profile-header">
                <div className="profile-avatar-section">
                    <div className="profile-avatar">
                        {user?.avatar || '😊'}
                    </div>
                    <div
                        className="profile-avatar-change"
                        onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                    >
                        Değiştir
                    </div>
                </div>
                <div className="profile-info">
                    {editing ? (
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <input
                                type="text"
                                className="form-input"
                                value={editName}
                                onChange={e => setEditName(e.target.value)}
                                style={{ flex: 1, padding: '0.4rem 0.6rem' }}
                            />
                            <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={handleSaveName}>
                                Kaydet
                            </button>
                        </div>
                    ) : (
                        <h3>
                            {user?.username || 'Kullanıcı'}
                            <button
                                onClick={() => { setEditing(true); setEditName(user?.username || '') }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', marginLeft: '0.5rem' }}
                            >
                                ✏️
                            </button>
                        </h3>
                    )}
                    <p>{user?.email}</p>
                    <div className="profile-joined">📅 Katılım: {joinDate}</div>
                </div>
            </div>

            {/* Avatar Picker */}
            {showAvatarPicker && (
                <div className="profile-card" style={{ marginBottom: 'var(--space-6)' }}>
                    <div className="avatar-picker">
                        {AVATARS.map(emoji => (
                            <button
                                key={emoji}
                                className={`avatar-option ${user?.avatar === emoji ? 'selected' : ''}`}
                                onClick={() => handleAvatarSelect(emoji)}
                            >
                                {emoji}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Quick Stats */}
            <div className="profile-section">
                <h3 className="profile-section-title">📊 Hızlı Bakış</h3>
                <div className="profile-card">
                    <div className="setting-row">
                        <div>
                            <div className="setting-label">Toplam Alışkanlık</div>
                            <div className="setting-desc">Aktif olarak takip edilen</div>
                        </div>
                        <span style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--primary)' }}>{habits.length}</span>
                    </div>
                    <div className="setting-row">
                        <div>
                            <div className="setting-label">Toplam Tamamlama</div>
                            <div className="setting-desc">Tüm zamanlar boyunca</div>
                        </div>
                        <span style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--success)' }}>{totalCompletions}</span>
                    </div>
                </div>
            </div>

            {/* Data Management */}
            <div className="profile-section">
                <h3 className="profile-section-title">💾 Veri Yönetimi</h3>
                <div className="profile-card">
                    <div className="setting-row">
                        <div>
                            <div className="setting-label">Veriyi Dışa Aktar</div>
                            <div className="setting-desc">Tüm alışkanlık ve log verilerini JSON olarak indir</div>
                        </div>
                        <button className="btn btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }} onClick={handleExportData}>
                            📥 İndir
                        </button>
                    </div>
                </div>
            </div>

            {/* Danger Zone */}
            <div className="profile-section danger-zone">
                <h3 className="profile-section-title">⚠️ Tehlikeli Bölge</h3>
                <div className="profile-card" style={{ borderColor: 'var(--danger-light)' }}>
                    <div className="setting-row">
                        <div>
                            <div className="setting-label" style={{ color: 'var(--danger)' }}>Hesabı Sil</div>
                            <div className="setting-desc">Tüm veriler kalıcı olarak silinecek</div>
                        </div>
                        <button
                            className="btn"
                            style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', background: 'var(--danger)', color: 'white' }}
                            onClick={() => setShowDeleteConfirm(true)}
                        >
                            🗑️ Sil
                        </button>
                    </div>
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
                        <h3>Hesabını silmek istediğinden emin misin?</h3>
                        <p style={{ color: 'var(--text-secondary)', margin: '1rem 0' }}>
                            Bu işlem geri alınamaz. Tüm alışkanlıkların, logların ve rozetlerin kalıcı olarak silinecek.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            <button className="btn btn-secondary" onClick={() => setShowDeleteConfirm(false)}>
                                Vazgeç
                            </button>
                            <button
                                className="btn"
                                style={{ background: 'var(--danger)', color: 'white' }}
                                onClick={handleDeleteAccount}
                            >
                                Evet, Sil
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
