import { Router } from 'express';
import { db } from '../config/database.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();
router.use(protect);

function toApi(row) {
  if (!row) return null;
  return {
    id: row.id,
    student_id: row.student_id,
    amount: Number(row.amount),
    payment_date: row.payment_date instanceof Date
      ? row.payment_date.toISOString().slice(0, 10)
      : row.payment_date,
    created_at: row.created_at,
    student: row.student_full_name
      ? {
          id: row.student_id,
          full_name: row.student_full_name,
          class: row.student_class,
          parent_phone: row.student_parent_phone,
        }
      : undefined,
  };
}

const paymentSelect = `
  SELECT
    p.id,
    p.student_id,
    p.amount,
    p.payment_date,
    p.created_at,
    s.full_name AS student_full_name,
    s.class_name AS student_class,
    s.parent_phone AS student_parent_phone
  FROM payments p
  JOIN students s ON s.id = p.student_id
`;

router.get('/', async (req, res) => {
  try {
    const [rows] = await db().query(`${paymentSelect} ORDER BY p.payment_date DESC`);
    return res.json(rows.map(toApi));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to list payments' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { student_id, amount, payment_date } = req.body;
    if (!student_id || amount === undefined || amount === null || !payment_date) {
      return res.status(400).json({ message: 'Student, amount and payment date are required' });
    }

    const [[student]] = await db().query('SELECT id FROM students WHERE id = ?', [student_id]);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const num = Number(amount);
    if (Number.isNaN(num) || num < 0) {
      return res.status(400).json({ message: 'Amount must be a valid non-negative number' });
    }

    const [result] = await db().query(
      'INSERT INTO payments (student_id, amount, payment_date) VALUES (?, ?, ?)',
      [student_id, num, payment_date]
    );
    const [[payment]] = await db().query(`${paymentSelect} WHERE p.id = ?`, [result.insertId]);
    return res.status(201).json(toApi(payment));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to create payment' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { student_id, amount, payment_date } = req.body;
    const fields = [];
    const values = [];

    if (student_id !== undefined) {
      const [[student]] = await db().query('SELECT id FROM students WHERE id = ?', [student_id]);
      if (!student) return res.status(404).json({ message: 'Student not found' });
      fields.push('student_id = ?');
      values.push(student_id);
    }
    if (amount !== undefined) {
      const num = Number(amount);
      if (Number.isNaN(num) || num < 0) {
        return res.status(400).json({ message: 'Amount must be a valid non-negative number' });
      }
      fields.push('amount = ?');
      values.push(num);
    }
    if (payment_date !== undefined) {
      fields.push('payment_date = ?');
      values.push(payment_date);
    }

    if (fields.length) {
      values.push(req.params.id);
      await db().query(`UPDATE payments SET ${fields.join(', ')} WHERE id = ?`, values);
    }

    const [[payment]] = await db().query(`${paymentSelect} WHERE p.id = ?`, [req.params.id]);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    return res.json(toApi(payment));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to update payment' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db().query('DELETE FROM payments WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Payment not found' });
    return res.json({ message: 'Deleted', id: req.params.id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to delete' });
  }
});

export default router;
