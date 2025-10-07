# Component Documentation

## Overview

All components are built with React 19, TypeScript, and Material-UI v6. They are framework-agnostic and can be reused in any React application.

---

## Main Components

### SearchForm

**Location:** `src/components/mortgage/SearchForm.tsx`

**Purpose:** Main user input form for mortgage search parameters

#### Props

```typescript
interface SearchFormProps {
  onSubmit: (data: SearchFormData) => void;  // Callback when form is submitted
  isLoading?: boolean;                        // Shows loading state on submit button
}
```

#### State

```typescript
// Local state
const [estadosMunicipios, setEstadosMunicipios] = useState<{ [key: string]: string[] }>({});
const [municipios, setMunicipios] = useState<string[]>([]);
const [loadError, setLoadError] = useState<string | null>(null);
const [termsModalOpen, setTermsModalOpen] = useState(false);

// Form state (react-hook-form)
const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<SearchFormData>();
```

#### Key Features

1. **Property Value Slider**
   - Range: $500,000 - $20,000,000 MXN
   - Step: $100,000
   - Default: $3,000,000

2. **Down Payment Slider**
   - Range: 10% - 50%
   - Step: 1%
   - Default: 20%
   - Displays both percentage and calculated amount

3. **Loan Term Selector**
   - Options: 5, 10, 15, 20, 25, 30 years
   - Default: 20 years

4. **Location Selection**
   - State dropdown (32 Mexican states)
   - Municipality dropdown (auto-populated based on selected state)
   - Data source: `public/estados-municipios.json`

5. **Contact Information**
   - Name (text input)
   - Email (validated)
   - Phone (validated, Mexican format)

6. **Terms and Conditions**
   - Checkbox (required)
   - Clickable link opens modal
   - Modal contains:
     - Disclaimer (yellow warning box)
     - Privacy Notice (blue info box)

#### Methods

```typescript
// Load states and municipalities from JSON
useEffect(() => {
  const fetchData = async () => {
    const response = await fetch('/estados-municipios.json');
    const data = await response.json();
    setEstadosMunicipios(data);
  };
  fetchData();
}, []);

// Update municipalities when state changes
useEffect(() => {
  if (selectedState && estadosMunicipios[selectedState]) {
    setMunicipios(estadosMunicipios[selectedState]);
    setValue('municipality', ''); // Reset municipality
  }
}, [selectedState, estadosMunicipios]);
```

#### Usage Example

```tsx
import { SearchForm } from '@/components/mortgage/SearchForm';

function MyPage() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (data: SearchFormData) => {
    setIsLoading(true);
    // Make API calls, fetch products, etc.
    setIsLoading(false);
  };

  return <SearchForm onSubmit={handleSearch} isLoading={isLoading} />;
}
```

---

### MortgageResultsTable

**Location:** `src/components/mortgage/MortgageResultsTable.tsx`

**Purpose:** Display and compare mortgage products in a sortable, filterable table

#### Props

```typescript
interface MortgageResultsTableProps {
  products: MortgageProduct[];    // Array of mortgage products from API
  propertyValue: number;          // Property value in MXN
  downPayment: number;            // Down payment percentage (e.g., 20)
  loanAmount: number;             // Calculated loan amount
  termYears: number;              // Loan term in years
  searchData: SearchFormData;     // Original search form data
}
```

#### State

```typescript
const [sortField, setSortField] = useState<SortField>('monthlyPayment');
const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
const [selectedProduct, setSelectedProduct] = useState<MortgageProduct | null>(null);
const [showAmortization, setShowAmortization] = useState(false);
const [institutionFilter, setInstitutionFilter] = useState<InstitutionFilter>('all');
const [selectedBank, setSelectedBank] = useState<string>('all');
```

#### Features

1. **Sortable Columns**
   - Monthly Payment (default)
   - Total Cost
   - Annual Rate
   - CAT (Costo Anual Total)
   - Click column header to toggle sort

2. **Filtering**
   - Institution Type: All / Banks / Sofomes
   - Specific Bank: Dropdown with all unique banks

3. **Calculations Per Product**
   ```typescript
   // Monthly payment
   const monthlyPayment = calculateMexicanMortgagePayment(
     loanAmount,
     termYears * 12,
     product.annualRate,
     product.lifeInsurance,
     product.damageInsurance
   );

   // One-time costs
   const oneTimeCosts = calculateInitialCosts(
     propertyValue,
     loanAmount,
     product.openingCommission
   );

   // Total cost
   const totalCost = (monthlyPayment.totalAverage * termYears * 12) + oneTimeCosts.total;
   ```

4. **Bank Branding**
   - Each bank has a specific brand color
   - Logo displayed in table
   - Color-coded table rows on hover

#### Table Columns

| Column | Description | Sortable |
|--------|-------------|----------|
| Banco | Bank logo + name | No |
| Producto | Product name | No |
| Pago Mensual | Monthly payment (with insurance) | Yes |
| Costo Total | Total cost over loan lifetime | Yes |
| Tasa Anual | Annual interest rate | Yes |
| CAT | Annual total cost percentage | Yes |
| Acciones | "Ver Tabla" button | No |

#### Methods

```typescript
// Handle sorting
const handleSort = (field: SortField) => {
  if (sortField === field) {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  } else {
    setSortField(field);
    setSortOrder('asc');
  }
};

// Open amortization modal
const handleViewAmortization = (product: MortgageProduct) => {
  setSelectedProduct(product);
  setShowAmortization(true);
};

// Get bank brand color
const getBankColor = (bankName: string): string => {
  const bankColors: { [key: string]: string } = {
    'Banorte': '#EC0029',
    'BBVA': '#14549C',
    'HSBC': '#DB0011',
    // ... more banks
  };
  return bankColors[bankName] || '#666666';
};
```

#### Usage Example

```tsx
import { MortgageResultsTable } from '@/components/mortgage/MortgageResultsTable';

function MyPage() {
  const [products, setProducts] = useState<MortgageProduct[]>([]);
  const searchData = { /* form data */ };

  return (
    <MortgageResultsTable
      products={products}
      propertyValue={3000000}
      downPayment={20}
      loanAmount={2400000}
      termYears={20}
      searchData={searchData}
    />
  );
}
```

---

### AmortizationTableModal

**Location:** `src/components/mortgage/AmortizationTableModal.tsx`

**Purpose:** Display detailed month-by-month amortization breakdown and allow PDF download

#### Props

```typescript
interface AmortizationTableModalProps {
  open: boolean;                    // Controls modal visibility
  onClose: () => void;              // Callback when modal closes
  product: MortgageProduct | null;  // Selected mortgage product
  loanAmount: number;               // Loan amount in MXN
  termYears: number;                // Loan term in years
  propertyValue: number;            // Property value
  searchData: SearchFormData;       // Original search data (for PDF)
}
```

#### Computed Values

```typescript
// Amortization table (240 rows for 20-year loan)
const amortizationData = useMemo(() => {
  const table = calculateAmortizationTable(product, loanAmount, termYears);
  const summary = calculateAmortizationSummary(table);
  return { table, summary };
}, [product, loanAmount, termYears]);

// One-time costs
const oneTimeCosts = useMemo(() => {
  return {
    openingCommission: loanAmount * (product.openingCommission / 100),
    openingCommissionWithVAT: openingCommission * 1.16,
    notaryFees: propertyValue * 0.06,
    appraisal: product.appraisalPercentage
      ? propertyValue * (product.appraisalPercentage / 100)
      : 5000,
    firstMonthInsurance: amortizationData.table[0]?.insurancePayment || 0,
    total: /* sum of all above */
  };
}, [product, loanAmount, propertyValue, amortizationData]);
```

#### Sections

1. **Header**
   - Product name
   - Bank name
   - Close button

2. **Summary Cards** (3 cards)
   - Monto del Crédito (Loan Amount)
   - Pago Mensual Promedio (Average Monthly Payment)
   - Total a Pagar (Total to Pay)

3. **One-Time Costs Grid** (5 cards)
   - Comisión Apertura (Opening Commission + VAT)
   - Gastos Notariales (Notary Fees, 6% of property)
   - Avalúo (Appraisal)
   - Seguros Mes 1 (First Month Insurance)
   - Total Inicial (Total One-Time Costs)

4. **Loan Totals Grid** (4 cards)
   - Capital Total (Total Principal)
   - Intereses Totales (Total Interest)
   - Seguros Totales (Total Insurance)
   - CAT (Annual Total Cost)

5. **Amortization Table**
   - Columns: Mes, Pago, Capital, Interés, Seguro, Saldo
   - Scrollable (height: 400px)
   - Formatted currency values

6. **Download PDF Button**

#### Methods

```typescript
// Handle PDF download
const handleDownloadPDF = async () => {
  // 1. Save download event to database
  await fetch('/api/registro', {
    method: 'POST',
    body: JSON.stringify({
      ...searchData,
      action: 'pdf_download',
      selectedBank: product.banco,
      selectedProduct: product.producto,
      monthlyPayment: monthlyPayment.totalAverage,
      loanAmount,
    }),
  });

  // 2. Generate PDF (client-side)
  generateAmortizationPDF({
    productName: product.producto,
    bank: product.banco,
    loanAmount,
    termYears,
    annualRate: product.annualRate,
    cat: product.cat,
    monthlyPayment: monthlyPayment.totalAverage,
    // ... more data
    amortizationTable: table,
    userEmail: searchData.email,
    // ... user info
  });
};
```

#### Usage Example

```tsx
import { AmortizationTableModal } from '@/components/mortgage/AmortizationTableModal';

function MyComponent() {
  const [open, setOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<MortgageProduct | null>(null);

  return (
    <>
      <button onClick={() => setOpen(true)}>Ver Tabla</button>

      <AmortizationTableModal
        open={open}
        onClose={() => setOpen(false)}
        product={selectedProduct}
        loanAmount={2400000}
        termYears={20}
        propertyValue={3000000}
        searchData={formData}
      />
    </>
  );
}
```

---

## UI Components

### CustomSlider

**Location:** `src/components/ui/CustomSlider.tsx`

**Purpose:** Reusable styled Material-UI Slider with OIKY branding

#### Props

Extends Material-UI `SliderProps` with custom styling:
- Primary color: `#442cd4` (indigo)
- Track height: 8px
- Thumb size: 24px
- Custom hover/active states

#### Usage

```tsx
import { CustomSlider } from '@/components/ui/CustomSlider';

<CustomSlider
  value={propertyValue}
  onChange={(e, value) => setValue('propertyValue', value)}
  min={500000}
  max={20000000}
  step={100000}
/>
```

---

### InfoTooltip

**Location:** `src/components/ui/InfoTooltip.tsx`

**Purpose:** Consistent tooltip for displaying formulas and explanations

#### Props

```typescript
interface InfoTooltipProps {
  title: string;  // Tooltip content (supports long text)
}
```

#### Features
- Info icon (ℹ️)
- Gray color (#666)
- Appears on hover
- Max width: 400px
- Arrow pointer

#### Usage

```tsx
import { InfoTooltip } from '@/components/ui/InfoTooltip';

<InfoTooltip title="Fórmula: Pago = Capital × Tasa × ..." />
```

---

### FormulasModal

**Location:** `src/components/ui/FormulasModal.tsx`

**Purpose:** Display detailed formulas and calculation explanations

#### Props

```typescript
interface FormulasModalProps {
  open: boolean;
  onClose: () => void;
}
```

#### Content
- Amortization formula
- Insurance calculation
- One-time costs breakdown
- Examples with numbers

#### Usage

```tsx
import { FormulasModal } from '@/components/ui/FormulasModal';

<FormulasModal open={showFormulas} onClose={() => setShowFormulas(false)} />
```

---

## Type Definitions

All component prop types are defined in `src/types/mortgage.ts`:

```typescript
// Form data
export interface SearchFormData {
  propertyValue: number;
  downPayment: number;
  termYears: number;
  state: string;
  municipality: string;
  name: string;
  email: string;
  phone: string;
  acceptTermsAndPromotions: boolean;
}

// Mortgage product from API
export interface MortgageProduct {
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

// Amortization table row
export interface AmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  insurancePayment: number;
  remainingBalance: number;
}
```

---

**Last Updated:** October 2025
**Maintainer:** OIKY Technologies
