import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { signAccessToken, signRefreshToken } from '../lib/jwt';
import { validation } from '../lib/validation';

/**
 * Register a new user
 * POST /auth/register
 */
export async function register(
  req: Request,
  res: Response
): Promise<void> {
  try {
    // Validate input
    validation.register(req, res, () => {
      // If validation passes, continue with registration
      const { email, password, firstName, lastName } = req.body;

      // Check if user already exists
      prisma.user.findUnique({
        where: { email }
      }).then(async (existingUser) => {
        if (existingUser) {
          return res.status(400).json({
            success: false,
            data: null,
            error: 'User with this email already exists'
          });
        }

        // Hash password
        const bcrypt = await import('bcrypt');
        const saltRounds = 12;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Create new user (starts in DEMO mode with $100,000 demo balance)
        const user = await prisma.user.create({
          data: {
            email,
            passwordHash,
            firstName,
            lastName,
            accountMode: 'DEMO',
            demoBalance: 100000
          }
        });

        // Generate tokens
        const accessToken = signAccessToken(user);
        const refreshToken = signRefreshToken(user);

        // Return success response
        res.status(201).json({
          success: true,
          data: {
            accessToken,
            refreshToken,
            user: {
              id: user.id,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              subscriptionTier: user.subscriptionTier,
              accountMode: user.accountMode,
              balance: user.balance,
              demoBalance: user.demoBalance,
              createdAt: user.createdAt
            }
          },
          error: null
        });
      });
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      data: null,
      error: 'Internal server error'
    });
  }
}

/**
 * Login user
 * POST /auth/login
 */
export async function login(
  req: Request,
  res: Response
): Promise<void> {
  try {
    // Validate input
    validation.login(req, res, () => {
      // If validation passes, continue with login
      const { email, password } = req.body;

      // Find user by email
      prisma.user.findUnique({
        where: { email }
      }).then(async (user) => {
        if (!user) {
          return res.status(401).json({
            success: false,
            data: null,
            error: 'Invalid email or password'
          });
        }

        // Verify password
        const bcrypt = await import('bcrypt');
        const isValidPassword = await bcrypt.compare(password, user.passwordHash);

        if (!isValidPassword) {
          return res.status(401).json({
            success: false,
            data: null,
            error: 'Invalid email or password'
          });
        }

        // Generate tokens
        const accessToken = signAccessToken(user);
        const refreshToken = signRefreshToken(user);

        // Return success response
        res.status(200).json({
          success: true,
          data: {
            accessToken,
            refreshToken,
            user: {
              id: user.id,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              subscriptionTier: user.subscriptionTier,
              accountMode: user.accountMode,
              balance: user.balance,
              demoBalance: user.demoBalance,
              createdAt: user.createdAt
            }
          },
          error: null
        });
      });
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      data: null,
      error: 'Internal server error'
    });
  }
}

/**
 * Refresh access token
 * POST /auth/refresh
 */
export async function refresh(
  req: Request,
  res: Response
): Promise<void> {
  try {
    // Validate input
    validation.refresh(req, res, () => {
      // If validation passes, continue with token refresh
      const { refreshToken } = req.body;

      try {
        // Verify refresh token
        const { userId } = jwt.verify(refreshToken, process.env.JWT_SECRET || 'your-256-bit-secret') as { userId: string };

        // Find user
        prisma.user.findUnique({
          where: { id: userId }
        }).then(async (user) => {
          if (!user) {
            return res.status(401).json({
              success: false,
              data: null,
              error: 'Invalid refresh token'
            });
          }

          // Generate new access token
          const accessToken = signAccessToken(user);

          // Return success response
          res.status(200).json({
            success: true,
            data: {
              accessToken
            },
            error: null
          });
        });
      } catch (tokenError) {
        if (tokenError.name === 'JsonWebTokenError' || tokenError.name === 'TokenExpiredError') {
          return res.status(401).json({
            success: false,
            data: null,
            error: 'Invalid refresh token'
          });
        }
        throw tokenError;
      }
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({
      success: false,
      data: null,
      error: 'Internal server error'
    });
  }
}

/**
 * Logout user
 * POST /auth/logout
 */
export async function logout(
  req: Request,
  res: Response
): Promise<void> {
  try {
    // Validate input
    validation.logout(req, res, () => {
      // If validation passes, continue with logout
      const { refreshToken } = req.body;

      // In a real implementation, we would blacklist the refresh token in Redis
      // For now, we'll just acknowledge the logout request
      res.status(200).json({
        success: true,
        data: null,
        error: null
      });
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      data: null,
      error: 'Internal server error'
    });
  }
}

// Import jwt here to avoid circular dependency issues
import jwt from 'jsonwebtoken';