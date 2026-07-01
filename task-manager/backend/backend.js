// ============================================================
//  TASK MANAGER — ExpressJS Backend
//  Covers: Week 15 (API Testing), Week 16 (GET Routes),
//          Week 17 (JSON responses), Week 18 (DB Integration),
//          Week 19 (JWT Auth), Week 20 (Filtering & Sorting),
//          Week 21 (Nodemailer Notifications)
//
//  Install dependencies:
//    npm init -y
//    npm install express mysql2 jsonwebtoken nodemailer dotenv cors
//
//  Create a .env file with:
//    DB_HOST=localhost
//    DB_USER=root
//    DB_PASSWORD=your_password
//    DB_NAME=task_manager
//    JWT_SECRET=your_super_secret_key
//    EMAIL_USER=your_gmail@gmail.com
//    EMAIL_PASS=your_app_password
//    PORT=5000
// ============================================================

const express    = require('express');
const mysql      = require('mysql2');
const jwt        = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const cors       = require('cors');
require('dotenv').config();

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Database Connection (Week 18) ───────────────────────────
const db = mysql.createConnection({
  host:     process.env.DB_HOST,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    return;
  }
  console.log('✅ Connected to MySQL database');
});

// ── Nodemailer Transporter (Week 21) ────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ── JWT Auth Middleware (Week 19) ───────────────────────────
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token      = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token.' });
    req.user = user;
    next();
  });
}

// ============================================================
//  WEEK 16 — Simple GET route (Hello World style)
// ============================================================
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Task Manager API 🚀' });
});

// ============================================================
//  WEEK 17 — JSON responses
// ============================================================
app.get('/api/status', (req, res) => {
  res.json({
    status:  'online',
    version: '1.0.0',
    message: 'Task Manager API is running',
  });
});

// ============================================================
//  WEEK 19 — Authentication Routes
// ============================================================

// Register
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  const sql = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';
  db.query(sql, [name, email, password], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'Email already registered.' });
      }
      return res.status(500).json({ error: 'Registration failed.', details: err.message });
    }
    res.status(201).json({ message: 'User registered successfully!', userId: result.insertId });
  });
});

// Login — issues JWT
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const sql = 'SELECT * FROM users WHERE email = ? AND password = ?';
  db.query(sql, [email, password], (err, results) => {
    if (err)              return res.status(500).json({ error: 'Login failed.' });
    if (!results.length)  return res.status(401).json({ error: 'Invalid email or password.' });

    const user  = results[0];
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful!',
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  });
});

// ============================================================
//  WEEK 18 — Task CRUD with DB Integration
//  All routes below are protected by JWT (Week 19)
// ============================================================

// ── GET all tasks (with JOIN for category name) (Week 14 JOIN) ──
app.get('/api/tasks', authenticateToken, (req, res) => {
  const sql = `
    SELECT t.id, t.title, t.description, t.status, t.priority,
           t.due_date, t.created_at, t.updated_at,
           c.name AS category, c.id AS category_id
    FROM tasks t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ?
    ORDER BY t.created_at DESC
  `;
  db.query(sql, [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch tasks.', details: err.message });
    res.json(results);
  });
});

// ── GET single task ──
app.get('/api/tasks/:id', authenticateToken, (req, res) => {
  const sql = `
    SELECT t.*, c.name AS category
    FROM tasks t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.id = ? AND t.user_id = ?
  `;
  db.query(sql, [req.params.id, req.user.id], (err, results) => {
    if (err)            return res.status(500).json({ error: 'Failed to fetch task.' });
    if (!results.length) return res.status(404).json({ error: 'Task not found.' });
    res.json(results[0]);
  });
});

// ── POST create task ──
app.post('/api/tasks', authenticateToken, (req, res) => {
  const { title, description, status, priority, due_date, category_id } = req.body;

  if (!title) return res.status(400).json({ error: 'Title is required.' });

  const sql = `
    INSERT INTO tasks (user_id, category_id, title, description, status, priority, due_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  const values = [
    req.user.id,
    category_id || null,
    title,
    description || null,
    status      || 'pending',
    priority    || 'medium',
    due_date    || null,
  ];

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to create task.', details: err.message });
    res.status(201).json({ message: 'Task created!', taskId: result.insertId });
  });
});

// ── PUT update task ──
app.put('/api/tasks/:id', authenticateToken, (req, res) => {
  const { title, description, status, priority, due_date, category_id } = req.body;

  const sql = `
    UPDATE tasks
    SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, category_id = ?
    WHERE id = ? AND user_id = ?
  `;
  const values = [title, description, status, priority, due_date, category_id, req.params.id, req.user.id];

  db.query(sql, values, (err, result) => {
    if (err)                   return res.status(500).json({ error: 'Failed to update task.' });
    if (!result.affectedRows)  return res.status(404).json({ error: 'Task not found.' });
    res.json({ message: 'Task updated successfully!' });
  });
});

// ── DELETE task ──
app.delete('/api/tasks/:id', authenticateToken, (req, res) => {
  const sql = 'DELETE FROM tasks WHERE id = ? AND user_id = ?';
  db.query(sql, [req.params.id, req.user.id], (err, result) => {
    if (err)                   return res.status(500).json({ error: 'Failed to delete task.' });
    if (!result.affectedRows)  return res.status(404).json({ error: 'Task not found.' });
    res.json({ message: 'Task deleted successfully!' });
  });
});

// ============================================================
//  WEEK 20 — Sorting and Filtering Routes
// ============================================================

// Sort ascending by title
app.get('/api/tasks/sort/asc', authenticateToken, (req, res) => {
  const sql = `
    SELECT t.*, c.name AS category
    FROM tasks t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ?
    ORDER BY t.title ASC
  `;
  db.query(sql, [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch tasks.' });
    res.json(results);
  });
});

// Sort descending by title
app.get('/api/tasks/sort/desc', authenticateToken, (req, res) => {
  const sql = `
    SELECT t.*, c.name AS category
    FROM tasks t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ?
    ORDER BY t.title DESC
  `;
  db.query(sql, [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch tasks.' });
    res.json(results);
  });
});

// Filter by status
app.get('/api/tasks/filter/pending', authenticateToken, (req, res) => {
  const sql = `
    SELECT t.*, c.name AS category FROM tasks t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ? AND t.status = 'pending'
    ORDER BY t.due_date ASC
  `;
  db.query(sql, [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch tasks.' });
    res.json(results);
  });
});

app.get('/api/tasks/filter/in_progress', authenticateToken, (req, res) => {
  const sql = `
    SELECT t.*, c.name AS category FROM tasks t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ? AND t.status = 'in_progress'
    ORDER BY t.due_date ASC
  `;
  db.query(sql, [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch tasks.' });
    res.json(results);
  });
});

app.get('/api/tasks/filter/completed', authenticateToken, (req, res) => {
  const sql = `
    SELECT t.*, c.name AS category FROM tasks t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ? AND t.status = 'completed'
    ORDER BY t.updated_at DESC
  `;
  db.query(sql, [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch tasks.' });
    res.json(results);
  });
});

// ── Dashboard Stats (GROUP BY — Week 12) ──
app.get('/api/tasks/stats/summary', authenticateToken, (req, res) => {
  const sql = `
    SELECT
      status,
      COUNT(*) AS total,
      SUM(CASE WHEN priority = 'high'   THEN 1 ELSE 0 END) AS high_priority,
      SUM(CASE WHEN priority = 'medium' THEN 1 ELSE 0 END) AS medium_priority,
      SUM(CASE WHEN priority = 'low'    THEN 1 ELSE 0 END) AS low_priority
    FROM tasks
    WHERE user_id = ?
    GROUP BY status
    ORDER BY status
  `;
  db.query(sql, [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch stats.' });
    res.json(results);
  });
});

// ── Categories ──
app.get('/api/categories', authenticateToken, (req, res) => {
  db.query('SELECT * FROM categories ORDER BY name', (err, results) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch categories.' });
    res.json(results);
  });
});

// ============================================================
//  WEEK 21 — Email Notifications (Nodemailer)
// ============================================================
app.post('/api/notifications/send-summary', authenticateToken, (req, res) => {
  const { toEmail } = req.body;

  if (!toEmail) return res.status(400).json({ error: 'Recipient email is required.' });

  // Fetch user's tasks
  const sql = `
    SELECT t.title, t.status, t.priority, t.due_date, c.name AS category
    FROM tasks t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ?
    ORDER BY t.status, t.due_date ASC
  `;

  db.query(sql, [req.user.id], (err, tasks) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch tasks for email.' });

    // Build HTML email body
    const taskRows = tasks.map(t => `
      <tr style="border-bottom: 1px solid #eee;">
        <td style="padding:10px;">${t.title}</td>
        <td style="padding:10px;">${t.category || '—'}</td>
        <td style="padding:10px; text-transform: capitalize;">${t.status.replace('_', ' ')}</td>
        <td style="padding:10px; text-transform: capitalize;">${t.priority}</td>
        <td style="padding:10px;">${t.due_date ? new Date(t.due_date).toLocaleDateString() : '—'}</td>
      </tr>
    `).join('');

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 700px; margin: auto;">
        <h2 style="color: #1a1a2e;">📋 Your Task Summary</h2>
        <p>Hello <strong>${req.user.name}</strong>, here's a summary of all your current tasks:</p>
        <table style="width:100%; border-collapse: collapse; margin-top: 16px;">
          <thead style="background: #1a1a2e; color: white;">
            <tr>
              <th style="padding:10px; text-align:left;">Title</th>
              <th style="padding:10px; text-align:left;">Category</th>
              <th style="padding:10px; text-align:left;">Status</th>
              <th style="padding:10px; text-align:left;">Priority</th>
              <th style="padding:10px; text-align:left;">Due Date</th>
            </tr>
          </thead>
          <tbody>${taskRows}</tbody>
        </table>
        <p style="margin-top: 24px; color: #888;">Total tasks: ${tasks.length}</p>
        <p style="color: #888;">— Task Manager App</p>
      </div>
    `;

    const mailOptions = {
      from:    process.env.EMAIL_USER,
      to:      toEmail,
      subject: `📋 Task Summary for ${req.user.name}`,
      html:    htmlBody,
    };

    transporter.sendMail(mailOptions, (mailErr) => {
      if (mailErr) {
        return res.status(500).json({ error: 'Failed to send email.', details: mailErr.message });
      }
      res.json({ message: `Task summary sent to ${toEmail} successfully!` });
    });
  });
});

// ── 404 Handler ──
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// ── Start Server ──
app.listen(PORT, () => {
  console.log(`🚀 Task Manager API running at http://localhost:${PORT}`);
});

module.exports = app;
