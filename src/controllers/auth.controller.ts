/**
 * ═══════════════════════════════════════════════════════════
 * Auth Controller - Route Handlers
 * ═══════════════════════════════════════════════════════════
 * Handles HTTP requests for authentication endpoints.
 * Delegates business logic to auth.service.ts
 */

import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import * as authService from '../services/auth.service';
import { AuthRequest } from '../middlewares/auth.middleware';

/**
 * POST /v1/auth/register
 * Register a new user account
 */
export const register = catchAsync(async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  // Basic validation
  if (!name || !email || !password) {
    return res.status(400).json({
      error: 'invalid_request',
      message: 'name, email, and password are required',
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      error: 'invalid_request',
      message: 'Password must be at least 6 characters',
    });
  }

  const result = await authService.register(name, email, password);

  res.status(201).json({
    message: 'User registered successfully',
    data: result,
  });
});

/**
 * POST /v1/auth/login
 * Login with email and password
 */
export const login = catchAsync(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: 'invalid_request',
      message: 'email and password are required',
    });
  }

  const result = await authService.login(email, password);

  res.status(200).json({
    message: 'Login successful',
    data: result,
  });
});

/**
 * GET /v1/auth/profile
 * Get current user's profile (requires authentication)
 */
export const getProfile = catchAsync(async (req: AuthRequest, res: Response) => {
  const user = await authService.getProfile(req.user!.id);

  res.status(200).json({
    data: user,
  });
});

/**
 * POST /v1/auth/logout
 * Logout — acknowledges the client's intent to end the session.
 * Since JWT is stateless, the actual token invalidation happens client-side.
 * This endpoint exists for audit logging and future token blacklisting.
 */
export const logout = catchAsync(async (req: AuthRequest, res: Response) => {
  // JWT is stateless — client clears the token.
  // Future: add token to blacklist table for true invalidation.
  res.status(200).json({
    message: 'Logged out successfully',
  });
});