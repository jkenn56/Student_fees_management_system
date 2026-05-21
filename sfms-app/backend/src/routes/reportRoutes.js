import { Router } from 'express';
import { db } from '../config/database.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();
router.use(protect);

function toApi(row) {
  return {
    id: row.id,
    student_id: row.student_id,
    amount: Number(row.amount),
    payment_date: row.payment_date instanceof Date
      ? row.payment_date.toISOString().slice(0, 10)
      : row.payment_date,
    created_at: row.created_at,
    student: row.student_full_name
      ? { id: row.student_id, full_name: row.student_full_name, class: row.student_class }
      : undefined,
  };
}

router.get('/', async (req, res) => {
  try {
    const { start, end } = req.query;
    if (!start || !end) {
      return res.status(400).json({ message: 'Query params start and end (yyyy-mm-dd) are required' });
    }

    const startDate = new Date(String(start));
    const endDate = new Date(String(end));
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format; use yyyy-mm-dd' });
    }

    const [rows] = await db().query(
      `
        SELECT
          p.id,
          p.student_id,
          p.amount,
          p.payment_date,
          p.created_at,
          s.full_name AS student_full_name,
          s.class_name AS student_class
        FROM payments p
        JOIN students s ON s.id = p.student_id
        WHERE p.payment_date BETWEEN ? AND ?
        ORDER BY p.payment_date DESC
      `,
      [String(start), String(end)]
    );

    const total = rows.reduce((sum, row) => sum + Number(row.amount || 0), 0);

    return res.json({
      start: String(start),
      end: String(end),
      payments: rows.map(toApi),
      total_amount_paid: total,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to build report' });
  }
});

export default router;
