import { getDb } from '../db/connection';

export interface Expense {
  id: number;
  amount: number;
  description: string;
  date: string;
  categoryId: number;
  categoryName: string;
  categoryColor: string;
}

export interface ExpenseInput {
  categoryId: number;
  amountCents: number;
  description: string;
  date: string;
}

export interface ExpenseFilters {
  month?: string;
  categoryId?: number;
  page: number;
  limit: number;
}

// amount_cents is converted back to a decimal number here, in SQL
const SELECT_EXPENSE = `
  SELECT e.id, e.amount_cents / 100.0 AS amount, e.description, e.date,
         e.category_id AS categoryId, c.name AS categoryName, c.color AS categoryColor
  FROM expenses e
  JOIN categories c ON c.id = e.category_id
`;

// Builds the WHERE part of the query from the optional filters
function buildWhere(userId: number, filters: ExpenseFilters) {
  const conditions = ['e.user_id = ?'];
  const params: (string | number)[] = [userId];

  if (filters.month) {
    conditions.push('e.date LIKE ?');
    params.push(`${filters.month}-%`);
  }
  if (filters.categoryId) {
    conditions.push('e.category_id = ?');
    params.push(filters.categoryId);
  }

  return { where: conditions.join(' AND '), params };
}

export const expenseRepository = {
  findMany(userId: number, filters: ExpenseFilters): { items: Expense[]; total: number } {
    const db = getDb();
    const { where, params } = buildWhere(userId, filters);
    const offset = (filters.page - 1) * filters.limit;

    const items = db
      .prepare(`${SELECT_EXPENSE} WHERE ${where} ORDER BY e.date DESC, e.id DESC LIMIT ? OFFSET ?`)
      .all(...params, filters.limit, offset) as unknown as Expense[];

    const row = db.prepare(`SELECT COUNT(*) AS total FROM expenses e WHERE ${where}`).get(...params) as {
      total: number;
    };

    return { items, total: row.total };
  },

  findById(userId: number, id: number): Expense | undefined {
    return getDb()
      .prepare(`${SELECT_EXPENSE} WHERE e.user_id = ? AND e.id = ?`)
      .get(userId, id) as Expense | undefined;
  },

  create(userId: number, data: ExpenseInput): number {
    const result = getDb()
      .prepare('INSERT INTO expenses (user_id, category_id, amount_cents, description, date) VALUES (?, ?, ?, ?, ?)')
      .run(userId, data.categoryId, data.amountCents, data.description, data.date);
    return Number(result.lastInsertRowid);
  },

  update(userId: number, id: number, data: ExpenseInput): void {
    getDb()
      .prepare(
        'UPDATE expenses SET category_id = ?, amount_cents = ?, description = ?, date = ? WHERE id = ? AND user_id = ?',
      )
      .run(data.categoryId, data.amountCents, data.description, data.date, id, userId);
  },

  remove(userId: number, id: number): void {
    getDb().prepare('DELETE FROM expenses WHERE id = ? AND user_id = ?').run(id, userId);
  },
};
