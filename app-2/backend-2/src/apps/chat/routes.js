import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { getMessages, postMessage } from './controllers.js';

const router = Router();

// Mounted at /messages in server.js. Auth runs before each controller.
router.get('/', requireAuth, getMessages);
router.post('/', requireAuth, postMessage);

export default router;
