import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from './helpers';

const newUser = { name: 'Ana', email: 'ana@test.com', password: 'password123' };

describe('Auth routes', () => {
  it('GET /health returns ok', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('registers a new user and returns a token (without the password)', async () => {
    const response = await request(app).post('/api/auth/register').send(newUser);

    expect(response.status).toBe(201);
    expect(response.body.token).toBeTypeOf('string');
    expect(response.body.user).toEqual({ id: expect.any(Number), name: 'Ana', email: 'ana@test.com' });
    expect(JSON.stringify(response.body)).not.toContain('password');
  });

  it('does not allow the same email twice', async () => {
    const response = await request(app).post('/api/auth/register').send(newUser);
    expect(response.status).toBe(409);
    expect(response.body.error.message).toBe('Email is already registered');
  });

  it('returns validation details for invalid data', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: '123' });

    expect(response.status).toBe(400);
    const fields = response.body.error.details.map((detail: { field: string }) => detail.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  it('logs in with the right password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: newUser.email, password: newUser.password });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeTypeOf('string');
  });

  it('rejects a wrong password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: newUser.email, password: 'wrong-password' });

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe('Invalid email or password');
  });

  it('protects /me: 401 without token, 200 with token', async () => {
    const withoutToken = await request(app).get('/api/auth/me');
    expect(withoutToken.status).toBe(401);

    const login = await request(app).post('/api/auth/login').send(newUser);
    const withToken = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.token}`);
    expect(withToken.status).toBe(200);
    expect(withToken.body.user.email).toBe(newUser.email);
  });
});
