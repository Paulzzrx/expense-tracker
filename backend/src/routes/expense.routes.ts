import { Router } from 'express';
import * as expenseController from '../controllers/expense.controller';

const router = Router();

router.get('/', expenseController.list);
router.get('/:id', expenseController.getById);
router.post('/', expenseController.create);
router.put('/:id', expenseController.update);
router.delete('/:id', expenseController.remove);

export default router;
