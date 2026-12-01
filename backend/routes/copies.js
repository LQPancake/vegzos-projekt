const express = require('express');
const pool = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// Every endpoint in this file is for librarians and admins only
router.use(authenticate, requireRole('librarian', 'admin'));

const CONDITIONS = ['new', 'good', 'worn', 'damaged'];
const TYPES = ['lendable', 'for_sale'];

// list copies, optional filter: GET /copies?book_id=3
router.get('/', async (req, res) => {
    try {
        let sql = `SELECT c.*, b.title, b.author 
        FROM copies c 
        JOIN books b ON b.book_id = c.book_id`;
    const params = [];
    if(req.query.book_id) {
        sql += ' WHERE c.book_id = ?';
        params.push(req.query.book_id);
    }
    sql +=  ' ORDER BY c.copy_id';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get one copy
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT c.*, b.title, b.author
            FROM copies c
            JOIN books b ON b.book_id = c.book_id
            WHERE c.copy_id = ?`,
            [req.params.id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Copy not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create a copy
router.post('/', async (req, res) => {
  const {
    book_id,
    inventory_number,
    copy_condition = 'good',
    copy_type = 'lendable',
    compensation_value = null
  } = req.body;

  if (!book_id || !inventory_number) {
    return res.status(400).json({ error: 'book_id and inventory_number are required' });
  }
  if (!CONDITIONS.includes(copy_condition)) {
    return res.status(400).json({ error: `copy_condition must be one of: ${CONDITIONS.join(', ')}` });
  }
  if (!TYPES.includes(copy_type)) {
    return res.status(400).json({ error: `copy_type must be one of: ${TYPES.join(', ')}` });
  }

  try {
    // Check that the book exists before inserting the copy
    const [books] = await pool.query('SELECT book_id FROM books WHERE book_id = ?', [book_id]);
    if (books.length === 0) {
      return res.status(400).json({ error: 'Book not found' });
    }

    const [result] = await pool.query(
      `INSERT INTO copies (book_id, inventory_number, copy_condition, copy_type, compensation_value)
       VALUES (?, ?, ?, ?, ?)`,
      [book_id, inventory_number, copy_condition, copy_type, compensation_value]
    );
    res.status(201).json({
      copy_id: result.insertId,
      book_id,
      inventory_number,
      copy_condition,
      copy_type,
      copy_status: 'available',
      compensation_value
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'This inventory number already exists' });
    }
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ error: 'Book not found' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Update the details of a copy (the status is changed by the loan logic, not here)
router.put('/:id', async (req, res) => {
  const { inventory_number, copy_condition, copy_type, compensation_value = null } = req.body;

  if (!inventory_number || !CONDITIONS.includes(copy_condition) || !TYPES.includes(copy_type)) {
    return res.status(400).json({
      error: 'inventory_number, a valid copy_condition and a valid copy_type are required'
    });
  }

  try {
    const [result] = await pool.query(
      `UPDATE copies
       SET inventory_number = ?, copy_condition = ?, copy_type = ?, compensation_value = ?
       WHERE copy_id = ?`,
      [inventory_number, copy_condition, copy_type, compensation_value, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Copy not found' });
    }
    res.json({
      copy_id: Number(req.params.id),
      inventory_number,
      copy_condition,
      copy_type,
      compensation_value
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'This inventory number already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Withdraw a copy (lost, discarded). Only an available copy can be withdrawn.
router.patch('/:id/withdraw', async (req, res) => {
  try {
    const [result] = await pool.query(
      "UPDATE copies SET copy_status = 'withdrawn' WHERE copy_id = ? AND copy_status = 'available'",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      const [rows] = await pool.query('SELECT copy_id FROM copies WHERE copy_id = ?', [req.params.id]);
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Copy not found' });
      }
      return res.status(409).json({ error: 'Only an available copy can be withdrawn' });
    }
    res.json({ message: 'Copy withdrawn' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a copy (only possible if it has no loan history)
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM copies WHERE copy_id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Copy not found' });
    }
    res.json({ message: 'Copy deleted' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ error: 'This copy has loan history, withdraw it instead' });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;