const fs = require('fs')
const path = require('path')

const DATA_DIR = path.join(__dirname, 'data')
const DB_FILE = path.join(DATA_DIR, 'db.json')

const DEFAULT_DB = {
    users: [],
    habits: [],
    logs: [],
    badges: {}
}

function ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true })
    }
}

function readDB() {
    ensureDataDir()
    try {
        if (fs.existsSync(DB_FILE)) {
            const raw = fs.readFileSync(DB_FILE, 'utf-8')
            return JSON.parse(raw)
        }
    } catch (err) {
        console.error('DB okuma hatası:', err.message)
    }
    return { ...DEFAULT_DB }
}

function writeDB(data) {
    ensureDataDir()
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8')
    } catch (err) {
        console.error('DB yazma hatası:', err.message)
    }
}

// Helper: get and save with a callback
function withDB(fn) {
    const db = readDB()
    const result = fn(db)
    writeDB(db)
    return result
}

module.exports = { readDB, writeDB, withDB }
