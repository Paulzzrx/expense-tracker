import { Router } from 'express';
import authRoutes from './auth.routes';
import categoryRoutes from './category.routes';
import expenseRoutes from './expense.routes';
import summaryRoutes from './summary.routes';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use('/auth', authRoutes);

// Everything below requires a valid token
router.use('/categories', authMiddleware, categoryRoutes);
router.use('/expenses', authMiddleware, expenseRoutes);
router.use('/summary', authMiddleware, summaryRoutes);

export default router;
