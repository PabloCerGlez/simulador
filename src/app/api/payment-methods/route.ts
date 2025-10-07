/**
 * Payment Methods API Route
 *
 * GET /api/payment-methods
 * Returns the list of available payment methods
 */

import { NextResponse } from 'next/server';
import { PAYMENT_METHODS } from '@/lib/constants';

/**
 * GET handler for payment methods
 *
 * @returns JSON array of payment method names
 */
export async function GET() {
  return NextResponse.json(PAYMENT_METHODS);
}
