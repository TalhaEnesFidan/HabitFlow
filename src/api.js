const API_BASE = '/api'

function getToken() {
    return localStorage.getItem('habitflow_token')
}

export function setToken(token) {
    if (token) {
        localStorage.setItem('habitflow_token', token)
    } else {
        localStorage.removeItem('habitflow_token')
    }
}

async function request(endpoint, options = {}) {
    const token = getToken()
    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers,
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
    })

    const data = await res.json()

    if (!res.ok) {
        throw new Error(data.error || 'Bir hata oluştu')
    }

    return data
}

// Auth
export const api = {
    // Auth
    register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    getMe: () => request('/auth/me'),
    updateProfile: (updates) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(updates) }),
    deleteAccount: () => request('/auth/account', { method: 'DELETE' }),

    // Habits
    getHabits: () => request('/habits'),
    createHabit: (data) => request('/habits', { method: 'POST', body: JSON.stringify(data) }),
    updateHabit: (id, data) => request(`/habits/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteHabit: (id) => request(`/habits/${id}`, { method: 'DELETE' }),

    // Logs
    getLogs: () => request('/logs'),
    toggleHabit: (habitId, date) => request('/logs/toggle', { method: 'POST', body: JSON.stringify({ habitId, date }) }),
    setProgress: (habitId, date, value) => request('/logs/progress', { method: 'POST', body: JSON.stringify({ habitId, date, value }) }),

    // Badges
    getBadges: () => request('/badges'),
    updateBadges: (badges) => request('/badges', { method: 'PUT', body: JSON.stringify({ badges }) }),
}
