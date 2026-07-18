const express = require('express');
const router = express.Router();
const db = require('../db');

// 1. קבלת כל התשלומים
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT payments.*, families.family_name 
            FROM payments 
            LEFT JOIN families ON payments.family_id = families.id
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'שגיאה בשליפת התשלומים' });
    }
});

// 2. הוספת תשלום
router.post('/', async (req, res) => {
    const { family_id, amount, payment_date } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO payments (family_id, amount, payment_date) VALUES (?, ?, ?)',
            [family_id, amount, payment_date]
        );
        res.status(201).json({ id: result.insertId, family_id, amount, payment_date });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'שגיאה ברישום התשלום' });
    }
});

// 3. עדכון תשלום
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { family_id, amount, payment_date } = req.body;
    try {
        await db.query(
            'UPDATE payments SET family_id = ?, amount = ?, payment_date = ? WHERE id = ?',
            [family_id, amount, payment_date, id]
        );
        res.json({ id, family_id, amount, payment_date });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'שגיאה בעדכון התשלום' });
    }
});

// 4. מחיקת תשלום
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM payments WHERE id = ?', [id]);
        res.json({ message: 'התשלום נמחק בהצלחה' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'שגיאה במחיקת התשלום' });
    }
});

module.exports = router;