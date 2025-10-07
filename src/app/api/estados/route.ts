/**
 * States API Route
 *
 * GET /api/estados
 * Returns the list of Mexican states
 */

import { NextResponse } from 'next/server';
import { MEXICAN_STATES } from '@/lib/constants';

/**
 * GET handler for Mexican states
 *
 * @returns JSON array of state names
 */
export async function GET() {
  return NextResponse.json(MEXICAN_STATES);
}
