const express = require('express');
const app = express();
const PORT = 8000;

app.use(express.json());

// קוד בדיקה: מדפיס לטרמינל כל בקשה שמגיעה לשרת
app.use((req, res, next) => {
    console.log(`[בקשה נכנסת] סוג: ${req.method} | כתובת: ${req.url}`);
    next();
});

// נתוני בדיקה זמניים (הוספנו לכל משפחה מערך של children)
let families = [
    { id: 1, familyName: 'ישראלי', phone: '050-1234567', yearlyCharge: 12000, children: ['משה', 'חיים'] },
    { id: 2, familyName: 'לוי', phone: '052-7654321', yearlyCharge: 15000, children: ['אברהם'] },
    { id: 3, familyName: 'כהן', phone: '054-9988776', yearlyCharge: 10000, children: ['יצחק', 'יעקב'] }
];

let payments = [
    { id: 1, familyId: 1, amount: 4000, method: 'מזומן' },
    { id: 2, familyId: 1, amount: 3000, method: 'צ\'ק' },
    { id: 3, familyId: 2, amount: 15000, method: 'העברה בנקאית' }
];

// 1. קבלת כל המשפחות (GET)
app.get('/api/families', (req, res) => {
    const calculatedFamilies = families.map(family => {
        const totalPaid = payments
            .filter(p => p.familyId === family.id)
            .reduce((sum, p) => sum + p.amount, 0);
            
        const balance = family.yearlyCharge - totalPaid;

        return {
            ...family,
            totalPaid: totalPaid,
            balance: balance
        };
    });
    res.json(calculatedFamilies);
});

// 2. הוספת משפחה (POST)
app.post('/api/families', (req, res) => {
    const { familyName, phone, yearlyCharge, children } = req.body;
    const newFamily = {
        id: families.length + 1,
        familyName,
        phone,
        yearlyCharge: Number(yearlyCharge),
        children: children || []
    };
    families.push(newFamily);
    res.status(201).json({ message: 'המשפחה נוספה בהצלחה!', family: newFamily });
});

// 3. מחיקת משפחה שלמה (DELETE)
app.delete('/api/families/:id', (req, res) => {
    const familyId = Number(req.params.id);

    // בדיקה האם המשפחה קיימת
    const familyExists = families.some(f => f.id === familyId);
    if (!familyExists) {
        return res.status(404).json({ message: 'משפחה לא נמצאה' });
    }

    // סינון המשפחה החוצה מהמערך
    families = families.filter(f => f.id !== familyId);
    
    // מחיקת כל התשלומים ששייכים למשפחה הזו (Cascading Delete)
    payments = payments.filter(p => p.familyId !== familyId);

    res.json({ message: `משפחה עם מזהה ${familyId} והתשלומים שלה נמחקו בהצלחה` });
});

// 4. מחיקת ילד מסוים מתוך משפחה (DELETE)
app.delete('/api/families/:familyId/children/:childName', (req, res) => {
    const familyId = Number(req.params.familyId);
    const childName = req.params.childName;

    // מציאת המשפחה המתאימה
    const family = families.find(f => f.id === familyId);
    
    if (!family) {
        return res.status(404).json({ message: 'משפחה לא נמצאה' });
    }

    // בדיקה האם הילד קיים במערך של המשפחה
    if (!family.children.includes(childName)) {
        return res.status(404).json({ message: 'הילד לא נמצא במשפחה זו' });
    }

    // סינון הילד החוצה ממערך הילדים של אותה משפחה
    family.children = family.children.filter(child => child !== childName);

    res.json({ message: `הילד ${childName} הוסר בהצלחה ממשפחת ${family.familyName}`, family });
});

// 5. נתיב לעדכון/עריכת פרטי משפחה קיימת (PUT)
app.put('/api/families/:id', (req, res) => {
    const familyId = Number(req.params.id);
    const { familyName, phone, yearlyCharge } = req.body;

    // מציאת המשפחה שרוצים לעדכן
    const family = families.find(f => f.id === familyId);

    if (!family) {
        return res.status(404).json({ message: 'משפחה לא נמצאה' });
    }

    // עדכון השדות רק אם הם נשלחו בבקשה (שמירה על הקיים אם לא נשלח)
    if (familyName !== undefined) family.familyName = familyName;
    if (phone !== undefined) family.phone = phone;
    if (yearlyCharge !== undefined) family.yearlyCharge = Number(yearlyCharge);

    res.json({ message: 'פרטי המשפחה עודכנו בהצלחה!', family });
});

app.listen(PORT, () => {
    console.log(`השרת מעודכן ורץ בכתובת: http://localhost:${PORT}`);
});