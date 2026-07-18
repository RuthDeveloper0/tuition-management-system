const mysql = require('mysql2');

// יצירת מאגר חיבורים (Connection Pool) לשיפור הביצועים
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'abcdee:1234567890', // הקלידי כאן את הסיסמה המדויקת שקבעת בהתקנה
    database: 'tuition_management',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// ייצוא גרסת הפרומיסים (Promises) כדי שנוכל להשתמש ב-async/await
module.exports = pool.promise();