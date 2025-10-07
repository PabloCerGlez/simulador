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
      return `${value}%`;
    };

    // Prepare row data for "Resultados" sheet
    // Columnas: Fecha, Email, Estado, Municipio, Valor Vivienda, Enganche %, Monto Crédito, Plazo (años), Ingresos Mensuales, Banco, Producto, Tasa Anual %, CAT %, Pago Mensual, Costo Total
    const rowData = [
      timestamp,                          // A: Fecha y Hora
      email,                              // B: Email
      state,                              // C: Estado
      municipality,                       // D: Municipio
      formatCurrency(propertyValue),      // E: Valor Vivienda
      formatPercentage(downPayment),      // F: Enganche %
      formatCurrency(loanAmount),         // G: Monto Crédito
      `${termYears} años`,                // H: Plazo (años)
      formatCurrency(netIncome),          // I: Ingresos Mensuales
      '',                                 // J: Banco (vacío por ahora)
      '',                                 // K: Producto (vacío por ahora)
      '',                                 // L: Tasa Anual % (vacío por ahora)
      '',                                 // M: CAT % (vacío por ahora)
      '',                                 // N: Pago Mensual (vacío por ahora)
      '',                                 // O: Costo Total (vacío por ahora)
    ];

    // Append data to "Resultados" sheet
    const response = await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Resultados!A:O',
      valueInputOption: 'RAW',
      requestBody: {
        values: [rowData],
      },
    });

    // Obtener el rango donde se insertó el dato (para poder actualizarlo después)
    const updatedRange = response.data.updates?.updatedRange || '';
    const rowNumber = updatedRange ? parseInt(updatedRange.match(/\d+$/)?.[0] || '0') : 0;

    return NextResponse.json({
      success: true,
      message: 'Registro guardado exitosamente',
      rowNumber // Devolver el número de fila para futuras actualizaciones
    });
  } catch (error) {
    console.error('Error saving registro inicial:', error);
    return NextResponse.json(
      { success: false, error: 'Error al guardar el registro' },
      { status: 500 }
    );
  }
}
