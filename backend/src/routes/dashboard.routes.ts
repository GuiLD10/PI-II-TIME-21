import { Router } from 'express';
import { obterDashboard } from '../controllers/dashboard.controller';

const router = Router();

router.get('/', obterDashboard);

export default router;
