/**
 * ═══════════════════════════════════════════════════════════
 * Villa Controller - Route Handlers
 * ═══════════════════════════════════════════════════════════
 * 
 * Handles HTTP requests for villa endpoints:
 *   API #1 (PDF Sec 1.3): GET /v1/villas/availability
 *   API #2 (PDF Sec 1.4): GET /v1/villas/:villa_id/quote
 * 
 * Delegates business logic to villa.service.ts
 */

import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import * as villaService from '../services/villa.service';

/**
 * GET /v1/villas/availability
 * 
 * PDF Section 1.3 - List villas (availability + average price per night)
 * 
 * Query params: check_in, check_out, sort, order, page, limit, location
 * 
 * Example:
 *   GET /v1/villas/availability?check_in=2025-01-10&check_out=2025-01-13&sort=avg_price_per_night&order=asc&page=1&limit=10
 */
export const getAvailability = catchAsync(
  async (req: Request, res: Response) => {
    const {
      check_in,
      check_out,
      sort,
      order,
      page,
      limit,
      location,
      min_guests,
      min_bedrooms,
      min_price,
      max_price,
      tags,
    } = req.query;

    const result = await villaService.getAvailableVillas({
      check_in: check_in as string,
      check_out: check_out as string,
      sort: sort as string,
      order: order as string,
      page: page ? parseInt(page as string, 10) : undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
      location: location as string,
      min_guests: min_guests ? parseInt(min_guests as string, 10) : undefined,
      min_bedrooms: min_bedrooms ? parseInt(min_bedrooms as string, 10) : undefined,
      min_price: min_price ? parseFloat(min_price as string) : undefined,
      max_price: max_price ? parseFloat(max_price as string) : undefined,
      tags: tags ? (tags as string).split(',') : undefined,
    });

    res.status(200).json(result);
  }
);

/**
 * GET /v1/villas/:villa_id/quote
 * 
 * PDF Section 1.4 - Quote for a villa (availability + itemized pricing + GST)
 * 
 * Path params: villa_id
 * Query params: check_in, check_out
 * 
 * Example:
 *   GET /v1/villas/12/quote?check_in=2025-01-10&check_out=2025-01-13
 * 
 * Returns:
 *   - Nightly breakdown with rate and is_available per date
 *   - subtotal, gst_rate (0.18), gst, total
 *   - 404 if villa_id not found
 *   - 400 if dates invalid
 */
export const getQuote = catchAsync(async (req: Request, res: Response) => {
  const villaId = parseInt(req.params.villa_id as string, 10);
  const { check_in, check_out } = req.query;

  if (isNaN(villaId)) {
    return res.status(400).json({
      error: 'invalid_request',
      message: 'villa_id must be a valid integer',
    });
  }

  const result = await villaService.getVillaQuote(
    villaId,
    check_in as string,
    check_out as string
  );

  res.status(200).json(result);
});