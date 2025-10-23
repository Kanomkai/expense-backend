const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// --- 1. Initialize App ---
const app = express();
const PORT = process.env.PORT || 5001;

// --- 2. Middlewares ---
app.use(cors()); // อนุญาตให้ FE เรียกหาได้
app.use(express.json()); // ให้ server อ่าน JSON ที่ส่งมาได้

// --- 3. Connect to Database ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected successfully!'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// --- 4. API Routes ---
app.get('/', (req, res) => {
  res.send('Expense Tracker API is running!');
});

// ใช้ไฟล์ routes/expenses.js สำหรับทุก path ที่ขึ้นต้นด้วย /api/expenses
app.use('/api/expenses', require('./routes/expenses'));

// --- 5. Start Server ---
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});