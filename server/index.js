import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import booksRouter from './routes/books.js';
import studentsRouter from './routes/students.js';
import borrowingsRouter from './routes/borrowings.js';
import logsRouter from './routes/logs.js';
import statsRouter from './routes/stats.js';
import db from './db/database.js';
import { seedData } from './db/seed.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));



// Request Logger Middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${req.method}] ${req.originalUrl} - ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// Auto-sync with Supabase on API read requests
app.use(async (req, res, next) => {
  if (req.path.startsWith('/api') && req.method === 'GET' && req.path !== '/api/health') {
    try {
      await db.syncFromSupabase();
    } catch (e) {
      // Non-blocking fallback
    }
  }
  next();
});

// Manual Sync endpoint
app.all('/api/sync', async (req, res) => {
  try {
    const result = await db.syncFromSupabase(true);
    res.json({
      success: true,
      message: 'Berhasil sinkronisasi langsung dengan Supabase Cloud',
      counts: {
        books: result.books.length,
        students: result.students.length,
        borrowings: result.borrowings.length,
        logs: result.logs.length
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Mount Routes
app.use('/api/books', booksRouter);
app.use('/api/students', studentsRouter);
app.use('/api/borrowings', borrowingsRouter);
app.use('/api/logs', logsRouter);
app.use('/api/stats', statsRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    message: 'Library Management System API is running smoothly'
  });
});

// Periodic overdue check (every 5 minutes)
setInterval(() => {
  db.updateOverdueStatuses();
}, 5 * 60 * 1000);

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

// Start listening
app.listen(PORT, () => {
  console.log(`
  🚀 ====================================================
     LIBRARY & STORE MANAGEMENT SYSTEM - API SERVER
  ====================================================
  📡 Server running on: http://localhost:${PORT}
  📚 Books API:        http://localhost:${PORT}/api/books
  👨‍🎓 Students API:     http://localhost:${PORT}/api/students
  🔄 Borrowings API:   http://localhost:${PORT}/api/borrowings
  📜 Logs API:         http://localhost:${PORT}/api/logs
  📊 Stats API:        http://localhost:${PORT}/api/stats
  ====================================================
  `);
});
