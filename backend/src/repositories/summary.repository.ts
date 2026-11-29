import { getDb } from '../db/connection';

export interface CategoryTotal {
  categoryId: number;
  name: string;
  color: string;
  total: number;
  count: number;
}

export interface MonthTotal {
  month: string;
  total: number;
}

export const summaryRepository = {
  // Total spent per category in one month, e.g. month = '2026-11'
  totalsByCategory(userId: number, month: string): CategoryTotal[] {
    return getDb()
      .prepare(
        `SELECT c.id AS categoryId, c.name, c.color,
                SUM(e.amount_cents) / 100.0 AS total, COUNT(*) AS count
         FROM expenses e
         JOIN categories c ON c.id = e.category_id
         WHERE e.user_id = ? AND e.date LIKE ?
         GROUP BY c.id
         ORDER BY total DESC`,
      )
      .all(userId, `${month}-%`) as unknown as CategoryTotal[];
  },

  // Total spent per month in one year. Months without expenses are not returned.
  totalsByMonth(userId: number, year: number): MonthTotal[] {
    return getDb()
      .prepare(
        `SELECT substr(date, 1, 7) AS month, SUM(amount_cents) / 100.0 AS total
         FROM expenses
         WHERE user_id = ? AND date LIKE ?
         GROUP BY month
         ORDER BY month`,
      )
      .all(userId, `${year}-%`) as unknown as MonthTotal[];
  },
};
