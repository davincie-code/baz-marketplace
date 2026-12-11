/**
 * Auth Middleware
 * Provides requireAuth, optionalAuth, and requireRole middlewares
 */

import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../modules/auth/auth.service';
import { AppError } from './errorHandler';

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        phone: string;
        role: string;
        trustTier: string;
      };
    }
  }
}

// Type alias for authenticated request
export type AuthRequest = Request & { user: NonNullable<Request['user']> };

/**
 * Require authentication - throws 401 if not authenticated
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const accessToken = req.cookies?.baz_access || req.headers.authorization?.replace('Bearer ', '');
    
    if (!accessToken) {
      throw new AppError(401, 'Authentication required', 'NOT_AUTHENTICATED');
    }
    
    const payload = await verifyAccessToken(accessToken);
    
    req.user = {
      id: payload.sub as string,
      phone: payload.phone as string,
      role: payload.role as string,
      trustTier: payload.trustTier as string,
    };
    
    next();
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    next(error);
  }
}

/**
 * Optional authentication - sets req.user if token is valid, continues if not
 */
export async function optionalAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const accessToken = req.cookies?.baz_access || req.headers.authorization?.replace('Bearer ', '');
    
    if (!accessToken) {
      return next();
    }
    
    const payload = await verifyAccessToken(accessToken);
    
    req.user = {
      id: payload.sub as string,
      phone: payload.phone as string,
      role: payload.role as string,
      trustTier: payload.trustTier as string,
    };
    
    next();
  } catch {
    // Ignore invalid tokens, continue without user
    next();
  }
}

/**
 * Require specific role(s)
 */
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        code: 'NOT_AUTHENTICATED',
      });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        code: 'FORBIDDEN',
      });
    }
    
    next();
  };
}

/**
 * Require minimum trust tier
 * Order: NONE < PHONE_VERIFIED < ACTIVE_SELLER < ID_VERIFIED
 */
const TRUST_TIER_ORDER = ['NONE', 'PHONE_VERIFIED', 'ACTIVE_SELLER', 'ID_VERIFIED'];

export function requireTrustTier(minTier: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        code: 'NOT_AUTHENTICATED',
      });
    }
    
    const userTierIndex = TRUST_TIER_ORDER.indexOf(req.user.trustTier);
    const requiredTierIndex = TRUST_TIER_ORDER.indexOf(minTier);
    
    if (userTierIndex < requiredTierIndex) {
      return res.status(403).json({
        error: `Requires ${minTier} trust tier`,
        code: 'INSUFFICIENT_TRUST',
        requiredTier: minTier,
        currentTier: req.user.trustTier,
      });
    }
    
    next();
  };
}