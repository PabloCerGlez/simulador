import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      email,
      state,
      municipality,
      propertyValue,
      downPayment,
      loanAmount,
      termYears,
      netIncome,
      bank,
      product,
      annualRate,
      cat,
      monthlyPayment,
      totalCost,
    } = body;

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

    // Helper function to format currency
    const formatCurrency = (amount: number): string => {
      return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount);
    };

    // Helper function to format percentage
    const formatPercentage = (value: number): string => {
      return `${value.toFixed(2)}%`;
    };

    const rowData = [
      timestamp,                              // A: Fecha y Hora
      email,                                  // B: Email
      state,                                  // C: Estado
      municipality,                           // D: Municipio
      formatCurrency(propertyValue),          // E: Valor Vivienda
      formatPercentage(downPayment),          // F: Enganche %
      formatCurrency(loanAmount),             // G: Monto Crédito
      `${termYears} años`,                    // H: Plazo (años)
      formatCurrency(netIncome),              // I: Ingresos Mensuales
      bank,                                   // J: Banco Interesado
      product,                                // K: Producto Interesado
      formatPercentage(annualRate),           // L: Tasa Anual %
      formatPercentage(cat),                  // M: CAT %
      formatCurrency(monthlyPayment),         // N: Pago Mensual
      formatCurrency(totalCost),              // O: Costo Total
    ];

    // Append data to "Contactos" sheet (nueva hoja separada)
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Contactos!A:O',
      valueInputOption: 'RAW',
      requestBody: {
        values: [rowData],
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Contacto registrado exitosamente. Un agente se pondrá en contacto pronto.',
    });
  } catch (error) {
    console.error('Error saving contacto:', error);
    return NextResponse.json(
      { success: false, error: 'Error al registrar el contacto' },
      { status: 500 }
    );
  }
}
