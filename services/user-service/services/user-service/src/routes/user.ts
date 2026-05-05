import { Router } from 'express';
import { getUserProfile, updateUser, switchMode, getSubscription, updateSubscription } from '../controllers/user';
import { validateJWT } from '../middleware/auth';
import { validation } from '../lib/validation';

const router = Router();

/**
 * Get user profile
 * GET /users/:id
 */
router.get('/:id', validateJWT, getUserProfile);

/**
 * Update user profile
 * PATCH /users/:id
 */
router.patch('/:id', validateJWT, validation.updateUser, updateUser);

/**
 * Switch account mode
 * POST /users/:id/switch-mode
 */
router.post('/:id/switch-mode', validateJWT, validation.switchMode, switchMode);

/**
 * Get user subscription
 * GET /users/:id/subscription
 */
router.get('/:id/subscription', validateJWT, getSubscription);

/**
 * Update user subscription
 * POST /users/:id/subscription
 */
router.post('/:id/subscription', validateJWT, validation.subscription, updateSubscription);

export default router;