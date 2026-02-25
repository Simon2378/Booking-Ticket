const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const path = require('path');

const app = express();
const port = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public'))); // Serve front-end files

// Enable CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    } else {
        next();
    }
});

// SQLite database
const db = new sqlite3.Database(path.join(__dirname, '../busapp.db'), (err) => {
    if (err) console.error('Database error:', err);
    else console.log('Database connected!');
});

// Create users table
db.run(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL
)
`);

// Create bookings table
db.run(`
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  route TEXT NOT NULL,
  payment TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id)
)
`);

// ===== SIGNUP ROUTE =====
app.post('/api/signup', async(req, res) => {
    const { name, phone, password } = req.body;
    console.log('Signup request received:', { name, phone });

    if (!name || !phone || !password) {
        console.log('Missing fields:', { name: !!name, phone: !!phone, password: !!password });
        return res.status(400).json({ success: false, message: 'Tous les champs sont requis.' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('Password hashed for:', phone);

        const query = `INSERT INTO users (name, phone, password) VALUES (?, ?, ?)`;
        db.run(query, [name, phone, hashedPassword], function(err) {
            if (err) {
                console.error('Database error:', err);
                if (err.code === 'SQLITE_CONSTRAINT') {
                    return res.status(400).json({ success: false, message: 'Utilisateur déjà enregistré.' });
                }
                return res.status(500).json({ success: false, message: 'Erreur serveur.' });
            }

            const token = 'dummy-token-123'; // Replace with real JWT in production
            const user = { id: this.lastID, name, phone };
            console.log('User registered successfully:', user);

            res.json({ success: true, token, user });
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
});

// ===== LOGIN ROUTE =====
app.post('/api/login', async(req, res) => {
    const { phone, password } = req.body;
    console.log('Login request received for:', phone);

    if (!phone || !password) {
        console.log('Missing fields in login');
        return res.status(400).json({ success: false, message: 'Tous les champs sont requis.' });
    }

    const query = `SELECT * FROM users WHERE phone = ?`;
    db.get(query, [phone], async(err, user) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Erreur serveur.' });
        }
        if (!user) {
            console.log('User not found:', phone);
            return res.status(400).json({ success: false, message: 'Utilisateur non trouvé.' });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            console.log('Wrong password for user:', phone);
            return res.status(400).json({ success: false, message: 'Mot de passe incorrect.' });
        }

        const token = 'dummy-token-123'; // Replace with real JWT in production
        console.log('User logged in successfully:', phone);
        res.json({ success: true, token, user: { id: user.id, name: user.name, phone: user.phone } });
    });
});

// ===== BOOKING ROUTE =====
app.post('/api/book', (req, res) => {
    const { userId, route, payment } = req.body;

    if (!userId || !route || !payment) {
        return res.status(400).json({ success: false, message: 'Champs manquants pour la réservation.' });
    }

    const query = `INSERT INTO bookings (user_id, route, payment) VALUES (?, ?, ?)`;
    db.run(query, [userId, route, payment], function(err) {
        if (err) return res.status(500).json({ success: false, message: 'Erreur serveur.' });

        res.json({ success: true, bookingId: this.lastID });
    });
});

// ===== START SERVER =====
const server = app.listen(port, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log(`Accessible from: http://0.0.0.0:${port}`);
});