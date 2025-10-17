import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email es requerido' },
        { status: 400 }
      );
    }

    // Path to credentials file
    const credentialsPath = path.join(process.cwd(), 'config', 'google-credentials.json');

    // Authenticate
    const auth = new google.auth.GoogleAuth({
      keyFile: credentialsPath,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;

    // Timestamp
    const timestamp = new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City' });

    const rowData = [
      timestamp,  // A: Fecha y Hora
      email,      // B: Email
    ];

    // Append data to "NEWSLETTER" sheet
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'NEWSLETTER!A:B',
      valueInputOption: 'RAW',
      requestBody: {
        values: [rowData],
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Suscripción registrada exitosamente',
    });
  } catch (error) {
    console.error('Error saving newsletter subscription:', error);
    return NextResponse.json(
      { success: false, error: 'Error al registrar la suscripción' },
      { status: 500 }
    );
  }
}
