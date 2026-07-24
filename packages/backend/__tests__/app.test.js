const request = require('supertest');
const { app, db, resetTasks, fetchAllTasks } = require('../src/app');

beforeEach(() => {
  resetTasks();
});

afterAll(() => {
  if (db) {
    try {
      db.close();
    } catch (error) {
      // Ignore double-close in multi-suite runs.
    }
  }
});

const createTask = async (task = { title: 'Temp task', dueDate: '2026-08-15' }) => {
  const response = await request(app)
    .post('/api/tasks')
    .send(task)
    .set('Accept', 'application/json');

  expect(response.status).toBe(201);
  expect(response.body).toHaveProperty('id');
  return response.body;
};

describe('Task API', () => {
  describe('GET /api/tasks', () => {
    it('returns tasks sorted by due date with undated tasks last', async () => {
      const response = await request(app).get('/api/tasks');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.map((task) => task.title)).toEqual([
        'Prepare release notes',
        'Plan the sprint',
        'Review implementation',
      ]);
    });
  });

  describe('POST /api/tasks', () => {
    it('creates a new task with a due date', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ title: 'Write tests', dueDate: '2026-08-05' })
        .set('Accept', 'application/json');

      expect(response.status).toBe(201);
      expect(response.body.title).toBe('Write tests');
      expect(response.body.due_date).toBe('2026-08-05');
      expect(response.body).toHaveProperty('created_at');
      expect(response.body).toHaveProperty('updated_at');
    });

    it('returns 400 when the title is missing', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ dueDate: '2026-08-05' })
        .set('Accept', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Task title is required' });
    });

    it('returns 400 when the due date is invalid', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ title: 'Bad due date', dueDate: '08-05-2026' })
        .set('Accept', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Invalid due date' });
    });
  });

  describe('PUT /api/tasks/:id', () => {
    it('updates an existing task', async () => {
      const task = await createTask({ title: 'Original task', dueDate: '2026-08-10' });

      const response = await request(app)
        .put(`/api/tasks/${task.id}`)
        .send({ title: 'Updated task', dueDate: '2026-08-20' })
        .set('Accept', 'application/json');

      expect(response.status).toBe(200);
      expect(response.body.title).toBe('Updated task');
      expect(response.body.due_date).toBe('2026-08-20');
    });

    it('returns 404 when the task does not exist', async () => {
      const response = await request(app)
        .put('/api/tasks/999999')
        .send({ title: 'Missing task', dueDate: null })
        .set('Accept', 'application/json');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: 'Task not found' });
    });

    it('returns 404 and leaves state unchanged when the task does not exist', async () => {
      const beforeTasks = fetchAllTasks();

      const response = await request(app)
        .put('/api/tasks/999999')
        .send({ title: 'Still missing', dueDate: '2026-09-15' })
        .set('Accept', 'application/json');

      const afterTasks = fetchAllTasks();

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: 'Task not found' });
      expect(afterTasks).toEqual(beforeTasks);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('deletes an existing task', async () => {
      const task = await createTask({ title: 'Delete me', dueDate: null });

      const response = await request(app).delete(`/api/tasks/${task.id}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Task deleted successfully', id: task.id });
    });

    it('returns 400 for an invalid task id', async () => {
      const response = await request(app).delete('/api/tasks/abc');

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Valid task ID is required' });
    });
  });
});
