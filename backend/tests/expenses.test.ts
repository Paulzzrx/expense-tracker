import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, registerUser } from './helpers';

let token: string;
let foodId: number;
let transportId: number;

// Small helper so each test reads like a sentence
const auth = () => ({ Authorization: `Bearer ${token}` });

beforeAll(async () => {
  ({ token } = await registerUser());

  // New users get default categories
  const categories = await request(app).get('/api/categories').set(auth());
  foodId = categories.body.find((c: { name: string }) => c.name === 'Food').id;
  transportId = categories.body.find((c: { name: string }) => c.name === 'Transport').id;
});

describe('Expense routes', () => {
  it('creates an expense', async () => {
    const response = await request(app)
      .post('/api/expenses')
      .set(auth())
      .send({ amount: 25.5, description: 'Lunch', date: '2026-11-10', categoryId: foodId });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ amount: 25.5, description: 'Lunch', categoryName: 'Food' });
  });

  it('rejects an invalid expense', async () => {
    const response = await request(app)
      .post('/api/expenses')
      .set(auth())
      .send({ amount: -5, description: '', date: '10/11/2026', categoryId: foodId });

    expect(response.status).toBe(400);
    expect(response.body.error.details.length).toBeGreaterThanOrEqual(3);
  });

  it('filters by month and category and paginates', async () => {
    await request(app).post('/api/expenses').set(auth())
      .send({ amount: 10, description: 'Bus', date: '2026-11-11', categoryId: transportId });
    await request(app).post('/api/expenses').set(auth())
      .send({ amount: 12, description: 'Metro', date: '2026-11-12', categoryId: transportId });
    await request(app).post('/api/expenses').set(auth())
      .send({ amount: 99, description: 'Old taxi', date: '2026-10-01', categoryId: transportId });

    const response = await request(app)
      .get(`/api/expenses?month=2026-11&categoryId=${transportId}&page=1&limit=1`)
      .set(auth());

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].description).toBe('Metro'); // newest first
    expect(response.body.pagination).toEqual({ page: 1, limit: 1, total: 2, totalPages: 2 });
  });

  it('updates and deletes an expense', async () => {
    const created = await request(app).post('/api/expenses').set(auth())
      .send({ amount: 40, description: 'Pizza', date: '2026-11-15', categoryId: foodId });
    const id = created.body.id;

    const updated = await request(app).put(`/api/expenses/${id}`).set(auth())
      .send({ amount: 45, description: 'Pizza night', date: '2026-11-15', categoryId: foodId });
    expect(updated.status).toBe(200);
    expect(updated.body.amount).toBe(45);

    const deleted = await request(app).delete(`/api/expenses/${id}`).set(auth());
    expect(deleted.status).toBe(204);

    const afterDelete = await request(app).get(`/api/expenses/${id}`).set(auth());
    expect(afterDelete.status).toBe(404);
  });

  it("does not let a user see another user's expense", async () => {
    const created = await request(app).post('/api/expenses').set(auth())
      .send({ amount: 5, description: 'Coffee', date: '2026-11-16', categoryId: foodId });

    const otherUser = await registerUser('Other');
    const response = await request(app)
      .get(`/api/expenses/${created.body.id}`)
      .set('Authorization', `Bearer ${otherUser.token}`);

    expect(response.status).toBe(404);
  });

  it('returns the monthly summary grouped by category', async () => {
    const response = await request(app).get('/api/summary/month?month=2026-11').set(auth());

    expect(response.status).toBe(200);
    // Food: 25.5 + 5 = 30.5 | Transport: 10 + 12 = 22
    expect(response.body.total).toBe(52.5);
    const food = response.body.byCategory.find((c: { name: string }) => c.name === 'Food');
    expect(food.total).toBe(30.5);
  });

  it('returns 12 months in the yearly summary', async () => {
    const response = await request(app).get('/api/summary/year?year=2026').set(auth());

    expect(response.status).toBe(200);
    expect(response.body.byMonth).toHaveLength(12);
    expect(response.body.byMonth[9]).toEqual({ month: '2026-10', total: 99 });
  });

  it('blocks deleting a category that still has expenses', async () => {
    const response = await request(app).delete(`/api/categories/${foodId}`).set(auth());
    expect(response.status).toBe(409);
  });
});
