import { Router } from 'express';
import * as links from '../controllers/links.controller.js';
import { requireLogin } from '../middleware/session.js';

const router = Router();

router.post('/', requireLogin, links.create); // create (or get) my README link

export default router;
