import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';

const router = Router();

router.get('/github', auth.login);             // start login
router.get('/github/callback', auth.callback); // GitHub returns here
router.get('/me', auth.me);                    // who am I?
router.post('/logout', auth.logout);

export default router;
