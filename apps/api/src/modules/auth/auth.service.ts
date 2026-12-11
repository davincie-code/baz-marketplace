/**
 * Auth Service - OTP and Session Management
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { getSmsProvider } from '../../lib/sms';
import { AppError } from '../../middleware/errorHandler';
import { normalizePhone } from '@baz/shared';

const prisma = new PrismaClient();

// Configuration from env
const OTP_EXPIRY_MINUTES = parseInt(process.env.OTP_EXPIRY_MINUTES || '5', 10);
const OTP_MAX_ATTEMPTS = parseInt(process.env.OTP_MAX_ATTEMPTS || '5', 10);
const OTP_MAX_SENDS_PER_PHONE_15MIN = parseInt(process.env.OTP_MAX_SENDS_PER_PHONE_15MIN || '3', 10);
const OTP_MAX_SENDS_PER_IP_HOUR = parseInt(process.env.OTP_MAX_SENDS_PER_IP_HOUR || '10', 10);
const SESSION_MAX_AGE = parseInt(process.env.SESSION_MAX_AGE || '2592000', 10); // 30 days
const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 30; // 30 days in seconds

// JWT secrets
const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'dev-secret-change-in-production-min-32-chars');
const REFRESH_SECRET = new TextEncoder().encode(process.env.REFRESH_SECRET || 'dev-refresh-secret-change-in-production-min-32-chars');

/**
 * Generate a 6-digit OTP code
 */
export function generateOtpCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Hash a code using bcrypt
 */
async function hashCode(code: string): Promise<string> {
  return bcrypt.hash(code, 10);
}

/**
 * Verify a code against its hash
 */
async function verifyCode(code: string, hash: string): Promise<boolean> {
  return bcrypt.compare(code, hash);
}

/**
 * Rate limiting for OTP requests
 */
async function checkRateLimits(phone: string, ip: string): Promise<void> {
  const now = new Date();
  const fifteenMinAgo = new Date(now.getTime() - 15 * 60 * 1000);
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  
  // Check phone-based limit (last 15 minutes)
  const phoneSends = await prisma.otpCode.count({
    where: {
      phone: phone.toLowerCase(),
      createdAt: { gte: fifteenMinAgo },
    },
  });
  
  if (phoneSends >= OTP_MAX_SENDS_PER_PHONE_15MIN) {
    throw new AppError(429, 'Too many OTP requests for this phone. Try again in 15 minutes.', 'OTP_RATE_LIMIT_PHONE');
  }
  
  // Check IP-based limit (last hour)
  const ipSends = await prisma.otpCode.count({
    where: {
      ip,
      createdAt: { gte: oneHourAgo },
    },
  });
  
  if (ipSends >= OTP_MAX_SENDS_PER_IP_HOUR) {
    throw new AppError(429, 'Too many OTP requests from this IP. Try again in an hour.', 'OTP_RATE_LIMIT_IP');
  }
}

/**
 * Request OTP for a phone number
 */
export async function requestOtp(phone: string, ip: string, deviceId?: string): Promise<{ otpId: string }> {
  const result = normalizePhone(phone);
  
  if (!result.valid) {
    throw new AppError(400, result.error || 'Invalid phone number', 'INVALID_PHONE');
  }
  
  const e164Phone = result.e164!;
  
  // Check rate limits
  await checkRateLimits(e164Phone, ip);
  
  // Generate OTP
  const code = generateOtpCode();
  const codeHash = await hashCode(code);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  
  // Store OTP
  const otpRecord = await prisma.otpCode.create({
    data: {
      phone: e164Phone,
      codeHash,
      expiresAt,
      ip,
    },
  });
  
  // Send SMS
  const smsProvider = getSmsProvider();
  const message = `Your BAZ verification code is: ${code}. Valid for ${OTP_EXPIRY_MINUTES} minutes. Do not share this code.`;
  
  const smsResult = await smsProvider.send(e164Phone, message);
  
  if (!smsResult.success) {
    // Delete the OTP record if SMS failed
    await prisma.otpCode.delete({ where: { id: otpRecord.id } });
    throw new AppError(500, 'Failed to send OTP. Please try again.', 'SMS_SEND_FAILED');
  }
  
  console.log(`📱 OTP sent to ${e164Phone} via ${smsProvider.name} (ID: ${otpRecord.id})`);
  
  return { otpId: otpRecord.id };
}

/**
 * Verify OTP and create/get user session
 */
export async function verifyOtp(
  phone: string, 
  code: string, 
  ip: string,
  name?: string,
  resumeAction?: string,
  resumeData?: Record<string, unknown>
): Promise<{
  user: any;
  accessToken: string;
  refreshToken: string;
  resumeAction?: string;
  resumeData?: Record<string, unknown>;
}> {
  const result = normalizePhone(phone);
  
  if (!result.valid) {
    throw new AppError(400, result.error || 'Invalid phone number', 'INVALID_PHONE');
  }
  
  const e164Phone = result.e164!;
  
  // Find valid OTP record
  const otpRecord = await prisma.otpCode.findFirst({
    where: {
      phone: e164Phone,
      consumedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });
  
  if (!otpRecord) {
    throw new AppError(400, 'Invalid or expired code. Please request a new one.', 'OTP_INVALID_OR_EXPIRED');
  }
  
  // Check attempts
  if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
    throw new AppError(400, 'Too many attempts. Please request a new code.', 'OTP_MAX_ATTEMPTS');
  }
  
  // Verify code
  const isValid = await verifyCode(code, otpRecord.codeHash);
  
  // Increment attempts
  await prisma.otpCode.update({
    where: { id: otpRecord.id },
    data: { attempts: { increment: 1 } },
  });
  
  if (!isValid) {
    throw new AppError(400, 'Invalid code. Please try again.', 'OTP_INVALID');
  }
  
  // Mark OTP as consumed
  await prisma.otpCode.update({
    where: { id: otpRecord.id },
    data: { consumedAt: new Date() },
  });
  
  // Get or create user
  let user = await prisma.user.findUnique({ where: { phone: e164Phone } });
  
  if (!user) {
    user = await prisma.user.create({
      data: {
        phone: e164Phone,
        name: name || 'User',
        trustTier: 'PHONE_VERIFIED',
      },
    });
    console.log(`✅ New user created: ${user.id} (${e164Phone})`);
  } else if (user.trustTier === 'NONE') {
    // Upgrade trust tier on first verification
    await prisma.user.update({
      where: { id: user.id },
      data: { trustTier: 'PHONE_VERIFIED' },
    });
    user.trustTier = 'PHONE_VERIFIED';
  }
  
  // Generate tokens
  const accessToken = await generateAccessToken(user);
  const refreshToken = await generateRefreshToken(user);
  
  // Store refresh token hash
  const refreshHash = await hashCode(refreshToken);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE * 1000);
  
  await prisma.session.create({
    data: {
      userId: user.id,
      refreshHash,
      ip,
      expiresAt,
    },
  });
  
  // Log audit
  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: 'LOGIN',
      entity: 'User',
      entityId: user.id,
      meta: { ip, resumeAction },
    },
  });
  
  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
    resumeAction,
    resumeData,
  };
}

/**
 * Generate access token (short-lived)
 */
async function generateAccessToken(user: any): Promise<string> {
  return new SignJWT({
    sub: user.id,
    phone: user.phone,
    role: user.role,
    trustTier: user.trustTier,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(JWT_SECRET);
}

/**
 * Generate refresh token (long-lived)
 */
async function generateRefreshToken(user: any): Promise<string> {
  return new SignJWT({
    sub: user.id,
    type: 'refresh',
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${REFRESH_TOKEN_MAX_AGE}s`)
    .sign(REFRESH_SECRET);
}

/**
 * Verify access token
 */
export async function verifyAccessToken(token: string): Promise<any> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch {
    throw new AppError(401, 'Invalid or expired access token', 'TOKEN_INVALID');
  }
}

/**
 * Verify refresh token and rotate
 */
export async function rotateRefreshToken(refreshToken: string, ip: string): Promise<{
  accessToken: string;
  refreshToken: string;
  user: any;
}> {
  // Verify refresh token
  let payload: any;
  try {
    const result = await jwtVerify(refreshToken, REFRESH_SECRET);
    payload = result.payload;
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token', 'REFRESH_TOKEN_INVALID');
  }
  
  if (payload.type !== 'refresh') {
    throw new AppError(401, 'Invalid token type', 'TOKEN_TYPE_INVALID');
  }
  
  // Find session
  const sessions = await prisma.session.findMany({
    where: { userId: payload.sub, expiresAt: { gt: new Date() } },
  });
  
  let validSession = null;
  for (const session of sessions) {
    if (await verifyCode(refreshToken, session.refreshHash)) {
      validSession = session;
      break;
    }
  }
  
  if (!validSession) {
    throw new AppError(401, 'Session not found or revoked', 'SESSION_INVALID');
  }
  
  // Get user
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) {
    throw new AppError(401, 'User not found', 'USER_NOT_FOUND');
  }
  
  // Delete old session
  await prisma.session.delete({ where: { id: validSession.id } });
  
  // Generate new tokens
  const newAccessToken = await generateAccessToken(user);
  const newRefreshToken = await generateRefreshToken(user);
  const newRefreshHash = await hashCode(newRefreshToken);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE * 1000);
  
  await prisma.session.create({
    data: {
      userId: user.id,
      refreshHash: newRefreshHash,
      ip,
      expiresAt,
    },
  });
  
  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    user: sanitizeUser(user),
  };
}

/**
 * Revoke session (logout)
 */
export async function revokeSession(refreshToken: string): Promise<void> {
  try {
    const { payload } = await jwtVerify(refreshToken, REFRESH_SECRET);
    
    const sessions = await prisma.session.findMany({
      where: { userId: payload.sub },
    });
    
    for (const session of sessions) {
      if (await verifyCode(refreshToken, session.refreshHash)) {
        await prisma.session.delete({ where: { id: session.id } });
        break;
      }
    }
  } catch {
    // Ignore invalid tokens on logout
  }
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string): Promise<any | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  
  return user ? sanitizeUser(user) : null;
}

/**
 * Sanitize user object for response
 */
function sanitizeUser(user: any): any {
  return {
    id: user.id,
    phone: user.phone,
    name: user.name,
    avatarUrl: user.avatarUrl,
    locale: user.locale,
    role: user.role,
    trustTier: user.trustTier,
    createdAt: user.createdAt,
  };
}