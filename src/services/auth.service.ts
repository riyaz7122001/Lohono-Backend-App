/**
 * ═══════════════════════════════════════════════════════════
 * Auth Service - Business Logic Layer
 * ═══════════════════════════════════════════════════════════
 * Handles user registration, login, and JWT token generation.
 */

import jwt from 'jsonwebtoken';
import User from '../models/User';
import { config } from '../config';
import { ApiError } from '../utils/ApiError';

// ─── Token Generation ─────────────────────────────────────
const generateAccessToken = (userId: number, role: string): string => {
  return jwt.sign(
    { id: userId, role },
    config.jwt.secret,
    { expiresIn: `${config.jwt.accessExpirationMinutes}m` }
  );
};

const generateRefreshToken = (userId: number): string => {
  return jwt.sign(
    { id: userId, type: 'refresh' },
    config.jwt.secret,
    { expiresIn: `${config.jwt.refreshExpirationDays}d` }
  );
};

// ─── Register ─────────────────────────────────────────────
export const register = async (
  name: string,
  email: string,
  password: string
) => {
  // Check if email already exists
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw ApiError.badRequest('Email is already registered');
  }

  // Create user (password is hashed via model hook)
  const user = await User.create({ name, email, password });

  // Generate tokens
  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken(user.id);

  return {
    user: user.toSafeJSON(),
    tokens: {
      access_token: accessToken,
      refresh_token: refreshToken,
    },
  };
};

// ─── Login ────────────────────────────────────────────────
export const login = async (email: string, password: string) => {
  // Find user by email
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  // Verify password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  // Generate tokens
  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken(user.id);

  return {
    user: user.toSafeJSON(),
    tokens: {
      access_token: accessToken,
      refresh_token: refreshToken,
    },
  };
};

// ─── Get Profile ──────────────────────────────────────────
export const getProfile = async (userId: number) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw ApiError.notFound('User not found');
  }
  return user.toSafeJSON();
};
