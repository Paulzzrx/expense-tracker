import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { userRepository, UserRow } from '../repositories/user.repository';
import { categoryRepository } from '../repositories/category.repository';

const SALT_ROUNDS = 10;

// Every new user starts with a few categories so the app is usable right away
const DEFAULT_CATEGORIES = [
  { name: 'Food', color: '#f97316' },
  { name: 'Transport', color: '#3b82f6' },
  { name: 'Housing', color: '#8b5cf6' },
  { name: 'Leisure', color: '#ec4899' },
];

// Never send the password hash to the client
function toPublicUser(user: UserRow) {
  return { id: user.id, name: user.name, email: user.email };
}

function createToken(userId: number): string {
  return jwt.sign({ sub: String(userId) }, env.jwtSecret, { expiresIn: '7d' });
}

export const authService = {
  async register(name: string, email: string, password: string) {
    if (userRepository.findByEmail(email)) {
      throw new AppError(409, 'Email is already registered');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const userId = userRepository.create(name, email, passwordHash);

    for (const category of DEFAULT_CATEGORIES) {
      categoryRepository.create(userId, category.name, category.color);
    }

    const user = userRepository.findById(userId)!;
    return { token: createToken(userId), user: toPublicUser(user) };
  },

  async login(email: string, password: string) {
    const user = userRepository.findByEmail(email);

    // Same message for "unknown email" and "wrong password" so we don't leak which emails exist
    const passwordMatches = user ? await bcrypt.compare(password, user.password_hash) : false;
    if (!user || !passwordMatches) {
      throw new AppError(401, 'Invalid email or password');
    }

    return { token: createToken(user.id), user: toPublicUser(user) };
  },

  getProfile(userId: number) {
    const user = userRepository.findById(userId);
    if (!user) throw new AppError(404, 'User not found');
    return toPublicUser(user);
  },
};
