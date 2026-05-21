import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { env, requireMySqlConfig } from './config/env.js';
import { connectMySql } from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, app: 'SFMS' });
});

app.use('/api', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reports', reportRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

try {
  await connectMySql(requireMySqlConfig());
  console.log('MySQL connected');

  app.listen(env.port, () => {
    console.log(`Server listening on http://localhost:${env.port}`);
  });
} catch (err) {
  const target = `${env.mysql.user}@${env.mysql.host}:${env.mysql.port}/${env.mysql.database}`;
  console.error(`Could not connect to MySQL at ${target}.`);
  console.error('Start MySQL locally or update MYSQL_* settings in backend/.env.');
  if (env.nodeEnv !== 'production') {
    console.error(`Original error: ${err.message}`);
  }
  process.exit(1);
}
