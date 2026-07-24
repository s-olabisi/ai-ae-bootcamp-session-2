const request = require('supertest');
const { app, db } = require('../../src/app');

afterAll(() => {
  if (db) {
    db.close();
  }
});

describe('Integration: Items API', () => {
  describe('Full CRUD workflow', () => {
    it('should create, retrieve, and delete an item', async () => {
      // Create an item
      const createResponse = await request(app)
        .post('/api/items')
        .send({ name: 'Integration Test Item' })
        .set('Accept', 'application/json');

      expect(createResponse.status).toBe(201);
      expect(createResponse.body).toHaveProperty('id');
      expect(createResponse.body.name).toBe('Integration Test Item');

      const itemId = createResponse.body.id;

      // Retrieve all items and confirm the new item is present
      const listResponse = await request(app).get('/api/items');
      expect(listResponse.status).toBe(200);
      expect(Array.isArray(listResponse.body)).toBe(true);
      const found = listResponse.body.find((item) => item.id === itemId);
      expect(found).toBeDefined();
      expect(found.name).toBe('Integration Test Item');

      // Delete the item
      const deleteResponse = await request(app).delete(`/api/items/${itemId}`);
      expect(deleteResponse.status).toBe(200);
      expect(deleteResponse.body).toEqual({ message: 'Item deleted successfully', id: itemId });

      // Confirm the item is no longer retrievable
      const afterDeleteResponse = await request(app).get('/api/items');
      expect(afterDeleteResponse.status).toBe(200);
      const notFound = afterDeleteResponse.body.find((item) => item.id === itemId);
      expect(notFound).toBeUndefined();
    });

    it('should return 400 when creating an item without a name', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({})
        .set('Accept', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'Item name is required');
    });

    it('should return 404 when deleting a non-existent item', async () => {
      const response = await request(app).delete('/api/items/999999');
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Item not found');
    });
  });

  describe('GET /api/items', () => {
    it('should return items with the expected structure', async () => {
      const response = await request(app).get('/api/items');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);

      if (response.body.length > 0) {
        const item = response.body[0];
        expect(item).toHaveProperty('id');
        expect(item).toHaveProperty('name');
        expect(item).toHaveProperty('created_at');
      }
    });
  });
});
