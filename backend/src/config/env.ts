import 'dotenv/config';
import crypto from 'node:crypto';

const nodeEnv = process.env.NODE_ENV ?? 'development';

function loadJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;

  if (nodeEnv === 'production') {
    throw new Error('JWT_SECRET is required in production. Set it in the .env file.');
  }

  // Development fallback: a random secret that only lives while the server runs
  console.warn('[config] JWT_SECRET is not set. Using a temporary random secret (tokens stop working after a restart).');
  return crypto.randomBytes(32).toString('hex');
}

export const env = {
  nodeEnv,
  port: Number(process.env.PORT ?? 3333),
  jwtSecret: loadJwtSecret(),
  dbPath: process.env.DB_PATH ?? 'data/expense-tracker.db',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
};
