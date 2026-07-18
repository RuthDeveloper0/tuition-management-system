const express = require('express');
const cors = require('cors');

// ייבוא הראוטרים החדשים
const familyRoutes = require('./routes/familyRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// חיבור נתיבי הראוטר לאפליקציה עם תחילית (Prefix) מתאימה
app.use('/families', familyRoutes);
app.use('/payments', paymentRoutes);

// הפעלת השרת
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});