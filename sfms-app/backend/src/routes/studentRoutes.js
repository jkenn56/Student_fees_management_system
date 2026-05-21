import { Router } from 'express';
import { db } from '../config/database.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();
router.use(protect);

function toApi(row) {
  if (!row) return null;
  return {
    id: row.id,
    full_name: row.full_name,
    class: row.class_name,
    parent_phone: row.parent_phone,
    created_at: row.created_at,
  };
}

router.get('/', async (req, res) => {
  try {
    const [rows] = await db().query('SELECT * FROM students ORDER BY created_at DESC');
    return res.json(rows.map(toApi));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to list students' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { full_name, class: className, parent_phone } = req.body;
    if (!full_name || !className || !parent_phone) {
      return res.status(400).json({ message: 'Full name, class and parent phone are required' });
    }

    const [result] = await db().query(
      'INSERT INTO students (full_name, class_name, parent_phone) VALUES (?, ?, ?)',
      [String(full_name).trim(), String(className).trim(), String(parent_phone).trim()]
    );
    const [[student]] = await db().query('SELECT * FROM students WHERE id = ?', [result.insertId]);
    return res.status(201).json(toApi(student));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to create student' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { full_name, class: className, parent_phone } = req.body;
    const fields = [];
    const values = [];

    if (full_name !== undefined) {
      fields.push('full_name = ?');
      values.push(String(full_name).trim());
    }
    if (className !== undefined) {
      fields.push('class_name = ?');
      values.push(String(className).trim());
    }
    if (parent_phone !== undefined) {
      fields.push('parent_phone = ?');
      values.push(String(parent_phone).trim());
    }

    if (fields.length) {
      values.push(req.params.id);
      await db().query(`UPDATE students SET ${fields.join(', ')} WHERE id = ?`, values);
    }

    const [[student]] = await db().query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    return res.json(toApi(student));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to update student' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db().query('DELETE FROM students WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Student not found' });
    return res.json({ message: 'Deleted', id: req.params.id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to delete' });
  }
});

export default router;
