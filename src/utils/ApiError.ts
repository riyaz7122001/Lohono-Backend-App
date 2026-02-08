/**
 * ═══════════════════════════════════════════════════════════
 * ApiError - Custom Error Class
 * ═══════════════════════════════════════════════════════════
 * Extends native Error with HTTP status code and operational flag.
 * Used throughout the app for consistent error handling.
 * 
 * PDF Section 3.3 - Error Handling Contract:
 *   400 → invalid_request
 *   404 → not_found
 *   500 → server_error
 */

export class ApiError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(
    statusCode: number,
    message: string,
    isOperational: boolean = true
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, ApiError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }

  // ─── Factory Methods ──────────────────────────────────
  static badRequest(message: string): ApiError {
    return new ApiError(400, message);
  }

  static unauthorized(message: string = 'Unauthorized'): ApiError {
    return new ApiError(401, message);
  }

  static forbidden(message: string = 'Forbidden'): ApiError {
    return new ApiError(403, message);
  }

  static notFound(message: string = 'Resource not found'): ApiError {
    return new ApiError(404, message);
  }

  static internal(message: string = 'Internal server error'): ApiError {
    return new ApiError(500, message, false);
  }
}
