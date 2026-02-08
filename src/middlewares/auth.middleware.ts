/**
 * ═══════════════════════════════════════════════════════════
 * Auth Middleware - JWT Token Verification
 * ═══════════════════════════════════════════════════════════
 * Extracts and verifies JWT from Authorization header.
 * Attaches decoded user to req.user for downstream use.
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { ApiError } from '../utils/ApiError';

// Extend Express Request type to include user
export interface AuthRequest extends Request {
  user?: {
    id: number;
    role: string;
  };
}

/**
 * Verify JWT token from "Authorization: Bearer <token>" header
 */
export const authenticate = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Access token is missing or invalid');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.secret) as {
      id: number;
      role: string;
    };

    // Attach user data to request
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
    } else {
      next(ApiError.unauthorized('Invalid or expired token'));
    }
  }
};

/**
 * Role-based access control middleware
 * Usage: authorize('admin') — only admin users can access
 */
export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(ApiError.unauthorized('Not authenticated'));
    }

    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden('Insufficient permissions'));
    }

    next();
  };
};
