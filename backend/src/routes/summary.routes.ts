import { Router } from 'express';
import * as summaryController from '../controllers/summary.controller';

const router = Router();

router.get('/month', summaryController.monthly);
router.get('/year', summaryController.yearly);

export default router;
