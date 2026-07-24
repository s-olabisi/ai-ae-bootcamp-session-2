const request = require('supertest');
const { app, db, resetTasks } = require('../../src/app');

describe('Task API integration', () => {
  beforeEach(() => {
    resetTasks();
  });

  afterEach(() => {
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

  it('returns seeded tasks in stable order', async () => {
    const response = await request(app).get('/api/tasks');

    expect(response.status).toBe(200);
    expect(response.body.map((task) => task.title)).toEqual([
      'Prepare release notes',
      'Plan the sprint',
      'Review implementation',
    ]);
  });

  it('creates and reads back a task with due date', async () => {
    const createResponse = await request(app)
      .post('/api/tasks')
      .send({ title: 'Integration task', dueDate: '2026-07-27' })
      .set('Accept', 'application/json');

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.title).toBe('Integration task');
    expect(createResponse.body.due_date).toBe('2026-07-27');

    const listResponse = await request(app).get('/api/tasks');
    expect(listResponse.status).toBe(200);

    const matchingTask = listResponse.body.find((task) => task.id === createResponse.body.id);
    expect(matchingTask).toBeDefined();
    expect(matchingTask.title).toBe('Integration task');
  });

  it('updates a task title and due date', async () => {
    const createResponse = await request(app)
      .post('/api/tasks')
      .send({ title: 'Initial title', dueDate: '2026-08-20' })
      .set('Accept', 'application/json');

    const updateResponse = await request(app)
      .put(`/api/tasks/${createResponse.body.id}`)
      .send({ title: 'Updated title', dueDate: '2026-08-11' })
      .set('Accept', 'application/json');

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.title).toBe('Updated title');
    expect(updateResponse.body.due_date).toBe('2026-08-11');
  });

  it('deletes a task and verifies it is gone', async () => {
    const createResponse = await request(app)
      .post('/api/tasks')
      .send({ title: 'To be deleted', dueDate: null })
      .set('Accept', 'application/json');

    const deleteResponse = await request(app).delete(`/api/tasks/${createResponse.body.id}`);
    expect(deleteResponse.status).toBe(200);

    const listResponse = await request(app).get('/api/tasks');
    const matchingTask = listResponse.body.find((task) => task.id === createResponse.body.id);
    expect(matchingTask).toBeUndefined();
  });

  it('returns 400 for invalid due date input', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .send({ title: 'Bad due date', dueDate: '7/20/2026' })
      .set('Accept', 'application/json');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'Invalid due date' });
  });
});
