import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../lib/jwt';
import { prisma } from '../lib/prisma';

/**
 * JWT authentication middleware
 * Extracts user ID from Bearer token and attaches to request
 */
export async function validateJWT(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        data: null,
        error: 'Authorization header is required'
      });
    }

    const token = authHeader.split(' ')[1]; // Bearer <token>

    if (!token) {
      return res.status(401).json({
        success: false,
        data: null,
        error: 'Token is required'
      });
    }

    const decoded = verifyAccessToken(token);

    // Verify user exists and is not deleted
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        data: null,
        error: 'Invalid token'
      });
    }

    // Attach user to request
    (req as any).user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        data: null,
        error: 'Invalid token'
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        data: null,
        error: 'Token has expired'
      });
    }

    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      data: null,
      error: 'Internal server error'
    });
  }
}

/**
 * Rate limiter middleware factory
 * In a real implementation, this would read limits from subscription tier
 */
export function rateLimiter() {
  // Placeholder - would integrate with express-rate-limit and subscription tiers
  return (req: Request, res: Response, next: NextFunction) => {
    next();
  };
}

/**
 * Request logger middleware
 * Logs request details with correlation ID
 */
export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const correlationId = req.headers['x-correlation-id'] ||
                       Math.random().toString(36).substr(2, 9);

  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;

    console.info({
      timestamp: new Date().toISOString(),
      correlationId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: duration,
      userId: (req as any).user?.id
    });
  });

  next();
}