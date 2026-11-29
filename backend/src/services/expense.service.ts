import { AppError } from '../utils/AppError';
import { categoryRepository } from '../repositories/category.repository';
import { expenseRepository, ExpenseFilters, ExpenseInput } from '../repositories/expense.repository';

interface ExpenseData {
  amount: number;
  description: string;
  date: string;
  categoryId: number;
}

// The API works with decimals (12.5), the database stores cents (1250)
function toInput(data: ExpenseData): ExpenseInput {
  return {
    categoryId: data.categoryId,
    amountCents: Math.round(data.amount * 100),
    description: data.description,
    date: data.date,
  };
}

function ensureCategoryBelongsToUser(userId: number, categoryId: number) {
  if (!categoryRepository.findById(userId, categoryId)) {
    throw new AppError(400, 'Category does not exist');
  }
}

export const expenseService = {
  list(userId: number, filters: ExpenseFilters) {
    const { items, total } = expenseRepository.findMany(userId, filters);
    return {
      data: items,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / filters.limit)),
      },
    };
  },

  getById(userId: number, id: number) {
    const expense = expenseRepository.findById(userId, id);
    if (!expense) throw new AppError(404, 'Expense not found');
    return expense;
  },

  create(userId: number, data: ExpenseData) {
    ensureCategoryBelongsToUser(userId, data.categoryId);
    const id = expenseRepository.create(userId, toInput(data));
    return this.getById(userId, id);
  },

  update(userId: number, id: number, data: ExpenseData) {
    this.getById(userId, id);
    ensureCategoryBelongsToUser(userId, data.categoryId);
    expenseRepository.update(userId, id, toInput(data));
    return this.getById(userId, id);
  },

  remove(userId: number, id: number) {
    this.getById(userId, id);
    expenseRepository.remove(userId, id);
  },
};
