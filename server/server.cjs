const express = require('express')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { v4: uuidv4 } = require('uuid')
const { readDB, writeDB } = require('./db.cjs')

const app = express()
const PORT = 3001
const JWT_SECRET = 'habitflow_secret_key_2024'

app.use(cors())
app.use(express.json())

// ─── Auth Middleware ─────────────────────────────────────
function authMiddleware(req, res, next) {
    const header = req.headers.authorization
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Yetkilendirme gerekli' })
    }
    try {
        const token = header.split(' ')[1]
        const decoded = jwt.verify(token, JWT_SECRET)
        req.userId = decoded.userId
        next()
    } catch {
        return res.status(401).json({ error: 'Geçersiz token' })
    }
}

// ─── AUTH ROUTES ─────────────────────────────────────────

// Register
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password } = req.body

        if (!username || !email || !password) {
            return res.status(400).json({ error: 'Tüm alanlar zorunludur!' })
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Şifre en az 6 karakter olmalıdır!' })
        }

        const db = readDB()

        if (db.users.find(u => u.email === email)) {
            return res.status(400).json({ error: 'Bu e-posta adresi zaten kayıtlı!' })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = {
            id: uuidv4(),
            email,
            username,
            password: hashedPassword,
            avatar: '😊',
            createdAt: new Date().toISOString(),
            streakFreezes: 2,
            notifications: true,
            emailReports: true,
        }

        db.users.push(newUser)
        writeDB(db)

        const token = jwt.sign({ userId: newUser.id }, JWT_SECRET, { expiresIn: '30d' })
        const { password: pw, ...safeUser } = newUser

        res.json({ user: safeUser, token })
    } catch (err) {
        res.status(500).json({ error: 'Sunucu hatası: ' + err.message })
    }
})

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ error: 'Tüm alanlar zorunludur!' })
        }

        const db = readDB()
        const user = db.users.find(u => u.email === email)

        if (!user) {
            return res.status(400).json({ error: 'E-posta veya şifre hatalı!' })
        }

        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(400).json({ error: 'E-posta veya şifre hatalı!' })
        }

        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' })
        const { password: pw, ...safeUser } = user

        res.json({ user: safeUser, token })
    } catch (err) {
        res.status(500).json({ error: 'Sunucu hatası: ' + err.message })
    }
})

// Get current user
app.get('/api/auth/me', authMiddleware, (req, res) => {
    const db = readDB()
    const user = db.users.find(u => u.id === req.userId)
    if (!user) {
        return res.status(404).json({ error: 'Kullanıcı bulunamadı' })
    }
    const { password, ...safeUser } = user
    res.json({ user: safeUser })
})

// Update profile
app.put('/api/auth/profile', authMiddleware, (req, res) => {
    const db = readDB()
    const idx = db.users.findIndex(u => u.id === req.userId)
    if (idx === -1) {
        return res.status(404).json({ error: 'Kullanıcı bulunamadı' })
    }

    const allowedFields = ['username', 'avatar', 'streakFreezes', 'notifications', 'emailReports']
    const updates = {}
    for (const key of allowedFields) {
        if (req.body[key] !== undefined) {
            updates[key] = req.body[key]
        }
    }

    db.users[idx] = { ...db.users[idx], ...updates }
    writeDB(db)

    const { password, ...safeUser } = db.users[idx]
    res.json({ user: safeUser })
})

// Delete account
app.delete('/api/auth/account', authMiddleware, (req, res) => {
    const db = readDB()
    db.users = db.users.filter(u => u.id !== req.userId)
    db.habits = db.habits.filter(h => h.userId !== req.userId)
    db.logs = db.logs.filter(l => l.userId !== req.userId)
    delete db.badges[req.userId]
    writeDB(db)
    res.json({ success: true })
})

// ─── HABITS ROUTES ───────────────────────────────────────

// Get user habits
app.get('/api/habits', authMiddleware, (req, res) => {
    const db = readDB()
    const habits = db.habits.filter(h => h.userId === req.userId)
    res.json({ habits })
})

// Create habit
app.post('/api/habits', authMiddleware, (req, res) => {
    const db = readDB()
    const newHabit = {
        id: uuidv4(),
        userId: req.userId,
        ...req.body,
        createdAt: new Date().toISOString(),
    }
    // Remove userId from the response but keep in db
    db.habits.push(newHabit)
    writeDB(db)

    const { userId, ...habit } = newHabit
    res.json({ habit })
})

// Update habit
app.put('/api/habits/:id', authMiddleware, (req, res) => {
    const db = readDB()
    const idx = db.habits.findIndex(h => h.id === req.params.id && h.userId === req.userId)
    if (idx === -1) {
        return res.status(404).json({ error: 'Alışkanlık bulunamadı' })
    }

    const { id, userId, createdAt, ...updates } = req.body
    db.habits[idx] = { ...db.habits[idx], ...updates }
    writeDB(db)

    const { userId: uid, ...habit } = db.habits[idx]
    res.json({ habit })
})

// Delete habit
app.delete('/api/habits/:id', authMiddleware, (req, res) => {
    const db = readDB()
    db.habits = db.habits.filter(h => !(h.id === req.params.id && h.userId === req.userId))
    // Also delete logs for this habit
    db.logs = db.logs.filter(l => !(l.habitId === req.params.id && l.userId === req.userId))
    writeDB(db)
    res.json({ success: true })
})

// ─── LOGS ROUTES ─────────────────────────────────────────

// Get user logs
app.get('/api/logs', authMiddleware, (req, res) => {
    const db = readDB()
    const logs = db.logs
        .filter(l => l.userId === req.userId)
        .map(({ userId, ...log }) => log)
    res.json({ logs })
})

// Toggle habit completion
app.post('/api/logs/toggle', authMiddleware, (req, res) => {
    const { habitId, date } = req.body
    const db = readDB()

    const existingIdx = db.logs.findIndex(
        l => l.habitId === habitId && l.date === date && l.userId === req.userId
    )

    let logs
    if (existingIdx !== -1) {
        // Remove existing log
        db.logs.splice(existingIdx, 1)
    } else {
        // Add new log
        const newLog = {
            id: uuidv4(),
            userId: req.userId,
            habitId,
            date,
            completed: true,
            progressValue: null,
            createdAt: new Date().toISOString(),
        }
        db.logs.push(newLog)
    }

    writeDB(db)

    // Return all user logs
    logs = db.logs
        .filter(l => l.userId === req.userId)
        .map(({ userId, ...log }) => log)
    res.json({ logs })
})

// Set progress value
app.post('/api/logs/progress', authMiddleware, (req, res) => {
    const { habitId, date, value } = req.body
    const db = readDB()

    const existingIdx = db.logs.findIndex(
        l => l.habitId === habitId && l.date === date && l.userId === req.userId
    )

    if (existingIdx !== -1) {
        db.logs[existingIdx].progressValue = value
        db.logs[existingIdx].completed = value > 0
    } else {
        const newLog = {
            id: uuidv4(),
            userId: req.userId,
            habitId,
            date,
            completed: value > 0,
            progressValue: value,
            createdAt: new Date().toISOString(),
        }
        db.logs.push(newLog)
    }

    writeDB(db)

    const logs = db.logs
        .filter(l => l.userId === req.userId)
        .map(({ userId, ...log }) => log)
    res.json({ logs })
})

// ─── BADGES ROUTES ───────────────────────────────────────

// Get user badges
app.get('/api/badges', authMiddleware, (req, res) => {
    const db = readDB()
    const badges = db.badges[req.userId] || {}
    res.json({ badges })
})

// Update user badges
app.put('/api/badges', authMiddleware, (req, res) => {
    const db = readDB()
    db.badges[req.userId] = req.body.badges || {}
    writeDB(db)
    res.json({ badges: db.badges[req.userId] })
})

// ─── START SERVER ────────────────────────────────────────

app.listen(PORT, () => {
    console.log(`\n🚀 HabitFlow API sunucusu çalışıyor: http://localhost:${PORT}\n`)
})
