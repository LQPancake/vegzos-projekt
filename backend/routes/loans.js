const express = require('express');
const pool = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// Every loan endpoint needs a logged-in user
router.use(authenticate);

const ACTIVE_STATUSES = "('reserved', 'on_loan')";

const librarianOnly = requireRole('librarian');

const LOAN_STATUSES = ['reserved', 'on_loan', 'returned', 'reservation_expired', 'cancelled'];
const CONDITIONS = ['new', 'good', 'worn', 'damaged'];

// An error that carries the HTTP status code it should be answered with
class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

function handleError(err, res) {
    if (err instanceof HttpError) {
        return res.status(err.status).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
}

// Reads the settings table into an object: { loan_days: 30, ... }
async function getSettings(conn) {
    const [rows] = await conn.query('SELECT setting_key, setting_value FROM settings');
    const settings = {};
    for (const row of rows) {
        settings[row.setting_key] = row.setting_value;
    }
    return settings;
}

function setting(settings, key) {
  const value = settings[key];
  if (value === undefined) {
    throw new Error(`Missing setting: ${key}`);
  }
  return value;
}

// Reserve a book: POST /loans { "book_id": 1 }
router.post('/', async (req, res) => {
    const { book_id } = req.body;
    const userId = req.user.user_id;

    if (!book_id) {
        return res.status(400).json({ error: 'book_id is required' });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        // Lock the user's row: the requests of the same user run one after another
        const [users] = await conn.query(
            'SELECT user_status FROM users WHERE user_id = ? FOR UPDATE',
            [userId]
        );
        if (users.length === 0) {
            throw new HttpError(401, 'User not found');
        }
        if (users[0].user_status !== 'active') {
            throw new HttpError(403, 'Your account is restricted');
        }

        const settings = await getSettings(conn);

        // Loan limit
        const [[counter]] = await conn.query(
            `SELECT COUNT(*) AS active_loans FROM loans WHERE user_id = ? AND loan_status IN ${ACTIVE_STATUSES}`,
            [userId]
        );
        /* console.log('LIMIT CHECK', counter, settings); // <-- Debugging line */
        if (counter.active_loans >= setting(settings, 'max_active_loans')) {
            throw new HttpError(409, 'Loan limit reached');
        }

        // The user must not hold another copy of the same book
        const [duplicates] = await conn.query(
            `SELECT l.loan_id
            FROM loans l
            JOIN copies c ON c.copy_id = l.copy_id
            WHERE l.user_id = ? AND c.book_id = ? AND l.loan_status IN ${ACTIVE_STATUSES}`,
            [userId, book_id]
        );
        if (duplicates.length > 0) {
            throw new HttpError(409, 'You already have a copy of this book');
        }

        // Does the book exist at all?
        const [books] = await conn.query('SELECT book_id FROM books WHERE book_id = ?', [book_id]);
        if (books.length === 0) {
            throw new HttpError(404, 'Book not found');
        }

        // Pick an available copy and lock it until the end of the transaction
        const [copies] = await conn.query(
            `SELECT copy_id FROM copies
            WHERE book_id = ? AND copy_type = 'lendable' AND copy_status = 'available'
            LIMIT 1 FOR UPDATE`,
            [book_id]
        );
        if (copies.length === 0) {
            throw new HttpError(409, 'No available copy of this book');
        }
        const copyId = copies[0].copy_id;

        // Create the reservation and mark the copy as reserved
        const [result] = await conn.query(
            `INSERT INTO loans (user_id, copy_id, loan_status, reservation_expires_at) VALUES (?, ?, 'reserved', DATE_ADD(NOW(), INTERVAL ? DAY))`,
            [userId, copyId, settings.reservation_days]
        );
        await conn.query("UPDATE copies SET copy_status = 'reserved' WHERE copy_id = ?", [copyId]);

        /* throw new Error('Test error'); // This line is for testing the rollback functionality. Remove it in production.*/
        await conn.commit();
        res.status(201).json({
            loan_id: result.insertId,
            copy_id: copyId,
            loan_status: 'reserved',
            reservation_days: settings.reservation_days
        });
    } catch (err) {
        await conn.rollback();
        handleError(err, res);
    } finally {
        conn.release();
    }
});

// The logged-in user's own loans and reservations
router.get('/my', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT l.loan_id, l.loan_status, l.reserved_at, l.reservation_expires_at, l.issued_at, l.due_date, l.returned_at, l.extensions_count,
            b.book_id, b.title, b.author,
            COALESCE(c.compensation_value, b.price) AS compensation_value
            FROM loans l
            JOIN copies c ON c.copy_id = l.copy_id
            JOIN books b ON b.book_id = c.book_id
            WHERE l.user_id = ?
            ORDER BY l.reserved_at DESC`,
            [req.user.user_id]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Cancel one's own reservation
router.post('/:id/cancel', async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [loans] = await conn.query(
            'SELECT copy_id, loan_status FROM loans WHERE loan_id = ? AND user_id = ? FOR UPDATE',
            [req.params.id, req.user.user_id]
        );
        if (loans.length === 0) {
            throw new HttpError(404, 'Loan not found');
        }
        if (loans[0].loan_status !== 'reserved') {
            throw new HttpError(409, 'Only reservations can be cancelled');
        }

        await conn.query("UPDATE loans SET loan_status = 'cancelled' WHERE loan_id = ?", [req.params.id]);
        await conn.query("UPDATE copies SET copy_status = 'available' WHERE copy_id = ?", [loans[0].copy_id]);

        await conn.commit();
        res.json({ message: 'Reservation cancelled' });
    } catch (err) {
        await conn.rollback();
        handleError(err, res);
    } finally {
        conn.release();
    }
});

// List loans (librarian only). Filters: ?status=on_loan    ?overdue=true    ?user_id=1
router.get('/', librarianOnly, async (req, res) => {
    const { status, overdue, user_id } = req.query;
    const conditions = [];
    const params = [];

    if (status) {
        if (!LOAN_STATUSES.includes(status)) {
            return res.status(400).json({ error: `status must be one of: ${LOAN_STATUSES.join(', ')}` });
        }
        conditions.push('l.loan_status = ?');
        params.push(status);
    }
    if (overdue === 'true') {
        conditions.push("l.loan_status = 'on_loan' AND l.due_date < CURDATE()");
    }
    if (user_id) {
        conditions.push('l.user_id = ?');
        params.push(user_id);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    try {
        const [rows] = await pool.query(
            `SELECT l.loan_id, l.loan_status, l.reserved_at, l.reservation_expires_at, l.issued_at, l.due_date, l.returned_at, l.extensions_count,
            u.user_id, u.user_name, U.email,
            b.book_id, b.title,
            c.copy_id, c.inventory_number,
            CASE WHEN l.loan_status = 'on_loan' AND l.due_date < CURDATE()
            THEN DATEDIFF(CURDATE(), l.due_date) ELSE 0 END AS days_overdue
            FROM loans l
            JOIN users u ON u.user_id = l.user_id
            JOIN copies c ON c.copy_id = l.copy_id
            JOIN books b ON b.book_id = c.book_id
            ${where}
            ORDER BY l.loan_id DESC`,
            params
        );
        res.json(rows.map((row) => ({ ...row, is_overdue: row.days_overdue > 0 })));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Issue a reserved book to the member (librarian only):
router.post('/:id/issue', librarianOnly, async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [loans] = await conn.query(
            `SELECT user_id, copy_id, loan_status, reservation_expires_at < NOW() AS expired
            FROM loans WHERE loan_id = ? FOR UPDATE`,
            [req.params.id]
        );
        if (loans.length === 0) {
            throw new HttpError(404, 'Loan not found');
        }
        const loan = loans[0];
        if (loan.loan_status !== 'reserved') {
            throw new HttpError(409, 'Only reservations can be issued');
        }
        if (loan.expired) {
            throw new HttpError(409, 'The reservation has expired');
        }

        const [users] = await conn.query('SELECT user_status FROM users WHERE user_id = ?', [loan.user_id]);
        if (users[0].user_status !== 'active') {
            throw new HttpError(409, 'The member is restricted');
        }

        const settings = await getSettings(conn);
        await conn.query(
            `UPDATE loans
            SET loan_status = 'on_loan', issued_at = NOW(), issued_by = ?,
            due_date = DATE_ADD(CURDATE(), INTERVAL ? DAY)
            WHERE loan_id = ?`,
            [req.user.user_id, settings.loan_days, req.params.id]
        );
        await conn.query("UPDATE copies SET copy_status = 'on_loan' WHERE copy_id = ?", [loan.copy_id]);

        const [[issued]] = await conn.query('SELECT due_date FROM loans WHERE loan_id = ?', [req.params.id]);

        await conn.commit();
        res.json({ loan_id: Number(req.params.id), loan_status: 'on_loan', due_date: issued.due_date });
    } catch (err) {
        await conn.rollback();
        handleError(err, res);
    } finally {
        conn.release();
    }
});

// Take a book back (librarian only). Optional body: { "copy_condition": "worn" }
router.post('/:id/return', librarianOnly, async (req, res) => {
    const { copy_condition } = req.body;
    if (copy_condition !== undefined && !CONDITIONS.includes(copy_condition)) {
        return res.status(400).json({ error: `copy_condition must be one of: ${CONDITIONS.join(', ')}` });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [loans] = await conn.query(
            `SELECT copy_id, loan_status
            CASE WHEN due_date < CURDATE() THEN DATEDIFF(CURDATE(), due_date) ELSE 0 AND AS days_late
            FROM loans WHERE loan_id = ? FOR UPDATE`,
            [req.params.id]
        );
        if (loans.length === 0) {
            throw new HttpError(404, 'Loan not found');
        }
        const loan = loans[0];
        if (loan.loan_status !== 'on_loan') {
            throw new HttpError(409, 'Only a book on loan can be returned');
        }

        await conn.query(
            "UPDATE loans SET loan_status = 'returned', reurned_at = NOW(), recieved_by = ? WHERE loan_id = ?",
            [req.user.user_id, req.params.id]
        );
        await conn.query(
            `UPDATE copies
            SET copy_status = 'available', copy_condition = COALESCE(?, copy_condition)
            WHERE copy_id = ?`,
            [copy_condition ?? null, loan.copy_id]
        );

        await conn.commit();
        res.json({
            loan_id: Number(req.params.id),
            loan_status: 'returned',
            days_late: loan.days_late
        });
    } catch (err) {
        await conn.rollback();
        handleError(err, res);
    } finally {
        conn.release();
    }
});

module.exports = router;