const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

// 1. เปิดประตูให้หน้าบ้าน (Angular) เข้ามาคุยได้
app.use(cors());
app.use(express.json()); // อนุญาตให้รับ-ส่งข้อมูลเป็นรูปแบบ JSON

// 2. กุญแจเชื่อมต่อฐานข้อมูล
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '1234',
    database: 'inventory_db'
});

db.connect((err) => {
    if (err) {
        console.error('❌ เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล:', err);
        return;
    }
    console.log('✅ เชื่อมต่อฐานข้อมูล inventory_db สำเร็จแล้ว! 🎉');
});

// ==========================================
// 3. ศูนย์บัญชาการ API 4 เส้นทาง (CRUD)
// ==========================================

// 📦 เส้นทางที่ 1 (GET): ส่งข้อมูลสินค้าทั้งหมดไปให้หน้าเว็บ
app.get('/products', (req, res) => {
    const sql = 'SELECT * FROM products';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ➕ เส้นทางที่ 2 (POST): รับข้อมูลสินค้าใหม่จากหน้าเว็บมาบันทึกลงฐานข้อมูล
app.post('/products', (req, res) => {
    const { ProductName, Category, Price, StockQuantity } = req.body;
    const sql = 'INSERT INTO products (ProductName, Category, Price, StockQuantity) VALUES (?, ?, ?, ?)';
    db.query(sql, [ProductName, Category, Price, StockQuantity], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'เพิ่มสินค้าสำเร็จ!', insertId: result.insertId });
    });
});

// ✏️ เส้นทางที่ 3 (PUT): รับข้อมูลที่แก้ไขจากหน้าเว็บ มาอัปเดตลงฐานข้อมูล
app.put('/products/:id', (req, res) => {
    const productId = req.params.id;
    const { ProductName, Category, Price, StockQuantity } = req.body;
    const sql = 'UPDATE products SET ProductName=?, Category=?, Price=?, StockQuantity=? WHERE ProductID=?';
    db.query(sql, [ProductName, Category, Price, StockQuantity, productId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'อัปเดตข้อมูลสินค้าสำเร็จ!' });
    });
});

// 🗑️ เส้นทางที่ 4 (DELETE): รับคำสั่งลบจากหน้าเว็บ แล้วลบออกจากฐานข้อมูล
app.delete('/products/:id', (req, res) => {
    const productId = req.params.id;
    const sql = 'DELETE FROM products WHERE ProductID=?';
    db.query(sql, [productId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'ลบสินค้าสำเร็จ!' });
    });
});

// ==========================================
// 4. เปิดสวิตช์เซิร์ฟเวอร์
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 เซิร์ฟเวอร์เริ่มทำงานแล้วที่ http://localhost:${PORT}`);
});