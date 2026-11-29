import { getDb } from '../db/connection';

export interface Category {
  id: number;
  name: string;
  color: string;
  expenseCount: number;
}

const SELECT_CATEGORY = `
  SELECT c.id, c.name, c.color,
         (SELECT COUNT(*) FROM expenses e WHERE e.category_id = c.id) AS expenseCount
  FROM categories c
`;

export const categoryRepository = {
  findAllByUser(userId: number): Category[] {
    return getDb()
      .prepare(`${SELECT_CATEGORY} WHERE c.user_id = ? ORDER BY c.name`)
      .all(userId) as unknown as Category[];
  },

  findById(userId: number, id: number): Category | undefined {
    return getDb()
      .prepare(`${SELECT_CATEGORY} WHERE c.user_id = ? AND c.id = ?`)
      .get(userId, id) as Category | undefined;
  },

  findByName(userId: number, name: string): Category | undefined {
    return getDb()
      .prepare(`${SELECT_CATEGORY} WHERE c.user_id = ? AND lower(c.name) = lower(?)`)
      .get(userId, name) as Category | undefined;
  },

  create(userId: number, name: string, color: string): number {
    const result = getDb()
      .prepare('INSERT INTO categories (user_id, name, color) VALUES (?, ?, ?)')
      .run(userId, name, color);
    return Number(result.lastInsertRowid);
  },

  update(userId: number, id: number, name: string, color: string): void {
    getDb()
      .prepare('UPDATE categories SET name = ?, color = ? WHERE id = ? AND user_id = ?')
      .run(name, color, id, userId);
  },

  remove(userId: number, id: number): void {
    getDb().prepare('DELETE FROM categories WHERE id = ? AND user_id = ?').run(id, userId);
  },
};
