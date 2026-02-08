/**
 * ═══════════════════════════════════════════════════════════
 * Date Helpers
 * ═══════════════════════════════════════════════════════════
 * Validation and utility functions for stay window dates.
 * 
 * PDF Section 1.1 - Business Rules:
 *   Stay window: [check_in, check_out) — checkout day excluded
 */

/**
 * Validate date string format (YYYY-MM-DD)
 */
export const isValidDateFormat = (dateStr: string): boolean => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) return false;
  const date = new Date(dateStr);
  return !isNaN(date.getTime());
};

/**
 * Calculate number of nights in the stay window [check_in, check_out)
 * PDF: checkout day is excluded from the nights charged
 */
export const calculateNights = (checkIn: string, checkOut: string): number => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffMs = end.getTime() - start.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
};

/**
 * Generate array of date strings for each night in [check_in, check_out)
 * e.g., check_in=2025-01-10, check_out=2025-01-13 → ["2025-01-10", "2025-01-11", "2025-01-12"]
 */
export const getDateRange = (checkIn: string, checkOut: string): string[] => {
  const dates: string[] = [];
  const start = new Date(checkIn);
  const end = new Date(checkOut);

  for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
    dates.push(d.toISOString().split('T')[0]);
  }

  return dates;
};

/**
 * Validate the full stay window input
 * Returns error message or null if valid
 */
export const validateStayWindow = (
  checkIn?: string,
  checkOut?: string
): string | null => {
  if (!checkIn || !checkOut) {
    return 'check_in and check_out are required';
  }

  if (!isValidDateFormat(checkIn)) {
    return 'check_in must be a valid date (YYYY-MM-DD)';
  }

  if (!isValidDateFormat(checkOut)) {
    return 'check_out must be a valid date (YYYY-MM-DD)';
  }

  // PDF: check_in < check_out
  if (checkIn >= checkOut) {
    return 'check_in must be before check_out';
  }

  const nights = calculateNights(checkIn, checkOut);
  if (nights <= 0) {
    return 'Stay must be at least 1 night';
  }

  return null; // Valid
};
