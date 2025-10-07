# API Documentation

## Overview

The application uses Next.js API Routes for server-side endpoints. All routes are located in `src/app/api/`.

**Note:** This is NOT Express.js - it's Next.js built-in API functionality.

---

## Endpoints

### GET /api/productos

**File:** `src/app/api/productos/route.ts`

**Purpose:** Fetch mortgage products from Google Sheets

**Authentication:** None required

**Request:**
```http
GET /api/productos HTTP/1.1
Host: localhost:3000
```

**Response:**

```json
HTTP/1.1 200 OK
Content-Type: application/json

[
  {
    "banco": "Banorte",
    "producto": "Hipoteca Fuerte Banorte",
    "annualRate": 10.5,
    "maxAnnualRate": 12.5,
    "refRate": 11.5,
    "cat": 12.2,
    "lifeInsurance": 0.0006,
    "damageInsurance": 0.00028,
    "openingCommission": 1.0,
    "appraisalPercentage": 0.0,
    "financesUpTo": 90,
    "fuente": "https://www.banorte.com/...",
    "isBank": true
  },
  {
    "banco": "BBVA",
    "producto": "Hipoteca BBVA",
    "annualRate": 9.8,
    "maxAnnualRate": 11.8,
    "refRate": 10.8,
    "cat": 11.5,
    "lifeInsurance": 0.0005,
    "damageInsurance": 0.00025,
    "openingCommission": 0.5,
    "appraisalPercentage": 0.0,
    "financesUpTo": 85,
    "fuente": "https://www.bbva.mx/...",
    "isBank": true
  }
  // ... more products
]
```

**Error Responses:**

```json
HTTP/1.1 500 Internal Server Error
Content-Type: application/json

{
  "error": "Error reading Google Sheet",
  "details": "..."
}
```

**Implementation Details:**

```typescript
// src/app/api/productos/route.ts
export async function GET(request: Request) {
  try {
    const products = await getProductsFromSheet();
    return NextResponse.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Error reading Google Sheet' },
      { status: 500 }
    );
  }
}
```

**Data Source:** Google Sheets API
- Sheet columns: A-S (19 columns)
- Reads rows 2-100 (skips header)
- Transforms data from Spanish column names to English object keys

---

### POST /api/registro-inicial

**File:** `src/app/api/registro-inicial/route.ts`

**Purpose:** Save initial search form submission to Google Sheets

**Authentication:** None required

**Request:**

```http
POST /api/registro-inicial HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{
  "email": "usuario@example.com",
  "phone": "5551234567",
  "state": "CDMX",
  "municipality": "Benito Juárez",
  "propertyValue": 3000000,
  "downPayment": 20,
  "termYears": 20
}
```

**Request Schema:**

```typescript
interface RegistroInicialRequest {
  email: string;          // Valid email format
  phone: string;          // 10 digits
  state: string;          // Mexican state name
  municipality: string;   // Municipality name
  propertyValue: number;  // 500000 - 20000000
  downPayment: number;    // 10 - 50 (percentage)
  termYears: number;      // 5, 10, 15, 20, 25, 30
}
```

**Response:**

```json
HTTP/1.1 200 OK
Content-Type: application/json

{
  "success": true,
  "message": "Registro guardado exitosamente"
}
```

**Error Responses:**

```json
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": "Invalid request data",
  "details": "..."
}
```

```json
HTTP/1.1 500 Internal Server Error
Content-Type: application/json

{
  "error": "Error saving registro",
  "details": "..."
}
```

**Google Sheets Row Created (Resultados sheet):**

```
Column A: 06/10/2025 12:00:00
Column B: usuario@example.com
Column C: CDMX
Column D: Benito Juárez
Column E: $3,000,000.00
Column F: 20%
Column G: $2,400,000.00
Column H: 20 años
Column I: $50,000.00
Columns J-O: (blank - filled later when user downloads PDF)
```

**Implementation:**

```typescript
// src/app/api/registro-inicial/route.ts
export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Authenticate with Google Sheets API
    const auth = new google.auth.GoogleAuth({
      keyFile: credentialsPath,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    // Prepare row data for "Resultados" sheet
    const rowData = [
      timestamp,                      // A: Fecha y Hora
      email,                          // B: Email
      state,                          // C: Estado
      municipality,                   // D: Municipio
      formatCurrency(propertyValue),  // E: Valor Vivienda
      formatPercentage(downPayment),  // F: Enganche %
      formatCurrency(loanAmount),     // G: Monto Crédito
      `${termYears} años`,            // H: Plazo
      formatCurrency(netIncome),      // I: Ingresos Mensuales
      '',                             // J-O: Blank (filled later)
    ];

    // Append to Google Sheets
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Resultados!A:O',
      valueInputOption: 'RAW',
      requestBody: { values: [rowData] },
    });

    return NextResponse.json({
      success: true,
      message: 'Registro guardado exitosamente'
    });
  } catch (error) {
    console.error('Error saving registro:', error);
    return NextResponse.json(
      { error: 'Error al guardar el registro' },
      { status: 500 }
    );
  }
}
```

---

### POST /api/registro

**File:** `src/app/api/registro/route.ts`

**Purpose:** Update user row with selected bank and product when PDF is downloaded

**Authentication:** None required

**Request:**

```http
POST /api/registro HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{
  "email": "usuario@example.com",
  "phone": "5551234567",
  "state": "CDMX",
  "municipality": "Benito Juárez",
  "propertyValue": 3000000,
  "downPayment": 20,
  "termYears": 20,
  "action": "pdf_download",
  "selectedBank": "Banorte",
  "selectedProduct": "Hipoteca Fuerte Banorte",
  "monthlyPayment": 25000,
  "loanAmount": 2400000
}
```

**Request Schema:**

```typescript
interface RegistroRequest {
  // User data (same as registro-inicial)
  email: string;
  phone: string;
  state: string;
  municipality: string;
  propertyValue: number;
  downPayment: number;
  loanAmount: number;
  termYears: number;
  netIncome: number;

  // PDF download specific
  bank: string;              // Selected bank name
  product: string;           // Selected product name
  annualRate: number;        // Annual interest rate
  cat: number;               // CAT percentage
  monthlyPayment: number;    // Calculated monthly payment
  totalCost: number;         // Total loan cost
}
```

**Response:**

```json
HTTP/1.1 200 OK
Content-Type: application/json

{
  "success": true,
  "message": "Registro actualizado exitosamente",
  "action": "updated"
}
```

Or if user not found:

```json
{
  "success": true,
  "message": "Registro guardado exitosamente",
  "action": "created"
}
```

**Google Sheets Update (Resultados sheet):**

**Scenario 1: User already exists (found by email)**
- Finds user row in column B (email)
- Updates column J (Banco): Appends new bank to comma-separated list
- Updates column K (Producto): Appends new product to comma-separated list

Example:
```
Before: Column J = "Banorte"
After:  Column J = "Banorte, BBVA"

Before: Column K = "Hipoteca Fuerte"
After:  Column K = "Hipoteca Fuerte, Hipoteca BBVA"
```

**Scenario 2: User not found**
- Creates new row with all user data
- Fills columns J (Banco) and K (Producto) with selected values

---

## Data Models

### MortgageProduct

Returned from `/api/productos`:

```typescript
interface MortgageProduct {
  banco: string;              // Bank name (e.g., "Banorte")
  producto: string;           // Product name
  annualRate: number;         // Minimum annual interest rate (%)
  maxAnnualRate: number;      // Maximum annual interest rate (%)
  refRate: number;            // Reference rate (%)
  cat: number;                // Annual Total Cost - CAT (%)
  lifeInsurance: number;      // Life insurance rate (decimal, e.g., 0.0006)
  damageInsurance: number;    // Damage insurance rate (decimal)
  openingCommission: number;  // Opening commission (%, e.g., 1.0)
  appraisalPercentage: number; // Appraisal cost (% of property value)
  financesUpTo: number;       // Max financing percentage (e.g., 90)
  fuente: string;             // Source URL
  isBank: boolean;            // true for banks, false for sofomes
}
```

### ResultadosRow (Google Sheets)

Stored in `Resultados` sheet with 15 columns (A-O):

```typescript
interface ResultadosRow {
  timestamp: string;          // A: Fecha y Hora (Mexico City time)
  email: string;              // B: Email
  state: string;              // C: Estado
  municipality: string;       // D: Municipio
  propertyValue: string;      // E: Valor Vivienda (formatted currency)
  downPayment: string;        // F: Enganche % (formatted percentage)
  loanAmount: string;         // G: Monto Crédito (formatted currency)
  termYears: string;          // H: Plazo (años)
  netIncome: string;          // I: Ingresos Mensuales (formatted currency)
  banks?: string;             // J: Banco (comma-separated list)
  products?: string;          // K: Producto (comma-separated list)
  annualRate?: string;        // L: Tasa Anual % (blank initially)
  cat?: string;               // M: CAT % (blank initially)
  monthlyPayment?: string;    // N: Pago Mensual (blank initially)
  totalCost?: string;         // O: Costo Total (blank initially)
}
```

**Note:** Columns J-O are filled when user downloads PDFs. Multiple downloads append to J and K.

---

## External APIs

### Google Sheets API

**Endpoint:** `https://sheets.googleapis.com/v4/spreadsheets/{spreadsheetId}/values/{range}`

**Authentication:** Service Account (OAuth 2.0)

**Credentials:** `config/google-credentials.json`

**Scopes:** `https://www.googleapis.com/auth/spreadsheets.readonly`

**Usage:**

```typescript
import { google } from 'googleapis';

const auth = new google.auth.GoogleAuth({
  keyFile: 'config/google-credentials.json',
  scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
});

const sheets = google.sheets({ version: 'v4', auth });

const response = await sheets.spreadsheets.values.get({
  spreadsheetId: process.env.GOOGLE_SHEET_ID,
  range: 'Hoja1!A2:S100',
});
```

**Rate Limits:**
- 100 requests per 100 seconds per user
- 500 requests per 100 seconds per project

---

## Data Storage Schema

### Google Sheets "Resultados" Sheet

**Purpose:** Track all user searches and PDF downloads

**Columns (A-O):**

| Column | Name | Type | Description |
|--------|------|------|-------------|
| A | Fecha y Hora | Timestamp | Mexico City timezone |
| B | Email | String | User email |
| C | Estado | String | Mexican state |
| D | Municipio | String | Municipality |
| E | Valor Vivienda | Currency | Property value (formatted) |
| F | Enganche % | Percentage | Down payment (formatted) |
| G | Monto Crédito | Currency | Loan amount (formatted) |
| H | Plazo | String | Term years (e.g., "20 años") |
| I | Ingresos Mensuales | Currency | Monthly net income |
| J | Banco | String | Bank names (comma-separated) |
| K | Producto | String | Products (comma-separated) |
| L | Tasa Anual % | Percentage | Annual rate (optional) |
| M | CAT % | Percentage | CAT percentage (optional) |
| N | Pago Mensual | Currency | Monthly payment (optional) |
| O | Costo Total | Currency | Total cost (optional) |

**Data Flow:**
1. Initial search creates row with columns A-I filled, J-O blank
2. PDF downloads update columns J-K by appending to existing values
3. One row per user email (identified by column B)

**Example Row:**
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
J: Banorte, BBVA
K: Hipoteca Fuerte, Hipoteca BBVA
L-O: (blank or optional)
```

---

## Error Handling

### Client-Side

```typescript
try {
  const response = await fetch('/api/productos');
  if (!response.ok) {
    throw new Error('Failed to fetch products');
  }
  const products = await response.json();
} catch (error) {
  console.error('Error:', error);
  // Show user-friendly error message
  setError('No se pudieron cargar los productos. Intenta de nuevo.');
}
```

### Server-Side

```typescript
export async function GET() {
  try {
    // Try to fetch data
    const data = await fetchData();
    return NextResponse.json(data);
  } catch (error) {
    // Log error for debugging
    console.error('API Error:', error);

    // Return error response
    return NextResponse.json(
      {
        error: 'Error processing request',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
```

---

## Testing

### Manual Testing

```bash
# Test productos endpoint
curl http://localhost:3000/api/productos

# Test registro-inicial endpoint
curl -X POST http://localhost:3000/api/registro-inicial \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "phone": "5551234567",
    "state": "CDMX",
    "municipality": "Benito Juárez",
    "propertyValue": 3000000,
    "downPayment": 20,
    "termYears": 20
  }'

# Test registro endpoint
curl -X POST http://localhost:3000/api/registro \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "phone": "5551234567",
    "state": "CDMX",
    "municipality": "Benito Juárez",
    "propertyValue": 3000000,
    "downPayment": 20,
    "termYears": 20,
    "action": "pdf_download",
    "selectedBank": "Banorte",
    "selectedProduct": "Hipoteca Fuerte",
    "monthlyPayment": 25000,
    "loanAmount": 2400000
  }'
```

---

**Last Updated:** October 2025
**Maintainer:** OIKY Technologies
