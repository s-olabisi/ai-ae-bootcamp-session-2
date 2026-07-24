const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const Database = require('better-sqlite3');

// Initialize express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Initialize in-memory SQLite database
const db = new Database(':memory:');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    due_date TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`);

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const initialTasks = [
  { title: 'Plan the sprint', dueDate: '2026-08-01' },
  { title: 'Review implementation', dueDate: null },
  { title: 'Prepare release notes', dueDate: '2026-07-28' },
];

const insertTaskStmt = db.prepare('INSERT INTO tasks (title, due_date) VALUES (?, ?)');

const normalizeDueDate = (dueDate) => {
  if (dueDate === undefined || dueDate === null || dueDate === '') {
    return null;
  }

  if (typeof dueDate !== 'string' || !DATE_PATTERN.test(dueDate)) {
    throw new Error('Invalid due date');
  }

  return dueDate;
};

const validateTitle = (title) => {
  if (!title || typeof title !== 'string' || title.trim() === '') {
    throw new Error('Task title is required');
  }

  return title.trim();
};

const getTasksQuery = `
  SELECT id, title, due_date, created_at, updated_at
  FROM tasks
  ORDER BY due_date IS NULL, due_date ASC, created_at DESC, id DESC
`;

const fetchAllTasks = () => db.prepare(getTasksQuery).all();

const fetchTaskById = (id) => db.prepare('SELECT id, title, due_date, created_at, updated_at FROM tasks WHERE id = ?').get(id);

const seedTasks = (tasks = initialTasks) => {
  const insertMany = db.transaction((records) => {
    records.forEach(({ title, dueDate }) => {
      insertTaskStmt.run(title, dueDate);
    });
  });

  insertMany(tasks);
};

const resetTasks = () => {
  db.prepare('DELETE FROM tasks').run();
  seedTasks();
};

resetTasks();

console.log('In-memory database initialized with sample tasks');

// Health check endpoint
app.get('/', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Backend server is running' });
});

// API Routes
app.get('/api/tasks', (req, res) => {
  try {
    const tasks = fetchAllTasks();
    res.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

app.post('/api/tasks', (req, res) => {
  try {
    const { title, dueDate } = req.body;
    const validatedTitle = validateTitle(title);
    const normalizedDueDate = normalizeDueDate(dueDate);

    const result = insertTaskStmt.run(validatedTitle, normalizedDueDate);
    const id = result.lastInsertRowid;

    const newTask = fetchTaskById(id);
    res.status(201).json(newTask);
  } catch (error) {
    if (error.message === 'Task title is required' || error.message === 'Invalid due date') {
      return res.status(400).json({ error: error.message });
    }

    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

app.put('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, dueDate } = req.body;

    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Valid task ID is required' });
    }

    const existingTask = fetchTaskById(id);
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const validatedTitle = validateTitle(title);
    const normalizedDueDate = normalizeDueDate(dueDate);

    db.prepare(
      `
        UPDATE tasks
        SET title = ?, due_date = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `
    ).run(validatedTitle, normalizedDueDate, id);

    const updatedTask = fetchTaskById(id);
    res.json(updatedTask);
  } catch (error) {
    if (error.message === 'Task title is required' || error.message === 'Invalid due date') {
      return res.status(400).json({ error: error.message });
    }

    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

app.delete('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Valid task ID is required' });
    }

    const existingTask = fetchTaskById(id);
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const deleteStmt = db.prepare('DELETE FROM tasks WHERE id = ?');
    const result = deleteStmt.run(id);

    if (result.changes > 0) {
      res.json({ message: 'Task deleted successfully', id: parseInt(id) });
    } else {
      res.status(404).json({ error: 'Task not found' });
    }
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

module.exports = {
  app,
  db,
  seedTasks,
  resetTasks,
  fetchAllTasks,
};