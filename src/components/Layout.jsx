import { NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import '../styles/Layout.css'

const navItems = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/aliskanlik/yeni', icon: '➕', label: 'Yeni Alışkanlık' },
    { path: '/istatistikler', icon: '📈', label: 'İstatistikler' },
    { path: '/rozetler', icon: '🏆', label: 'Rozetler' },
    { path: '/profil', icon: '👤', label: 'Profil' },
]

const pageTitles = {
    '/dashboard': 'Dashboard',
    '/aliskanlik/yeni': 'Yeni Alışkanlık',
    '/istatistikler': 'İstatistikler',
    '/rozetler': 'Rozetler',
    '/profil': 'Profil & Ayarlar',
}

export default function Layout({ children, user, onLogout }) {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const location = useLocation()

    const currentDate = new Date().toLocaleDateString('tr-TR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    })

    const pageTitle = pageTitles[location.pathname] || 'HabitFlow'

    return (
        <div className="app-layout">
            {/* Sidebar Overlay (Mobile) */}
            <div
                className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
                onClick={() => setSidebarOpen(false)}
            />

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        🌊 <span>HabitFlow</span>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? 'active' : ''}`
                            }
                            onClick={() => setSidebarOpen(false)}
                        >
                            <span className="link-icon">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="sidebar-user-avatar">
                            {user?.avatar || '😊'}
                        </div>
                        <div className="sidebar-user-info">
                            <div className="sidebar-user-name">{user?.username || 'Kullanıcı'}</div>
                            <div className="sidebar-user-email">{user?.email || ''}</div>
                        </div>
                        <button className="logout-btn" onClick={onLogout} title="Çıkış Yap">
                            🚪
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                <header className="top-navbar">
                    <div className="navbar-left">
                        <button
                            className="menu-toggle"
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                        >
                            ☰
                        </button>
                        <h1 className="navbar-title">{pageTitle}</h1>
                    </div>
                    <div className="navbar-right">
                        <span className="navbar-date">{currentDate}</span>
                    </div>
                </header>

                <div className="page-content page-enter">
                    {children}
                </div>
            </main>
        </div>
    )
}
