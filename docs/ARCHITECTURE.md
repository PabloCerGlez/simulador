# System Architecture

## Overview

The Mortgage Simulator follows a client-server architecture with Next.js 15, utilizing the App Router pattern for server-side rendering and API routes.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT SIDE                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐      ┌──────────────────┐                    │
│  │ SearchForm   │─────▶│ MortgageResults  │                    │
│  │              │      │ Table            │                    │
│  └──────────────┘      └──────────────────┘                    │
│         │                      │                                │
│         │                      │                                │
│         ▼                      ▼                                │
│  ┌──────────────────────────────────────┐                      │
│  │   AmortizationTableModal             │                      │
│  │   (with PDF generation)              │                      │
│  └──────────────────────────────────────┘                      │
│                                                                  │
└──────────────────────┬───────────────────────────────────────┬──┘
                       │                                       │
                       │ HTTP Requests                         │
                       ▼                                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                         SERVER SIDE                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐     │
│  │ GET /api/    │    │ POST /api/   │    │ POST /api/   │     │
│  │ productos    │    │ registro-    │    │ registro     │     │
│  │              │    │ inicial      │    │              │     │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘     │
│         │                   │                    │              │
│         ▼                   ▼                    ▼              │
│  ┌──────────────────────────────────────────────────┐          │
│  │         Google Sheets API                         │          │
│  │  - Read products from Sheet 1                     │          │
│  │  - Write user events to Resultados sheet          │          │
│  └──────────────────────────────────────────────────┘          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                       │                                       │
                       ▼                                       ▼
              ┌──────────────────────────────────────────┐
              │         Google Sheets                 │
              │  - Sheet 1: Product Data (read)       │
              │  - Resultados: User Events (write)    │
              └──────────────────────────────────────────┘
```

## Data Flow

### 1. Initial Page Load

```
User navigates to homepage
    ↓
Next.js renders page.tsx (Server-Side)
    ↓
HTML sent to browser
    ↓
React hydrates SearchForm component
    ↓
SearchForm fetches estados-municipios.json (client-side)
    ↓
User sees form ready for input
```

### 2. Product Search Flow

```
User fills out form and clicks "Comparar Opciones"
    ↓
Form validation (react-hook-form + zod)
    ↓
POST /api/registro-inicial
    │
    ├─▶ Writes to Google Sheets "Resultados" sheet:
    │     timestamp, email, state, municipality,
    │     propertyValue, downPayment, loanAmount,
    │     termYears, netIncome
    │     (Columns J-O left blank for later updates)
    │
    ↓
GET /api/productos
    │
    ├─▶ Authenticates with Google Sheets API
    ├─▶ Fetches rows from configured sheet (A2:S100)
    ├─▶ Parses and transforms data
    └─▶ Returns array of MortgageProduct objects
    ↓
Client receives products
    ↓
MortgageResultsTable renders
    ↓
For each product, calculate:
    - Loan amount = propertyValue - downPayment
    - Monthly payment = base payment + insurance
    - Total cost = (monthly × months) + one-time costs
    ↓
Display sorted, filterable table
```

### 3. Amortization View Flow

```
User clicks "Ver Tabla" on a product
    ↓
AmortizationTableModal opens
    ↓
Client-side calculations:
    ├─▶ generateAmortizationTable()
    │     └─▶ Calculates 240+ rows (for 20-year loan)
    │          - Month-by-month breakdown
    │          - Principal, interest, insurance per month
    │          - Remaining balance
    │
    ├─▶ calculateOneTimeCosts()
    │     └─▶ Opening commission (with VAT)
    │          Notary fees (6% of property value)
    │          Appraisal (from Excel or $5,000 default)
    │          First month insurance
    │
    └─▶ calculateAmortizationSummary()
          └─▶ Total paid
               Total principal
               Total interest
               Total insurance
    ↓
Display detailed modal with all data
```

### 4. PDF Download Flow

```
User clicks "Descargar PDF"
    ↓
POST /api/registro
    │
    ├─▶ Updates Google Sheets "Resultados" sheet:
    │     - Finds user row by email
    │     - Updates columns J (Banco) and K (Producto)
    │     - Appends new banks/products to existing list
    │     - Creates new row if user not found
    │
    ↓
Client-side PDF generation (jsPDF)
    ├─▶ Creates document with branding
    ├─▶ Adds user information
    ├─▶ Adds loan summary
    ├─▶ Adds one-time costs breakdown
    ├─▶ Adds amortization table (paginated)
    └─▶ Triggers browser download
```

## Component Hierarchy

```
page.tsx (Server Component)
  │
  └─▶ MortgageSimulatorPage (Client Component)
       │
       ├─▶ SearchForm
       │    ├─▶ CustomSlider (property value)
       │    ├─▶ CustomSlider (down payment)
       │    ├─▶ TextField (name, email, phone)
       │    ├─▶ Select (state, municipality, term)
       │    └─▶ Checkbox (terms acceptance)
       │         └─▶ Dialog (Terms & Conditions Modal)
       │              ├─▶ Disclaimer section
       │              └─▶ Privacy Notice section
       │
       └─▶ MortgageResultsTable
            ├─▶ Table (sortable, filterable)
            │    ├─▶ TableHead (sortable columns)
            │    └─▶ TableBody
            │         └─▶ TableRow (per product)
            │              └─▶ Button "Ver Tabla"
            │
            └─▶ AmortizationTableModal
                 ├─▶ Summary Cards
                 ├─▶ One-Time Costs Grid
                 ├─▶ Loan Totals Grid
                 ├─▶ Amortization Table
                 └─▶ Download PDF Button
```

## State Management

### Form State
- **Library:** react-hook-form
- **Validation:** zod schema
- **Location:** SearchForm component
- **Data:** User inputs (property value, down payment, contact info, etc.)

### Application State
- **Library:** React useState hooks
- **Location:** MortgageSimulatorPage
- **Data:**
  - `products`: Array of mortgage products from API
  - `isLoading`: Loading state for API calls
  - `searchData`: Submitted form data

### Derived State
- **Calculations:** Performed on-the-fly in components
- **No global state management needed** (Redux, Zustand, etc.)

## API Layer

### Endpoints

#### `GET /api/productos`
**File:** `src/app/api/productos/route.ts`

**Purpose:** Fetch mortgage products from Google Sheets

**Flow:**
1. Authenticate with Google API using service account
2. Read sheet data (columns A-S, rows 2-100)
3. Parse and transform data
4. Return JSON array

**Response Schema:**
```typescript
MortgageProduct[] = [
  {
    banco: string,
    producto: string,
    annualRate: number,
    maxAnnualRate: number,
    refRate: number,
    cat: number,
    lifeInsurance: number,      // decimal (0.0006 = 0.6 ppm)
    damageInsurance: number,    // decimal (0.00028 = 0.28 ppm)
    openingCommission: number,  // percentage (1.0 = 1%)
    appraisalPercentage: number,
    financesUpTo: number,
    fuente: string,
    isBank: boolean
  }
]
```

#### `POST /api/registro-inicial`
**File:** `src/app/api/registro-inicial/route.ts`

**Purpose:** Save initial search event

**Request Body:**
```typescript
{
  email: string,
  phone: string,
  state: string,
  municipality: string,
  propertyValue: number,
  downPayment: number,
  termYears: number
}
```

**Response:**
```typescript
{ success: true, message: string }
```

#### `POST /api/registro`
**File:** `src/app/api/registro/route.ts`

**Purpose:** Save PDF download event

**Request Body:**
```typescript
{
  email: string,
  phone: string,
  state: string,
  municipality: string,
  propertyValue: number,
  downPayment: number,
  termYears: number,
  action: 'pdf_download',
  selectedBank: string,
  selectedProduct: string,
  monthlyPayment: number,
  loanAmount: number
}
```

## Data Sources

### Google Sheets
- **Purpose:** Single source of truth for ALL data (products and user events)
- **Sheets:**
  - **Sheet 1 (Product Data):** Mortgage products with 19 columns (A-S) - READ operations
  - **Resultados Sheet (User Events):** User searches and PDF downloads - WRITE/UPDATE operations
- **Update Frequency:** Real-time (fetched on each search)
- **Access:** Google Service Account with read/write permissions
- **Schema:** See GOOGLE_SHEETS.md for detailed column structure

### Local JSON
- **File:** `public/estados-municipios.json`
- **Purpose:** Mexican states and municipalities data
- **Access:** Static file fetch from client
- **Note:** This is the ONLY local data file - everything else is in Google Sheets

## Security Considerations

### Sensitive Data
- **Google credentials:** Stored in `config/google-credentials.json` (not in repo)
- **Google Sheet ID:** Environment variable (not in repo)
- **Google Sheet Name:** Environment variable

### API Protection
- **No authentication required** (public application)
- **Rate limiting:** Not implemented (consider adding for production)
- **CORS:** Default Next.js settings (same-origin)

### Data Privacy
- **User data:** Stored in Google Sheets "Resultados" sheet with timestamp
- **No passwords:** Simple contact information only (email, phone, location)
- **GDPR/LFPDPPP:** Privacy notice displayed in Terms and Conditions modal
- **Data retention:** Managed via Google Sheets (manual cleanup)

## Performance Optimizations

### Client-Side
- **Memo hooks:** Used in calculations to prevent re-renders
- **Lazy loading:** Amortization modal only renders when opened
- **PDF generation:** Async, doesn't block UI

### Server-Side
- **Next.js caching:** Default caching for static assets
- **Google Sheets:** Fetched fresh on each request with 5-minute revalidation
- **Google API connection:** Uses service account with automatic token refresh

### Potential Improvements
- Add React Query for data caching
- Implement ISR (Incremental Static Regeneration) for products
- Add loading skeletons
- Virtualize long amortization tables

## Error Handling

### Client-Side
- Form validation errors (zod)
- API call failures (try-catch with user-friendly messages)
- PDF generation errors (console error, user notification)

### Server-Side
- Google Sheets API errors (logged, returns 500 error response)
- Google authentication errors (logged, returns error response)
- Invalid request data (logged, returns 500 error response)

## Deployment Considerations

### Environment Setup
1. Configure environment variables (GOOGLE_SHEET_ID, GOOGLE_SHEET_NAME)
2. Set up Google Service Account with Sheets API access
3. Create Google Sheets with proper structure (see GOOGLE_SHEETS.md)
4. Upload google-credentials.json to hosting platform
5. Deploy to Vercel/hosting platform

### Build Process
```bash
npm run build
```
Generates optimized production build in `.next/`

### Required Services
- **Hosting:** Vercel, AWS, or any Node.js host that supports Next.js
- **Google Cloud Project:** For Google Sheets API access (requires service account)
- **Google Sheets:** Spreadsheet with proper structure for products and results
- **No database required:** All data stored in Google Sheets

---

**Last Updated:** October 2025
**Maintainer:** OIKY Technologies
