import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { validation } from '../lib/validation';
import { validateJWT } from '../middleware/auth';

/**
 * Get user profile
 * GET /users/:id
 */
export async function getUserProfile(
  req: Request,
  res: Response
): Promise<void> {
  try {
    // Auth middleware will attach user to req
    const userId = (req as any).user.id;

    // Get user profile (excluding sensitive data)
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        subscriptionTier: true,
        accountMode: true,
        balance: true,
        demoBalance: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        data: null,
        error: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user,
      error: null
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      data: null,
      error: 'Internal server error'
    });
  }
}

/**
 * Update user profile
 * PATCH /users/:id
 */
export async function updateUser(
  req: Request,
  res: Response
): Promise<void> {
  try {
    // Auth middleware will attach user to req
    const userId = (req as any).user.id;

    // Validate input
    validation.updateUser(req, res, () => {
      // If validation passes, continue with update
      const { firstName, lastName } = req.body;

      // Update user
      const user = await prisma.user.update({
        where: { id: userId },
        data: {
          firstName: firstName ?? undefined,
          lastName: lastName ?? undefined
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          subscriptionTier: true,
          accountMode: true,
          balance: true,
          demoBalance: true,
          createdAt: true
        }
      });

      res.status(200).json({
        success: true,
        data: user,
        error: null
      });
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      data: null,
      error: 'Internal server error'
    });
  }
}

/**
 * Switch account mode
 * POST /users/:id/switch-mode
 */
export async function switchMode(
  req: Request,
  res: Response
): Promise<void> {
  try {
    // Auth middleware will attach user to req
    const userId = (req as any).user.id;

    // Validate input
    validation.switchMode(req, res, () => {
      // If validation passes, continue with mode switch
      const { mode } = req.body;

      // Get current user to check KYC status
      prisma.user.findUnique({
        where: { id: userId }
      }).then(async (user) => {
        if (!user) {
          return res.status(404).json({
            success: false,
            data: null,
            error: 'User not found'
          });
        }

        // Validate: cannot switch to REAL if KYC not verified
        if (mode === 'REAL' && user.kycStatus !== 'VERIFIED') {
          return res.status(400).json({
            success: false,
            data: null,
            error: 'Cannot switch to real mode: KYC verification required'
          });
        }

        // Update account mode
        const updatedUser = await prisma.user.update({
          where: { id: userId },
          data: {
            accountMode: mode
          },
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            subscriptionTier: true,
            accountMode: true,
            balance: true,
            demoBalance: true,
            kycStatus: true,
            createdAt: true
          }
        });

        res.status(200).json({
          success: true,
          data: updatedUser,
          error: null
        });
      });
    });
  } catch (error) {
    console.error('Switch mode error:', error);
    res.status(500).json({
      success: false,
      data: null,
      error: 'Internal server error'
    });
  }
}

/**
 * Get user subscription
 * GET /users/:id/subscription
 */
export async function getSubscription(
  req: Request,
  res: Response
): Promise<void> {
  try {
    // Auth middleware will attach user to req
    const userId = (req as any).user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        subscriptionTier: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        data: null,
        error: 'User not found'
      });
    }

    // In a real implementation, we would fetch subscription details from a subscription service
    // For now, return basic tier info
    res.status(200).json({
      success: true,
      data: {
        tier: user.subscriptionTier,
        // These would come from a subscription service in a real implementation
        limits: {
          signalsPerDay: user.subscriptionTier === 'FREE' ? 5 :
                        user.subscriptionTier === 'PRO' ? 50 :
                        user.subscriptionTier === 'PREMIUM' ? Number.POSITIVE_INFINITY : 0
        },
        features: {
          signals: user.subscriptionTier !== 'FREE', // FREE gets limited signals
          allTimeframes: user.subscriptionTier !== 'FREE', // FREE gets 1h+ only
          newsSentiment: user.subscriptionTier === 'PREMIUM' // Only PREMIUM gets news sentiment
        }
      },
      error: null
    });
  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({
      success: false,
      data: null,
      error: 'Internal server error'
    });
  }
}

/**
 * Update user subscription
 * POST /users/:id/subscription
 */
export async function updateSubscription(
  req: Request,
  res: Response
): Promise<void> {
  try {
    // Auth middleware will attach user to req
    const userId = (req as any).user.id;

    // Validate input
    validation.subscription(req, res, () => {
      // If validation passes, continue with subscription update
      const { tier } = req.body;

      // Validate: user MUST be in REAL mode to upgrade (demo users get FREE features only)
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          data: null,
          error: 'User not found'
        });
      }

      if (user.accountMode === 'DEMO') {
        return res.status(400).json({
          success: false,
          data: null,
          error: 'Upgrade to real account first to access premium features'
        });
      }

      // Update user subscription tier
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          subscriptionTier: tier
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          subscriptionTier: true,
          accountMode: true,
          balance: true,
          demoBalance: true,
          createdAt: true
        }
      });

      res.status(200).json({
        success: true,
        data: updatedUser,
        error: null
      });
    });
  } catch (error) {
    console.error('Update subscription error:', error);
    res.status(500).json({
      success: false,
      data: null,
      error: 'Internal server error'
    });
  }
}