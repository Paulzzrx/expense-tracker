import { AppError } from '../utils/AppError';
import { categoryRepository } from '../repositories/category.repository';

interface CategoryData {
  name: string;
  color: string;
}

export const categoryService = {
  list(userId: number) {
    return categoryRepository.findAllByUser(userId);
  },

  getById(userId: number, id: number) {
    const category = categoryRepository.findById(userId, id);
    if (!category) throw new AppError(404, 'Category not found');
    return category;
  },

  create(userId: number, data: CategoryData) {
    if (categoryRepository.findByName(userId, data.name)) {
      throw new AppError(409, 'You already have a category with this name');
    }
    const id = categoryRepository.create(userId, data.name, data.color);
    return this.getById(userId, id);
  },

  update(userId: number, id: number, data: CategoryData) {
    this.getById(userId, id); // throws 404 if it does not exist

    const sameName = categoryRepository.findByName(userId, data.name);
    if (sameName && sameName.id !== id) {
      throw new AppError(409, 'You already have a category with this name');
    }

    categoryRepository.update(userId, id, data.name, data.color);
    return this.getById(userId, id);
  },

  remove(userId: number, id: number) {
    const category = this.getById(userId, id);
    if (category.expenseCount > 0) {
      throw new AppError(409, 'This category has expenses. Move or delete them first.');
    }
    categoryRepository.remove(userId, id);
  },
};
