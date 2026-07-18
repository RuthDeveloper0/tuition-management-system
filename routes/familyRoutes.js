const express = require('express');
const router = express.Router();
const db = require('../db'); // שימי לב ל-../ כי עלינו תיקייה אחת למעלה

// 1. קבלת כל המשפחות
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM families');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'שגיאה בשליפת המשפחות' });
    }
});

// 2. הוספת משפחה
router.post('/', async (req, res) => {
    const { family_name, status } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO families (family_name, status) VALUES (?, ?)',
            [family_name, status || 'active']
        );
        res.status(201).json({ id: result.insertId, family_name, status: status || 'active' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'שגיאה בשמירת המשפחה' });
    }
});

// 3. עדכון משפחה
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { family_name, status } = req.body;
    try {
        await db.query('UPDATE families SET family_name = ?, status = ? WHERE id = ?', [family_name, status, id]);
        res.json({ id, family_name, status });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'שגיאה בעדכון המשפחה' });
    }
});

// 4. מחיקת משפחה
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM families WHERE id = ?', [id]);
        res.json({ message: 'המשפחה נמחקה בהצלחה' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'שגיאה במחיקת המשפחה' });
    }
});

module.exports = router;