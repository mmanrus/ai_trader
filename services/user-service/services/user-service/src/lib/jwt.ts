import jwt from 'jsonwebtoken';
import { User } from '@prisma/client';

const JWT_SECRET = process.env.JWT_SECRET || 'your-256-bit-secret';
const JWT_ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY || '15m';
const JWT_REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY || '7d';

/**
 * Sign an access token
 * @param user - The user object to sign
 * @returns Signed access token string
 */
export function signAccessToken(user: User): string {
  return jwt.sign(
    { userId: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_ACCESS_EXPIRY }
  );
}

/**
 * Sign a refresh token
 * @param user - The user object to sign
 * @returns Signed refresh token string
 */
export function signRefreshToken(user: User): string {
  return jwt.sign(
    { userId: user.id },
    JWT_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRY }
  );
}

/**
 * Verify an access token
 * @param token - The token to verify
 * @returns Decoded token payload or throws error
 */
export function verifyAccessToken(token: string): { userId: string; email: string } {
  return jwt.verify(token, JWT_SECRET) as { userId: string; email: string };
}

/**
 * Verify a refresh token
 * @param token - The token to verify
 * @returns Decoded token payload or throws error
 */
export function verifyRefreshToken(token: string): { userId: string } {
  return jwt.verify(token, JWT_SECRET) as { userId: string };
}