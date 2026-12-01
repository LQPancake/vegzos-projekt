const express = require('express');
const pool = require('../db');

const router = express.Router();

// Get all books
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM books');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get one book by id
router.get('/:id', async (req, res) => {
    try{
        const [rows] = await pool.query('SELECT * FROM books WHERE book_id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Book not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create a new book
router.post('/', async (req, res) => {
    const { title, author, published_year, category, price } = req.body;
    if (!title || !author) {
        return res.status(400).json({ error: 'Title and author are required' });
    }
    try {
        const [result] = await pool.query(
            'INSERT INTO books (title, author, published_year, category, price) VALUES (?, ?, ?, ?, ?)',[title, author, published_year || null, category || null, price || 0]
        );
        res.status(201).json({ book_id: result.insertId, title, author, published_year, category, price });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update a book
router.put('/:id', async (req, res) => {
    const { title, author, published_year, category, price } = req.body;
    if (!title || !author) {
        return res.status(400).json({ error: 'Title and author are required' });
    }
    try {
        const [result] = await pool.query(
            'UPDATE books SET title = ?, author = ?, published_year = ?, category = ?, price = ? WHERE book_id = ?',[title, author, published_year || null, category || null, price || 0, req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(400).json({ error: 'Book not found' });
        }
        res.json({ book_id: Number(req.params.id), title, author, published_year, category, price });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete a book
router.delete('/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM books WHERE book_id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Book not found' });
        }
        res.json({ message: 'Book deleted' });
    } catch (err) {
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({ error: 'This book has copies and cannot be deleted' });
        }
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;