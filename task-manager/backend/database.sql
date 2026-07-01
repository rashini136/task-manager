-- ============================================================
--  TASK MANAGER — MySQL Database Schema
--  Covers: Week 11 (SELECT/WHERE), Week 12 (ORDER BY/GROUP BY),
--          Week 13 (INSERT/UPDATE/DELETE), Week 14 (JOINs)
-- ============================================================

-- Create and select the database
CREATE DATABASE IF NOT EXISTS task_manager;
USE task_manager;

-- -----------------------------------------------
--  TABLE: users
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)        NOT NULL,
  email       VARCHAR(150)        NOT NULL UNIQUE,
  password    VARCHAR(255)        NOT NULL,  -- stores hashed JWT-compatible password
  created_at  TIMESTAMP           DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------
--  TABLE: categories
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id    INT AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(100) NOT NULL UNIQUE
);

-- -----------------------------------------------
--  TABLE: tasks
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS tasks (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT          NOT NULL,
  category_id  INT,
  title        VARCHAR(200) NOT NULL,
  description  TEXT,
  status       ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
  priority     ENUM('low', 'medium', 'high')               DEFAULT 'medium',
  due_date     DATE,
  created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- ============================================================
--  SEED DATA
-- ============================================================

-- Default categories
INSERT INTO categories (name) VALUES
  ('Work'),
  ('Personal'),
  ('Shopping'),
  ('Health'),
  ('Learning');

-- Demo user  (password: "password123" — hash this in production)
INSERT INTO users (name, email, password) VALUES
  ('Demo User', 'demo@taskmanager.com', 'hashedpassword_here');

-- Sample tasks for demo user (user_id = 1)
INSERT INTO tasks (user_id, category_id, title, description, status, priority, due_date) VALUES
  (1, 1, 'Set up project repo',       'Create GitHub repository and push initial code', 'completed', 'high',   '2024-01-10'),
  (1, 1, 'Build REST API',            'Create all CRUD endpoints with Express',          'in_progress','high',  '2024-01-20'),
  (1, 5, 'Study React Router',        'Watch tutorials and practise routing',             'completed', 'medium', '2024-01-15'),
  (1, 2, 'Grocery shopping',          'Buy fruits, vegetables, and milk',                'pending',   'low',    '2024-01-22'),
  (1, 4, 'Morning run',               '5km run before breakfast',                        'pending',   'medium', '2024-01-12'),
  (1, 1, 'Deploy to Render',          'Host the backend on Render',                      'pending',   'high',   '2024-01-25'),
  (1, 5, 'Learn MySQL Joins',         'Practise INNER JOIN and LEFT JOIN',               'in_progress','medium','2024-01-18'),
  (1, 2, 'Plan weekend trip',         'Research destinations and book accommodation',    'pending',   'low',    '2024-01-30');

-- ============================================================
--  USEFUL QUERIES (for reference / Week 11–14 practice)
-- ============================================================

-- Week 11: SELECT + WHERE
-- SELECT * FROM tasks WHERE status = 'pending';
-- SELECT * FROM tasks WHERE user_id = 1 AND priority = 'high';

-- Week 12: ORDER BY + GROUP BY
-- SELECT * FROM tasks ORDER BY due_date ASC;
-- SELECT status, COUNT(*) AS total FROM tasks GROUP BY status;
-- SELECT priority, COUNT(*) AS count FROM tasks GROUP BY priority ORDER BY count DESC;

-- Week 13: INSERT + UPDATE + DELETE
-- INSERT INTO tasks (user_id, title, status) VALUES (1, 'New Task', 'pending');
-- UPDATE tasks SET status = 'completed' WHERE id = 1;
-- DELETE FROM tasks WHERE id = 5;

-- Week 14: JOINs
-- INNER JOIN — tasks with their categories
-- SELECT t.title, t.status, c.name AS category
-- FROM tasks t
-- INNER JOIN categories c ON t.category_id = c.id
-- WHERE t.user_id = 1;

-- LEFT JOIN — all tasks, including those without a category
-- SELECT t.title, t.status, c.name AS category
-- FROM tasks t
-- LEFT JOIN categories c ON t.category_id = c.id;

-- JOIN across 3 tables — tasks with user and category info
-- SELECT u.name AS user, t.title, t.status, t.priority, c.name AS category
-- FROM tasks t
-- INNER JOIN users u ON t.user_id = u.id
-- LEFT JOIN categories c ON t.category_id = c.id
-- ORDER BY t.due_date ASC;
