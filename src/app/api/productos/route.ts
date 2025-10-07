import { NextResponse } from 'next/server';
import { getProductsFromSheet } from '@/lib/googleSheets';

export async function GET() {
  try {
    const products = await getProductsFromSheet();
    return NextResponse.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Error al obtener productos' },
      { status: 500 }
    );
  }
}

// Enable edge runtime for faster responses (optional)
export const runtime = 'nodejs';

// Revalidate every 5 minutes (300 seconds)
export const revalidate = 300;
