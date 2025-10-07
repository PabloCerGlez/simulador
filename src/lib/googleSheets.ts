import { google } from 'googleapis';
import path from 'path';

export interface MortgageProductRow {
  banco: string;
  producto: string;
  annualRate: number;
  maxAnnualRate: number;
  refRate: number;
  cat: number;
  lifeInsurance: number;
  damageInsurance: number;
  openingCommission: number;
  appraisalPercentage: number;
  financesUpTo: number;
  fuente: string;
  isBank: boolean;
}

export async function getProductsFromSheet(): Promise<MortgageProductRow[]> {
  try {
    // Path to credentials file
    const credentialsPath = path.join(process.cwd(), 'config', 'google-credentials.json');

    // Authenticate
    const auth = new google.auth.GoogleAuth({
      keyFile: credentialsPath,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    const spreadsheetId = process.env.GOOGLE_SHEET_ID;
    const sheetName = process.env.GOOGLE_SHEET_NAME || 'Hoja1';

    // Read data from sheet (columns A through S to include Financia Hasta)
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${sheetName}!A2:S100`, // Skip header row, read columns A-S
    });

    const rows = response.data.values;

    // DEBUG: Log first 5 rows to see what we're getting
    if (rows && rows.length > 0) {
      console.log('\n========================================');
      console.log('PRIMERAS 5 FILAS DEL EXCEL');
      console.log('========================================');
      for (let i = 0; i < Math.min(5, rows.length); i++) {
        const row = rows[i];
        console.log(`\nFila ${i + 1}: ${row[1]} - ${row[2]}`);
        console.log(`  Columnas totales: ${row.length}`);
        console.log(`  [8] Vida_ppm: "${row[8]}" (${typeof row[8]})`);
        console.log(`  [9] Danos_ppm: "${row[9]}" (${typeof row[9]})`);
        console.log(`  [10] Apertura: "${row[10]}" (${typeof row[10]})`);
        console.log(`  [13] Avaluo: "${row[13]}" (${typeof row[13]})`);
      }
      console.log('========================================\n');
    }

    if (!rows || rows.length === 0) {
      console.log('No data found in sheet');
      return [];
    }

    // Helper function to parse percentage strings
    const parsePercentage = (value: string | undefined | number): number => {
      if (value === undefined || value === null || value === '') return 0;

      // If already a number, return it
      if (typeof value === 'number') return value;

      // Remove %, $, spaces, and convert comma to dot
      const cleaned = value.toString().replace('%', '').replace('$', '').replace(/\s/g, '').replace(',', '.').trim();
      const parsed = parseFloat(cleaned);
      return isNaN(parsed) ? 0 : parsed;
    };

    // Transform rows to product objects
    // Column A(0): ID, B(1): Banco, C(2): Producto, D(3): Plazos
    // E(4): Tasa_min, F(5): Tasa_max, G(6): Tasa_ref, H(7): CAT_ref
    // I(8): Vida_ppm, J(9): Danos_ppm, K(10): Apertura, L(11): Admin_mensual, M(12): Admin_flat_mensual
    // N(13): Avaluo, O(14): Avaluo_flat, P(15): Fuente, Q(16): Clave, R(17): Banco, S(18): Financia_hasta
    const products: MortgageProductRow[] = rows
      .filter((row) => row[1] && row[2]) // Filter out empty rows (check Banco and Producto)
      .map((row) => {
        // Financia Hasta is in column S (index 18), but Google Sheets may return it at different position
        // Try column 18 first, then fall back to last column
        const financesUpToValue = row[18] || row[row.length - 1];
        const financesUpTo = parsePercentage(financesUpToValue);

        // Clean terms (remove labels like "Fijos:", "Crec:", etc.)
        const plazosRaw = row[3] || '';
        const plazosClean = plazosRaw.replace(/Fijos:/gi, '').replace(/Crec:/gi, '').replace(/Crecientes:/gi, '').trim();

        const tasaMin = parsePercentage(row[4]);     // Column E: Tasa_min_%
        const tasaMax = parsePercentage(row[5]);     // Column F: Tasa_max_%
        const tasaRef = parsePercentage(row[6]);     // Column G: Tasa_ref_%

        // Use Tasa_min/max when available, otherwise use Tasa_ref
        const annualRate = tasaMin > 0 ? tasaMin : tasaRef;
        const maxAnnualRate = tasaMax > 0 ? tasaMax : tasaRef;

        // Opening commission: Column K (if empty, use 0%)
        const aperturaRaw = row[10] !== undefined ? row[10] : '';
        const openingCommission = parsePercentage(aperturaRaw);

        // Appraisal: Column N (percentage of property value)
        const appraisalPercentage = parsePercentage(row[13]);

        // Insurance: Columns I(8) and J(9) - convert from ppm to decimal
        // Values come as "0,6" (0.6 ppm) which convert to 0.0006 decimal
        const vidaPpmRaw = row[8] !== undefined ? row[8] : '';
        const danosPpmRaw = row[9] !== undefined ? row[9] : '';
        const vidaPpm = parsePercentage(vidaPpmRaw);
        const danosPpm = parsePercentage(danosPpmRaw);
        const lifeInsurance = vidaPpm / 1000;  // 0.6 → 0.0006
        const damageInsurance = danosPpm / 1000;  // 0.28 → 0.00028

        // Debug: Log insurance values for first 3 products only
        if (row[0] === '1' || row[0] === '2' || row[0] === '3') {
          console.log(`\n=== Product ${row[0]}: ${row[1]} - ${row[2]} ===`);
          console.log(`  Row length: ${row.length}`);
          console.log(`  Vida_ppm raw (row[8]): "${vidaPpmRaw}" (type: ${typeof vidaPpmRaw})`);
          console.log(`  Vida_ppm parsed: ${vidaPpm}`);
          console.log(`  Vida_ppm decimal: ${lifeInsurance}`);
          console.log(`  Danos_ppm raw (row[9]): "${danosPpmRaw}" (type: ${typeof danosPpmRaw})`);
          console.log(`  Danos_ppm parsed: ${danosPpm}`);
          console.log(`  Danos_ppm decimal: ${damageInsurance}`);
          console.log(`  Apertura raw (row[10]): "${aperturaRaw}" (type: ${typeof aperturaRaw})`);
          console.log(`  Apertura parsed: ${openingCommission}`);
        }

        return {
          banco: row[1] || '',                    // Column B: Banco
          producto: row[2] || '',                  // Column C: Producto
          annualRate,                              // Tasa_min_% o Tasa_ref_%
          maxAnnualRate,                           // Tasa_max_% o Tasa_ref_%
          refRate: tasaRef,                        // Column G: Tasa_ref_% (for reference)
          cat: parsePercentage(row[7]),            // Column H: CAT_ref
          lifeInsurance,                           // Column I: Vida_ppm (convert from ppm to decimal: 0.6 ppm = 0.0006)
          damageInsurance,                         // Column J: Danos_ppm (convert from ppm to decimal: 0.28 ppm = 0.00028)
          openingCommission,                       // Column K: Apertura_% (percentage of loan amount)
          appraisalPercentage,                     // Column N: Avaluo_% (percentage of property value)
          financesUpTo,                            // Column S: Financia_Hasta (value 90 = 90%)
          fuente: row[15] || '',                   // Column P: Fuente (source URL)
          isBank: true, // All entries from your sheet are banks
        };
      });

    return products;
  } catch (error) {
    console.error('Error reading Google Sheet:', error);
    throw error;
  }
}
