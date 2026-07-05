import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { listChats, createChat, getMessages, getUsers } from './controllers.js';

const router = Router();

// Mounted at '/'. Live messages/presence/new-chat events arrive over the WS.
router.get('/chats', requireAuth, listChats);
router.post('/chats', requireAuth, createChat);
router.get('/messages', requireAuth, getMessages); // ?chatId=
router.get('/users', requireAuth, getUsers);

export default router;
