/**
 * Auth Router - OTP and Session Endpoints
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import {
  requestOtp,
  verifyOtp,
  rotateRefreshToken,
  revokeSession,
  verifyAccessToken,
  getUserById,
} from './auth.service';
import { AppError } from '../../middleware/errorHandler';

const router: Router = Router();

// Validation schemas
const requestOtpSchema = z.object({
  phone: z.string().min(1, 'Phone number is required'),
  deviceId: z.string().optional(),
});

const verifyOtpSchema = z.object({
  phone: z.string().min(1, 'Phone number is required'),
  code: z.string().length(6, 'Code must be 6 digits').regex(/^\d{6}$/, 'Code must be 6 digits'),
  name: z.string().min(1).max(50).optional(),
  resumeAction: z.enum(['POST_AD', 'CONTACT_SELLER', 'SAVE_LISTING', 'REPORT']).optional(),
  resumeData: z.record(z.unknown()).optional(),
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

/**
 * POST /v1/auth/otp/request
 * Request OTP code for phone number
 * Rate limited: 3 sends/15min per phone, 10/hr per IP
 */
router.post('/otp/request', async (req: Request, res: Response) => {
  try {
    const { phone, deviceId } = requestOtpSchema.parse(req.body);
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    
    const result = await requestOtp(phone, ip, deviceId);
    
    res.json({
      success: true,
      otpId: result.otpId,
      message: 'OTP sent successfully',
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
        details: error.details,
      });
    }
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('OTP request error:', error);
    res.status(500).json({ error: 'Failed to send OTP', code: 'OTP_REQUEST_FAILED' });
  }
});

/**
 * POST /v1/auth/otp/verify
 * Verify OTP code and create session
 * Returns access + refresh tokens, sets httpOnly cookie
 */
router.post('/otp/verify', async (req: Request, res: Response) => {
  try {
    const { phone, code, name, resumeAction, resumeData } = verifyOtpSchema.parse(req.body);
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    
    const result = await verifyOtp(phone, code, ip, name, resumeAction, resumeData);
    
    // Set httpOnly cookies
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      path: '/',
    };
    
    res.cookie('baz_access', result.accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000, // 15 minutes for access token
    });
    
    res.cookie('baz_refresh', result.refreshToken, cookieOptions);
    
    res.json({
      success: true,
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      resumeAction: result.resumeAction,
      resumeData: result.resumeData,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
        details: error.details,
      });
    }
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('OTP verify error:', error);
    res.status(500).json({ error: 'Failed to verify OTP', code: 'OTP_VERIFY_FAILED' });
  }
});

/**
 * POST /v1/auth/refresh
 * Rotate refresh token and get new access token
 */
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = refreshTokenSchema.parse(req.body);
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    
    const result = await rotateRefreshToken(refreshToken, ip);
    
    // Set new httpOnly cookies
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    };
    
    res.cookie('baz_access', result.accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    });
    
    res.cookie('baz_refresh', result.refreshToken, cookieOptions);
    
    res.json({
      success: true,
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
        details: error.details,
      });
    }
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Token refresh error:', error);
    res.status(500).json({ error: 'Failed to refresh token', code: 'TOKEN_REFRESH_FAILED' });
  }
});

/**
 * POST /v1/auth/logout
 * Revoke session and clear cookies
 */
router.post('/logout', async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies?.baz_refresh || req.body?.refreshToken;
    
    if (refreshToken) {
      await revokeSession(refreshToken);
    }
    
    // Clear cookies
    res.clearCookie('baz_access', { path: '/' });
    res.clearCookie('baz_refresh', { path: '/' });
    
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Failed to logout', code: 'LOGOUT_FAILED' });
  }
});

/**
 * GET /v1/auth/me
 * Get current user from access token
 */
router.get('/me', async (req: Request, res: Response) => {
  try {
    const accessToken = req.cookies?.baz_access || req.headers.authorization?.replace('Bearer ', '');
    
    if (!accessToken) {
      return res.status(401).json({ error: 'Not authenticated', code: 'NOT_AUTHENTICATED' });
    }
    
    const payload = await verifyAccessToken(accessToken);
    const user = await getUserById(payload.sub as string);
    
    if (!user) {
      return res.status(401).json({ error: 'User not found', code: 'USER_NOT_FOUND' });
    }
    
    res.json({ user });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user', code: 'GET_USER_FAILED' });
  }
});

export default router;