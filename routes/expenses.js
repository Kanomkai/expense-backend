const router = require('express').Router();
const Expense = require('../models/Expense');

// @route   POST /api/expenses
// @desc    สร้างค่าใช้จ่ายใหม่
router.post('/', async (req, res) => {
  try {
    const { description, amount, category, date } = req.body;

    const newExpense = new Expense({
      description,
      amount,
      category,
      date: date ? new Date(date) : Date.now(),
    });

    const expense = await newExpense.save();
    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/expenses
// @desc    ดึงค่าใช้จ่ายทั้งหมด (พร้อม Filter/Sort)
router.get('/', async (req, res) => {
  try {
    // รับค่า query params
    const { start_date, end_date, sort_by = 'date', order = 'desc' } = req.query;

    // สร้าง object สำหรับ query
    const query = {};
    if (start_date && end_date) {
      query.date = { $gte: new Date(start_date), $lte: new Date(end_date) };
    }

    // สร้าง object สำหรับ sort
    const sortOptions = {};
    sortOptions[sort_by] = order === 'asc' ? 1 : -1; // 1 = asc, -1 = desc

    const expenses = await Expense.find(query).sort(sortOptions);
    res.status(200).json(expenses);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// (Bonus) GET /api/expenses/summary
// @desc    ดึงข้อมูลสรุป
router.get('/summary', async (req, res) => {
    try {
      const { start_date, end_date } = req.query;

      const dateFilter = {};
      if (start_date && end_date) {
        dateFilter.date = { $gte: new Date(start_date), $lte: new Date(end_date) };
      }

      // 1. สรุปตามหมวดหมู่ (สำหรับ Pie chart)
      const summaryByCategory = await Expense.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: '$category', // จัดกลุ่มตาม category
            totalAmount: { $sum: '$amount' }
          }
        },
        { $sort: { totalAmount: -1 } }
      ]);

      // 2. ยอดรวมทั้งหมด
      const totalExpense = summaryByCategory.reduce((sum, item) => sum + item.totalAmount, 0);

      res.status(200).json({
        totalExpense,
        summaryByCategory,
      });

    } catch (err) {
      res.status(500).json({ error: 'Server error' });
    }
});


module.exports = router;