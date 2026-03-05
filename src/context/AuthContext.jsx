import { createContext, useContext, useState, useEffect } from 'react'
import { api, setToken } from '../api'

const AuthContext = createContext(null)

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) throw new Error('useAuth must be used within AuthProvider')
    return context
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    // On mount: check if we have a token and restore session
    useEffect(() => {
        const token = localStorage.getItem('habitflow_token')
        if (token) {
            api.getMe()
                .then(data => setUser(data.user))
                .catch(() => {
                    setToken(null)
                    setUser(null)
                })
                .finally(() => setLoading(false))
        } else {
            setLoading(false)
        }
    }, [])

    const register = async (userData) => {
        const data = await api.register(userData)
        setToken(data.token)
        setUser(data.user)
        return data.user
    }

    const login = async (email, password) => {
        const data = await api.login(email, password)
        setToken(data.token)
        setUser(data.user)
        return data.user
    }

    const logout = () => {
        setToken(null)
        setUser(null)
    }

    const updateProfile = async (updates) => {
        const data = await api.updateProfile(updates)
        setUser(data.user)
    }

    const deleteAccount = async () => {
        await api.deleteAccount()
        setToken(null)
        setUser(null)
    }

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontSize: '1.2rem',
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '1rem', animation: 'pulse 1.5s infinite' }}>🌊</div>
                    <div>Yükleniyor...</div>
                </div>
            </div>
        )
    }

    return (
        <AuthContext.Provider value={{ user, register, login, logout, updateProfile, deleteAccount }}>
            {children}
        </AuthContext.Provider>
    )
}
