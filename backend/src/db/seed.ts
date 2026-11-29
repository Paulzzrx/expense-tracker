import bcrypt from 'bcrypt';
import { getDb } from './connection';
import { userRepository } from '../repositories/user.repository';
import { categoryRepository } from '../repositories/category.repository';
import { expenseRepository } from '../repositories/expense.repository';

// DEMO ONLY: this password is public on purpose. Never reuse it for real accounts.
const DEMO_EMAIL = 'demo@example.com';
const DEMO_PASSWORD = 'demo12345';

const DEMO_CATEGORIES = [
  { name: 'Food', color: '#f97316' },
  { name: 'Transport', color: '#3b82f6' },
  { name: 'Housing', color: '#8b5cf6' },
  { name: 'Leisure', color: '#ec4899' },
  { name: 'Health', color: '#10b981' },
];

const SAMPLE_EXPENSES = [
  { category: 'Housing', description: 'Rent', min: 1200, max: 1200, day: 5 },
  { category: 'Food', description: 'Groceries', min: 250, max: 420, day: 8 },
  { category: 'Food', description: 'Restaurant', min: 40, max: 120, day: 14 },
  { category: 'Transport', description: 'Bus card', min: 90, max: 150, day: 3 },
  { category: 'Transport', description: 'Uber rides', min: 30, max: 90, day: 20 },
  { category: 'Leisure', description: 'Cinema', min: 30, max: 60, day: 17 },
  { category: 'Health', description: 'Pharmacy', min: 20, max: 80, day: 11 },
];

function randomBetween(min: number, max: number): number {
  return Math.round((min + Math.random() * (max - min)) * 100) / 100;
}

async function seed() {
  getDb();

  if (userRepository.findByEmail(DEMO_EMAIL)) {
    console.log('Demo user already exists. Nothing to do.');
    return;
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const userId = userRepository.create('Demo User', DEMO_EMAIL, passwordHash);

  const categoryIds: Record<string, number> = {};
  for (const category of DEMO_CATEGORIES) {
    categoryIds[category.name] = categoryRepository.create(userId, category.name, category.color);
  }

  // Create expenses for the last 6 months (including the current one)
  const today = new Date();
  let count = 0;
  for (let i = 5; i >= 0; i--) {
    const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const month = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;

    for (const sample of SAMPLE_EXPENSES) {
      // Skip future days in the current month
      if (i === 0 && sample.day > today.getDate()) continue;
      expenseRepository.create(userId, {
        categoryId: categoryIds[sample.category],
        amountCents: Math.round(randomBetween(sample.min, sample.max) * 100),
        description: sample.description,
        date: `${month}-${String(sample.day).padStart(2, '0')}`,
      });
      count++;
    }
  }

  console.log(`Demo user created: ${DEMO_EMAIL} / ${DEMO_PASSWORD} (${count} expenses)`);
}

seed();
