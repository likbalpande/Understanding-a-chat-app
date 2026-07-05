import { Router } from 'express';
import { getIn, me } from './controllers.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';

const router = Router();

router.post('/get-in', getIn);
router.get('/me', requireAuth, me);

export default router;
