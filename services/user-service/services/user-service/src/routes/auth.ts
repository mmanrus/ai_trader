import { Router } from 'express';
import { register, login, refresh, logout } from '../controllers/auth';
import { validation } from '../lib/validation';

const router = Router();

/**
 * Register a new user
 * POST /auth/register
 */
router.post('/register', validation.register, register);

/**
 * Login user
 * POST /auth/login
 */
router.post('/login', validation.login, login);

/**
 * Refresh access token
 * POST /auth/refresh
 */
router.post('/refresh', validation.refresh, refresh);

/**
 * Logout user
 * POST /auth/logout
 */
router.post('/logout', validation.logout, logout);

export default router;