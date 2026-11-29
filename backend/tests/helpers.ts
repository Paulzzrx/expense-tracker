import request from 'supertest';
import { createApp } from '../src/app';

export const app = createApp();

let counter = 0;

// Creates a brand new user and returns the token
export async function registerUser(name = 'Test User') {
  counter++;
  const response = await request(app)
    .post('/api/auth/register')
    .send({ name, email: `user${counter}@test.com`, password: 'password123' });

  return { token: response.body.token as string, user: response.body.user };
}
