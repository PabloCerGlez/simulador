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

    // Buscar la fila del usuario por email
    const searchResponse = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Resultados!A:O',
    });

    const rows = searchResponse.data.values || [];
    let userRowIndex = -1;
    let existingBanks = '';
    let existingProducts = '';

    // Buscar el email en la columna B (index 1)
    for (let i = 1; i < rows.length; i++) { // Empezar en 1 para saltar header
      if (rows[i][1] === email) {
        userRowIndex = i;
        existingBanks = rows[i][9] || ''; // Columna J (Banco)
        existingProducts = rows[i][10] || ''; // Columna K (Producto)
        break;
      }
    }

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

    // Agregar nuevo banco y producto a la lista existente (separado por comas)
    const updatedBanks = existingBanks
      ? `${existingBanks}, ${bank}`
      : bank;

    const updatedProducts = existingProducts
      ? `${existingProducts}, ${product}`
      : product;

    if (userRowIndex !== -1) {
      // Usuario encontrado - Actualizar solo columnas J (Banco) y K (Producto)
      const rowNumber = userRowIndex + 1; // +1 porque las filas en Google Sheets empiezan en 1

      // Actualizar columna J (Banco)
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `Resultados!J${rowNumber}`,
        valueInputOption: 'RAW',
        requestBody: {
          values: [[updatedBanks]],
        },
      });

      // Actualizar columna K (Producto)
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `Resultados!K${rowNumber}`,
        valueInputOption: 'RAW',
        requestBody: {
          values: [[updatedProducts]],
        },
      });

      return NextResponse.json({
        success: true,
        message: 'Registro actualizado exitosamente',
        action: 'updated'
      });
    } else {
      // Usuario no encontrado - Crear nuevo registro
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
        bank,                                   // J: Banco
        product,                                // K: Producto
        formatPercentage(annualRate),           // L: Tasa Anual %
        formatPercentage(cat),                  // M: CAT %
        formatCurrency(monthlyPayment),         // N: Pago Mensual
        formatCurrency(totalCost),              // O: Costo Total
      ];

      // Append data to "Resultados" sheet
      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: 'Resultados!A:O',
        valueInputOption: 'RAW',
        requestBody: {
          values: [rowData],
        },
      });

      return NextResponse.json({
        success: true,
        message: 'Registro guardado exitosamente',
        action: 'created'
      });
    }
  } catch (error) {
    console.error('Error saving registro:', error);
    return NextResponse.json(
      { success: false, error: 'Error al guardar el registro' },
      { status: 500 }
    );
  }
}
