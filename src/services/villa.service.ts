/**
 * ═══════════════════════════════════════════════════════════
 * Villa Service - Business Logic Layer
 * ═══════════════════════════════════════════════════════════
 * 
 * Implements the core business logic for:
 *   API #1 (PDF Sec 1.3): List villas with availability + avg price/night
 *   API #2 (PDF Sec 1.4): Quote for a villa with itemized pricing + GST
 * 
 * Performance Note (PDF Sec 3.3):
 *   Prefer computing availability and subtotal in the database using
 *   grouping and date-range predicates (avoid per-villa per-day loops).
 *   Paginate only after applying the availability filter, and sort by
 *   computed avg_price_per_night server-side.
 */

import { QueryTypes, Op } from 'sequelize';
import { sequelize, Villa, VillaCalendar } from '../models';
import { config } from '../config';
import { ApiError } from '../utils/ApiError';
import { calculateNights, getDateRange, validateStayWindow } from '../utils/dateHelpers';

// ─── Types ────────────────────────────────────────────────
interface ListParams {
  check_in?: string;   // Optional — when absent, skip availability check
  check_out?: string;
  sort?: string;       // 'avg_price_per_night' | 'name' | 'popularity'
  order?: string;      // 'asc' | 'desc'
  page?: number;
  limit?: number;
  location?: string;
  min_guests?: number;
  min_bedrooms?: number;
  min_price?: number;
  max_price?: number;
  tags?: string[];
}

interface VillaWithPricing {
  id: number;
  name: string;
  location: string;
  micro_location: string;
  rating: number;
  review_count: number;
  max_guests: number;
  bedrooms: number;
  bathrooms: number;
  pools: number;
  tags: string[];
  images: string[];
  nights: number;
  subtotal: number;
  avg_price_per_night: number;
}

// ═══════════════════════════════════════════════════════════
// API #1: GET /v1/villas/availability
// PDF Section 1.3 + Section 3.1 (browse without dates)
// ═══════════════════════════════════════════════════════════
export const getAvailableVillas = async (params: ListParams) => {
  const { check_in, check_out } = params;
  const page = params.page || 1;
  const limit = params.limit || 10;
  const offset = (page - 1) * limit;

  // Determine if we're in "dates mode" or "browse mode"
  const hasDates = !!(check_in && check_out);

  // If dates provided, validate them
  if (hasDates) {
    const dateError = validateStayWindow(check_in, check_out);
    if (dateError) {
      throw ApiError.badRequest(dateError);
    }
  }

  const nights = hasDates ? calculateNights(check_in!, check_out!) : 0;

  // ─── Build dynamic WHERE filters ─────────────────────────
  const locationFilter = params.location
    ? `AND v.location = :location`
    : '';
  const guestFilter = params.min_guests
    ? `AND v.max_guests >= :min_guests`
    : '';
  const bedroomFilter = params.min_bedrooms
    ? `AND v.bedrooms >= :min_bedrooms`
    : '';
  const tagFilters = params.tags && params.tags.length > 0
    ? params.tags.map((_, i) => `AND v.tags::text ILIKE :tag${i}`).join('\n        ')
    : '';

  const villaFilters = `${locationFilter} ${guestFilter} ${bedroomFilter} ${tagFilters}`;

  // Build replacements object
  const replacements: Record<string, any> = {
    location: params.location,
    min_guests: params.min_guests,
    min_bedrooms: params.min_bedrooms,
    min_price: params.min_price,
    max_price: params.max_price,
    limit,
    offset,
  };

  // Add tag replacements
  if (params.tags && params.tags.length > 0) {
    params.tags.forEach((tag, i) => {
      replacements[`tag${i}`] = `%${tag}%`;
    });
  }

  // ═════════════════════════════════════════════════════════
  // MODE A: With dates — full availability + pricing query
  // (PDF Sec 1.3 behavior)
  // ═════════════════════════════════════════════════════════
  if (hasDates) {
    const sort = params.sort || 'avg_price_per_night';
    const order = (params.order || 'asc').toUpperCase();

    replacements.check_in = check_in;
    replacements.check_out = check_out;
    replacements.nights = nights;

    const minPriceHaving = params.min_price
      ? `AND ROUND(SUM(vc.rate) / :nights, 2) >= :min_price`
      : '';
    const maxPriceHaving = params.max_price
      ? `AND ROUND(SUM(vc.rate) / :nights, 2) <= :max_price`
      : '';

    const validSortColumns: Record<string, string> = {
      'avg_price_per_night': 'avg_price_per_night',
      'name': 'v.name',
      'popularity': 'v.rating',
      'rating': 'v.rating',
    };
    const sortColumn = validSortColumns[sort] || 'avg_price_per_night';
    const sortOrder = order === 'DESC' ? 'DESC' : 'ASC';

    const countQuery = `
      SELECT COUNT(*) AS total FROM (
        SELECT v.id
        FROM villas v
        INNER JOIN villa_calendar vc ON vc.villa_id = v.id
        WHERE vc.date >= :check_in
          AND vc.date < :check_out
          ${villaFilters}
        GROUP BY v.id
        HAVING 
          COUNT(*) = :nights
          AND COUNT(*) FILTER (WHERE vc.is_available = true) = :nights
          ${minPriceHaving}
          ${maxPriceHaving}
      ) AS available_villas
    `;

    const [countResult]: any = await sequelize.query(countQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });
    const total = parseInt(countResult?.total || '0', 10);

    const dataQuery = `
      SELECT 
        v.id, v.name, v.location, v.micro_location,
        v.rating, v.review_count, v.max_guests, v.bedrooms,
        v.bathrooms, v.pools, v.tags, v.images,
        :nights AS nights,
        SUM(vc.rate) AS subtotal,
        ROUND(SUM(vc.rate) / :nights, 2) AS avg_price_per_night
      FROM villas v
      INNER JOIN villa_calendar vc ON vc.villa_id = v.id
      WHERE vc.date >= :check_in
        AND vc.date < :check_out
        ${villaFilters}
      GROUP BY v.id
      HAVING 
        COUNT(*) = :nights
        AND COUNT(*) FILTER (WHERE vc.is_available = true) = :nights
        ${minPriceHaving}
        ${maxPriceHaving}
      ORDER BY ${sortColumn} ${sortOrder}
      LIMIT :limit OFFSET :offset
    `;

    const results: any[] = await sequelize.query(dataQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const data = results.map((row) => ({
      id: row.id,
      name: row.name,
      location: row.location,
      micro_location: row.micro_location,
      rating: parseFloat(row.rating),
      review_count: row.review_count,
      max_guests: row.max_guests,
      bedrooms: row.bedrooms,
      bathrooms: row.bathrooms,
      pools: row.pools,
      tags: typeof row.tags === 'string' ? JSON.parse(row.tags) : row.tags,
      images: typeof row.images === 'string' ? JSON.parse(row.images) : row.images,
      nights: parseInt(row.nights, 10),
      subtotal: parseFloat(row.subtotal),
      avg_price_per_night: parseFloat(row.avg_price_per_night),
    }));

    return { meta: { page, limit, total }, data };
  }

  // ═════════════════════════════════════════════════════════
  // MODE B: No dates — browse all villas (no availability check)
  // PDF Sec 3.1: "User lands on listing with 'Add Date'"
  // Returns villas without pricing, sorted by popularity/name
  // ═════════════════════════════════════════════════════════
  const sort = params.sort || 'popularity';
  const order = (params.order || 'desc').toUpperCase();

  const validBrowseSortColumns: Record<string, string> = {
    'name': 'v.name',
    'popularity': 'v.rating',
    'rating': 'v.rating',
  };
  const sortColumn = validBrowseSortColumns[sort] || 'v.rating';
  const sortOrder = order === 'DESC' ? 'DESC' : 'ASC';

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM villas v
    WHERE 1=1 ${villaFilters}
  `;

  const [countResult]: any = await sequelize.query(countQuery, {
    replacements,
    type: QueryTypes.SELECT,
  });
  const total = parseInt(countResult?.total || '0', 10);

  const dataQuery = `
    SELECT 
      v.id, v.name, v.location, v.micro_location,
      v.rating, v.review_count, v.max_guests, v.bedrooms,
      v.bathrooms, v.pools, v.tags, v.images
    FROM villas v
    WHERE 1=1 ${villaFilters}
    ORDER BY ${sortColumn} ${sortOrder}
    LIMIT :limit OFFSET :offset
  `;

  const results: any[] = await sequelize.query(dataQuery, {
    replacements,
    type: QueryTypes.SELECT,
  });

  const data = results.map((row) => ({
    id: row.id,
    name: row.name,
    location: row.location,
    micro_location: row.micro_location,
    rating: parseFloat(row.rating),
    review_count: row.review_count,
    max_guests: row.max_guests,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    pools: row.pools,
    tags: typeof row.tags === 'string' ? JSON.parse(row.tags) : row.tags,
    images: typeof row.images === 'string' ? JSON.parse(row.images) : row.images,
    nights: 0,
    subtotal: 0,
    avg_price_per_night: 0,
  }));

  return { meta: { page, limit, total }, data };
};

// ═══════════════════════════════════════════════════════════
// API #2: GET /v1/villas/{villa_id}/quote
// PDF Section 1.4
// ═══════════════════════════════════════════════════════════
export const getVillaQuote = async (
  villaId: number,
  checkIn: string,
  checkOut: string
) => {
  // Validate dates
  const dateError = validateStayWindow(checkIn, checkOut);
  if (dateError) {
    throw ApiError.badRequest(dateError);
  }

  // Check villa exists — 404 if not found (PDF Sec 1.4)
  const villa = await Villa.findByPk(villaId);
  if (!villa) {
    throw ApiError.notFound('villa_id not found');
  }

  const nights = calculateNights(checkIn, checkOut);
  const dateRange = getDateRange(checkIn, checkOut);

  // Fetch calendar rows for the requested date range
  const calendarRows = await VillaCalendar.findAll({
    where: {
      villa_id: villaId,
      date: { [Op.in]: dateRange },
    },
    order: [['date', 'ASC']],
  });

  // Build a map of date → calendar row for quick lookup
  const calendarMap = new Map<string, typeof calendarRows[0]>();
  for (const row of calendarRows) {
    calendarMap.set(row.date, row);
  }

  /**
   * PDF Section 1.4:
   *   - Return nightly_breakdown: each date with rate and is_available
   *   - If calendar rows are missing for any date, treat as unavailable
   *   - Compute subtotal, gst_rate, gst, total when villa is available
   */
  let isAvailable = true;
  let subtotal = 0;
  const nightlyBreakdown = dateRange.map((date) => {
    const row = calendarMap.get(date);

    if (!row) {
      // Missing calendar row → treat as unavailable (PDF Sec 1.4)
      isAvailable = false;
      return { date, rate: 0, is_available: false };
    }

    if (!row.is_available) {
      isAvailable = false;
    }

    const rate = Number(row.rate);
    if (row.is_available) {
      subtotal += rate;
    }

    return {
      date,
      rate,
      is_available: row.is_available,
    };
  });

  // PDF Sec 1.1: GST = 18% of subtotal; total = subtotal + GST
  const gstRate = config.gstRate;
  const gst = isAvailable ? Math.round(subtotal * gstRate * 100) / 100 : 0;
  const total = isAvailable ? subtotal + gst : 0;

  return {
    villa: {
      id: villa.id,
      name: villa.name,
      location: villa.location,
    },
    check_in: checkIn,
    check_out: checkOut,
    nights,
    is_available: isAvailable,
    nightly_breakdown: nightlyBreakdown,
    subtotal: isAvailable ? subtotal : 0,
    gst_rate: gstRate,
    gst,
    total,
  };
};