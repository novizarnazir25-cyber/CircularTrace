import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { prisma } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'circulartrace-super-secure-jwt-secret-key-2026-production';
const COOKIE_NAME = 'ct_session_token';

export interface UserSessionPayload {
  userId: string;
  email: string;
  name: string;
  organizationId: string | null;
  organizationName?: string;
  organizationType?: string;
  roles: string[]; // e.g. ['ROLE_ADMIN'], ['ROLE_FARMER']
}

export async function hashPassword(plainText: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainText, salt);
}

export async function verifyPassword(plainText: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plainText, hash);
}

export function signToken(payload: UserSessionPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): UserSessionPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as UserSessionPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Get the current authenticated user session from request cookies
 */
export async function getCurrentUserSession(): Promise<UserSessionPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

/**
 * Helper to check role permissions
 */
export function hasRole(session: UserSessionPayload | null, requiredRoles: string[]): boolean {
  if (!session || !session.roles) return false;
  // Principal Admin has global access to all features
  if (session.roles.includes('ROLE_ADMIN')) return true;
  return session.roles.some(role => requiredRoles.includes(role));
}

export const AUTH_COOKIE_NAME = COOKIE_NAME;