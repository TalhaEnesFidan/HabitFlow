import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { HabitProvider } from './context/HabitContext'
import { LogProvider } from './context/LogContext'
import Layout from './components/Layout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import NewHabitPage from './pages/NewHabitPage'
import StatsPage from './pages/StatsPage'
import BadgesPage from './pages/BadgesPage'
import ProfilePage from './pages/ProfilePage'

function PrivateRoute({ children }) {
    const { user } = useAuth()
    if (!user) return <Navigate to="/giris" replace />
    return children
}

function PublicRoute({ children }) {
    const { user } = useAuth()
    if (user) return <Navigate to="/dashboard" replace />
    return children
}

function AppLayout({ children }) {
    const { user, logout } = useAuth()
    return (
        <Layout user={user} onLogout={logout}>
            {children}
        </Layout>
    )
}

function AppRoutes() {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/" element={
                <PublicRoute><LandingPage /></PublicRoute>
            } />
            <Route path="/giris" element={
                <PublicRoute><LoginPage /></PublicRoute>
            } />
            <Route path="/kayit" element={
                <PublicRoute><RegisterPage /></PublicRoute>
            } />

            {/* Protected Routes */}
            <Route path="/dashboard" element={
                <PrivateRoute>
                    <AppLayout><DashboardPage /></AppLayout>
                </PrivateRoute>
            } />
            <Route path="/aliskanlik/yeni" element={
                <PrivateRoute>
                    <AppLayout><NewHabitPage /></AppLayout>
                </PrivateRoute>
            } />
            <Route path="/istatistikler" element={
                <PrivateRoute>
                    <AppLayout><StatsPage /></AppLayout>
                </PrivateRoute>
            } />
            <Route path="/rozetler" element={
                <PrivateRoute>
                    <AppLayout><BadgesPage /></AppLayout>
                </PrivateRoute>
            } />
            <Route path="/profil" element={
                <PrivateRoute>
                    <AppLayout><ProfilePage /></AppLayout>
                </PrivateRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}

export default function App() {
    return (
        <AuthProvider>
            <HabitProvider>
                <LogProvider>
                    <AppRoutes />
                </LogProvider>
            </HabitProvider>
        </AuthProvider>
    )
}
