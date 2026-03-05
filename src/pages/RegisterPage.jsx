import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/Auth.css'

export default function RegisterPage() {
    const { register } = useAuth()
    const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (!form.username || !form.email || !form.password) {
            setError('Lütfen tüm alanları doldurun!')
            return
        }

        if (form.password.length < 6) {
            setError('Şifre en az 6 karakter olmalıdır!')
            return
        }

        if (form.password !== form.confirmPassword) {
            setError('Şifreler eşleşmiyor!')
            return
        }

        setLoading(true)
        try {
            await register(form)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-header">
                    <div className="auth-logo">🌊</div>
                    <h1 className="auth-title">
                        <span>HabitFlow</span>'a Katıl
                    </h1>
                    <p className="auth-subtitle">Alışkanlıklarını oluştur ve takip etmeye başla</p>
                </div>

                <div className="auth-card">
                    {error && <div className="auth-error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Kullanıcı Adı</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="Adın"
                                value={form.username}
                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                disabled={loading}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">E-posta</label>
                            <input
                                type="email"
                                className="form-input"
                                placeholder="ornek@email.com"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                disabled={loading}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Şifre</label>
                            <input
                                type="password"
                                className="form-input"
                                placeholder="En az 6 karakter"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                disabled={loading}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Şifre Tekrar</label>
                            <input
                                type="password"
                                className="form-input"
                                placeholder="Şifreni tekrar gir"
                                value={form.confirmPassword}
                                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                                disabled={loading}
                            />
                        </div>

                        <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                            {loading ? 'Kayıt Yapılıyor...' : 'Kayıt Ol'}
                        </button>
                    </form>
                </div>

                <div className="auth-footer">
                    Zaten hesabın var mı?{' '}
                    <Link to="/giris">Giriş Yap</Link>
                </div>
            </div>
        </div>
    )
}
