const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Register a new member
router.post('/register', async (req, res) => {
    const { user_name, email, password } = req.body;

    if (!user_name || !email || !password) {
        return res.status(400).json({ error: 'Name, email and password are required' });
    }
    if (!EMAIL_REGEX.test(email)) {
        return res.status(400).json({ error: 'Invalid email address' });
    }
    if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            'INSERT INTO users (user_name, email, password_hash) VALUES (?, ?, ?)',
            [user_name, email, passwordHash]
        );
        res.status(201).json({ user_id: result.insertId, user_name, email, role: 'member', user_status: 'active' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'This email is already registered' });
        }
        res.status(500).json({ error: err.message });
    }
});

// Log in
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        const user = rows[0];
        const passwordOk = user && (await bcrypt.compare(password, user.password_hash));

        if (!passwordOk) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { user_id: user.user_id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            token,
            user: { user_id: user.user_id, user_name: user.user_name, email: user.email, role: user.role, user_status: user.user_status }
        })
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get the data of the logged-in user
router.get('/me', authenticate, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT user_id, user_name, email, role, user_status, user_created_at FROM users WHERE user_id = ?',
            [req.user.user_id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;