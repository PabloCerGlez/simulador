# Google Sheets Setup Guide

## Overview

This application uses **Google Sheets** as its **single source of truth** for all data:
- **Sheet 1:** Mortgage product data (read-only)
- **Resultados Sheet:** User search and PDF download tracking (write/update)

**No database required** - everything is stored in Google Sheets.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Google Cloud Setup](#google-cloud-setup)
3. [Sheet 1: Product Data](#sheet-1-product-data)
4. [Resultados Sheet: User Events](#resultados-sheet-user-events)
5. [Environment Configuration](#environment-configuration)
6. [Testing the Connection](#testing-the-connection)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

- Google account
- Google Cloud Project (free tier works)
- Basic understanding of Google Sheets
- Node.js project with googleapis package installed

---

## Google Cloud Setup

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Create Project"
3. Enter project name: `mortgage-simulator` (or any name)
4. Click "Create"

### Step 2: Enable Google Sheets API

1. In your project, go to **APIs & Services** → **Library**
2. Search for "Google Sheets API"
3. Click on "Google Sheets API"
4. Click "Enable"

### Step 3: Create Service Account

1. Go to **APIs & Services** → **Credentials**
2. Click "Create Credentials" → "Service Account"
3. Fill in details:
   - **Service account name:** `mortgage-simulator-sa`
   - **Service account ID:** Auto-generated
   - **Description:** "Service account for mortgage simulator app"
4. Click "Create and Continue"
5. **Grant this service account access to project:**
   - Skip this step (click "Continue")
6. Click "Done"

### Step 4: Create Service Account Key

1. In **Credentials** page, find your service account
2. Click on the service account email
3. Go to **Keys** tab
4. Click "Add Key" → "Create new key"
5. Choose **JSON** format
6. Click "Create"
7. A JSON file will download automatically

### Step 5: Save Credentials File

1. Rename the downloaded file to `google-credentials.json`
2. Move it to your project folder: `config/google-credentials.json`
3. **IMPORTANT:** Add this file to `.gitignore` (never commit to Git!)

```bash
# In your project root
mkdir -p config
mv ~/Downloads/mortgage-simulator-*.json config/google-credentials.json
```

**Add to .gitignore:**
```
config/google-credentials.json
```

---

## Sheet 1: Product Data

### Create the Spreadsheet

1. Go to [Google Sheets](https://sheets.google.com/)
2. Click "Blank" to create new spreadsheet
3. Rename it: "Mortgage Products Database"
4. Copy the **spreadsheet ID** from the URL:
   ```
   https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/edit
   ```
5. Save this ID for environment variables

### Share with Service Account

1. Click "Share" button in top-right
2. Paste your service account email (from step 3):
   ```
   mortgage-simulator-sa@[PROJECT-ID].iam.gserviceaccount.com
   ```
3. Set permission to **Editor**
4. Uncheck "Notify people"
5. Click "Share"

### Column Structure (Columns A-S)

Create a sheet named exactly: **Hoja1** (or update GOOGLE_SHEET_NAME in .env)

**Row 1 (Headers):**

| A | B | C | D | E | F | G | H | I | J | K | L | M | N | O | P | Q | R | S |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ID | Banco | Producto | Plazos | Tasa_min_% | Tasa_max_% | Tasa_ref_% | CAT_ref | Vida_ppm | Danos_ppm | Apertura_% | Admin_mensual | Admin_flat_mensual | Avaluo_% | Avaluo_flat | Fuente | Clave | Tipo | Financia_Hasta |

**Column Descriptions:**

| Column | Name | Type | Description | Example |
|--------|------|------|-------------|---------|
| A | ID | Number | Unique product ID | 1 |
| B | Banco | String | Bank name | Banorte |
| C | Producto | String | Product name | Hipoteca Fuerte Banorte |
| D | Plazos | String | Available terms | 5-30 años |
| E | Tasa_min_% | Number | Minimum annual rate | 10.5 |
| F | Tasa_max_% | Number | Maximum annual rate | 12.5 |
| G | Tasa_ref_% | Number | Reference rate | 11.5 |
| H | CAT_ref | Number | Reference CAT | 12.2 |
| I | Vida_ppm | Number | Life insurance (ppm) | 0.6 |
| J | Danos_ppm | Number | Damage insurance (ppm) | 0.28 |
| K | Apertura_% | Percentage | Opening commission | 1.00% |
| L | Admin_mensual | Number | Monthly admin fee | 0 |
| M | Admin_flat_mensual | Number | Flat monthly admin | 0 |
| N | Avaluo_% | Percentage | Appraisal percentage | 0.00% |
| O | Avaluo_flat | Number | Flat appraisal cost | 0 |
| P | Fuente | String | Source URL | https://... |
| Q | Clave | String | Product code | HFB001 |
| R | Tipo | String | Bank type | Banorte |
| S | Financia_Hasta | Number | Max financing % | 90 |

**Important Notes:**

1. **Insurance rates (columns I, J):**
   - Values are in **ppm** (parts per million)
   - Example: `0.6` in Excel = 0.6 ppm = 0.0006 decimal
   - Code automatically converts: `value / 1000`

2. **Percentages (columns K, N):**
   - Enter as percentages in Excel: `1.00%`
   - Code reads as number: `1.0`
   - Automatically converts: `value / 100`

3. **CAT (column H):**
   - Enter as decimal percentage: `12.2` (means 12.2%)
   - Provided by bank (includes all costs)

### Example Row (Row 2):

```
A: 1
B: Banorte
C: Hipoteca Fuerte Banorte
D: 5-30 años
E: 10.5
F: 12.5
G: 11.5
H: 12.2
I: 0.6
J: 0.28
K: 1.00%
L: 0
M: 0
N: 0.00%
O: 0
P: https://www.banorte.com/hipotecas
Q: HFB001
R: Banorte
S: 90
```

### Data Range

The application reads **rows 2-100** (skips header row 1):
- Range: `Hoja1!A2:S100`
- Empty rows are ignored

---

## Resultados Sheet: User Events

### Create the Sheet

1. In the same spreadsheet, create a new sheet
2. Name it exactly: **Resultados**
3. This sheet tracks user searches and PDF downloads

### Column Structure (Columns A-O)

**Row 1 (Headers):**

| A | B | C | D | E | F | G | H | I | J | K | L | M | N | O |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Fecha y Hora | Email | Estado | Municipio | Valor Vivienda | Enganche % | Monto Crédito | Plazo | Ingresos Mensuales | Banco | Producto | Tasa Anual % | CAT % | Pago Mensual | Costo Total |

**Column Descriptions:**

| Column | Name | Type | Description | Example |
|--------|------|------|-------------|---------|
| A | Fecha y Hora | Timestamp | Submission timestamp | 06/10/2025 12:00:00 |
| B | Email | String | User email | usuario@example.com |
| C | Estado | String | Mexican state | CDMX |
| D | Municipio | String | Municipality | Benito Juárez |
| E | Valor Vivienda | Currency | Property value | $3,000,000.00 |
| F | Enganche % | Percentage | Down payment % | 20% |
| G | Monto Crédito | Currency | Loan amount | $2,400,000.00 |
| H | Plazo | String | Loan term | 20 años |
| I | Ingresos Mensuales | Currency | Monthly income | $50,000.00 |
| J | Banco | String | Banks (comma-separated) | Banorte, BBVA |
| K | Producto | String | Products (comma-separated) | Hipoteca Fuerte, Hipoteca BBVA |
| L | Tasa Anual % | Percentage | Annual rate | 10.50% |
| M | CAT % | Percentage | CAT percentage | 12.20% |
| N | Pago Mensual | Currency | Monthly payment | $24,405.81 |
| O | Costo Total | Currency | Total cost | $6,323,296.40 |

**Data Flow:**

1. **Initial Search (POST /api/registro-inicial):**
   - Creates new row
   - Fills columns A-I
   - Leaves J-O blank

2. **PDF Download (POST /api/registro):**
   - Finds existing row by email (column B)
   - Updates columns J-K by appending new values
   - Example: `"Banorte"` → `"Banorte, BBVA"`

### Example Data

**After Initial Search:**
```
A: 06/10/2025 12:00:00
B: usuario@example.com
C: CDMX
D: Benito Juárez
E: $3,000,000.00
F: 20%
G: $2,400,000.00
H: 20 años
I: $50,000.00
J: (blank)
K: (blank)
L-O: (blank)
```

**After First PDF Download:**
```
J: Banorte
K: Hipoteca Fuerte
```

**After Second PDF Download:**
```
J: Banorte, BBVA
K: Hipoteca Fuerte, Hipoteca BBVA
```

---

## Environment Configuration

### Create .env.local File

In your project root, create `.env.local`:

```env
# Google Sheets Configuration
GOOGLE_SHEET_ID=1AbC...XyZ
GOOGLE_SHEET_NAME=Hoja1
```

### Get Your Spreadsheet ID

From your Google Sheets URL:
```
https://docs.google.com/spreadsheets/d/1AbC...XyZ/edit#gid=0
                                        ^^^^^^^^^^
                                        This is your ID
```

### Verify File Structure

```
project/
├── config/
│   └── google-credentials.json  ✅ Service account key
├── .env.local                   ✅ Environment variables
├── src/
│   └── lib/
│       └── googleSheets.ts      ✅ Google Sheets integration
└── .gitignore                   ✅ Contains config/ and .env.local
```

---

## Testing the Connection

### Test Script

Create `test-google-sheets.js`:

```javascript
const { google } = require('googleapis');
const path = require('path');

async function testConnection() {
  try {
    // Load credentials
    const auth = new google.auth.GoogleAuth({
      keyFile: path.join(__dirname, 'config', 'google-credentials.json'),
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;

    // Test read
    console.log('Testing connection to Google Sheets...');
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Hoja1!A1:S2',
    });

    console.log('✅ Connection successful!');
    console.log('Data retrieved:', response.data.values);
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
  }
}

testConnection();
```

Run test:
```bash
node test-google-sheets.js
```

### Expected Output

```
Testing connection to Google Sheets...
✅ Connection successful!
Data retrieved: [
  [ 'ID', 'Banco', 'Producto', ... ],
  [ '1', 'Banorte', 'Hipoteca Fuerte', ... ]
]
```

---

## Troubleshooting

### Error: "Unable to authenticate"

**Cause:** Invalid credentials file or wrong path

**Solution:**
1. Verify file exists: `ls config/google-credentials.json`
2. Check file permissions
3. Re-download key from Google Cloud Console

### Error: "The caller does not have permission"

**Cause:** Service account not shared with spreadsheet

**Solution:**
1. Open Google Sheet
2. Click "Share"
3. Add service account email with Editor permission
4. Verify email is correct (check Google Cloud Console)

### Error: "Unable to parse range"

**Cause:** Sheet name doesn't match GOOGLE_SHEET_NAME

**Solution:**
1. Verify sheet name in Google Sheets
2. Update .env.local: `GOOGLE_SHEET_NAME=Hoja1`
3. Sheet names are case-sensitive

### Error: "Range not found"

**Cause:** Sheet doesn't exist or is named differently

**Solution:**
1. Open spreadsheet
2. Verify sheet tab name at bottom
3. Match exactly in .env.local

### Empty Data Returned

**Cause:** No data in rows 2-100

**Solution:**
1. Add at least one product row (row 2)
2. Verify all required columns A-S are filled
3. Check for typos in column headers

---

## API Rate Limits

Google Sheets API has rate limits:

- **Read requests:** 100 per 100 seconds per user
- **Write requests:** 100 per 100 seconds per user

**For Production:**
1. Implement caching (5-minute revalidation)
2. Use Next.js ISR (Incremental Static Regeneration)
3. Monitor usage in Google Cloud Console

---

## Security Best Practices

1. **Never commit credentials:**
   ```gitignore
   config/google-credentials.json
   .env.local
   .env
   ```

2. **Use environment variables:**
   - ✅ `process.env.GOOGLE_SHEET_ID`
   - ❌ Hard-coded IDs in code

3. **Restrict service account:**
   - Only share specific spreadsheet
   - Don't grant project-wide permissions

4. **Monitor access:**
   - Check Google Cloud Console → IAM & Admin
   - Review service account activity logs

---

## Backup Strategy

1. **Automatic Backups:**
   - Google Sheets auto-saves
   - Version history available (File → Version history)

2. **Manual Backups:**
   ```bash
   # Download as CSV
   File → Download → Comma-separated values (.csv)
   ```

3. **Restore Previous Version:**
   - File → Version history → See version history
   - Select previous version → Restore

---

---

## Additional Resources

- [Google Sheets API Documentation](https://developers.google.com/sheets/api)
- [Service Account Authentication](https://cloud.google.com/docs/authentication/production)
- [Google Sheets API Node.js Quickstart](https://developers.google.com/sheets/api/quickstart/nodejs)
- [googleapis npm package](https://www.npmjs.com/package/googleapis)

---

## Summary Checklist

- [ ] Google Cloud Project created
- [ ] Google Sheets API enabled
- [ ] Service account created
- [ ] Service account key downloaded → `config/google-credentials.json`
- [ ] Spreadsheet created with "Hoja1" and "Resultados" sheets
- [ ] Service account shared with spreadsheet (Editor permission)
- [ ] Product data added (columns A-S)
- [ ] .env.local configured with GOOGLE_SHEET_ID
- [ ] Connection tested successfully
- [ ] Credentials added to .gitignore

---

**Last Updated:** October 2025
**Maintainer:** OIKY Technologies
