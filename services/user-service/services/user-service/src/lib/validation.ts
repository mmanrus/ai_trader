import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';

/**
 * Validation middleware factory
 * @param schema - Zod schema to validate against
 * @returns Express middleware function
 */
export function validate(schema: z.ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          data: null,
          error: 'Validation failed',
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }
      throw error;
    }
  };
}

/**
 * Registration input schema
 */
export const registerInputSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required')
});

/**
 * Login input schema
 */
export const loginInputSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

/**
 * Refresh token input schema
 */
export const refreshTokenInputSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required')
});

/**
 * Logout input schema
 */
export const logoutInputSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required')
});

/**
 * Update user input schema
 */
export const updateUserInputSchema = z.object({
  firstName: z.string().min(1, 'First name is required').optional(),
  lastName: z.string().min(1, 'Last name is required').optional()
});

/**
 * Switch mode input schema
 */
export const switchModeInputSchema = z.object({
  mode: z.enum(['REAL', 'DEMO'])
});

/**
 * Subscription input schema
 */
export const subscriptionInputSchema = z.object({
  tier: z.enum(['PRO', 'PREMIUM'])
});

export const validation = {
  register: validate(registerInputSchema),
  login: validate(loginInputSchema),
  refresh: validate(refreshTokenInputSchema),
  logout: validate(logoutInputSchema),
  updateUser: validate(updateUserInputSchema),
  switchMode: validate(switchModeInputSchema),
  subscription: validate(subscriptionInputSchema)
};