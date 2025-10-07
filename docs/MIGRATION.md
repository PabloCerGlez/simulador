# Migration Guide

## Overview

This codebase is designed to be **framework-agnostic** for easy migration to other React frameworks or backend systems. This guide shows you exactly what can be reused and what needs adaptation.

---

## What's 100% Reusable

### ✅ All React Components
**Location:** `src/components/`

All components are pure React with Material-UI. No Next.js specific code.

```
src/components/
├── mortgage/
│   ├── SearchForm.tsx                ✅ 100% reusable
│   ├── MortgageResultsTable.tsx      ✅ 100% reusable
│   └── AmortizationTableModal.tsx    ✅ 100% reusable
└── ui/
    ├── CustomSlider.tsx              ✅ 100% reusable
    ├── InfoTooltip.tsx               ✅ 100% reusable
    └── FormulasModal.tsx             ✅ 100% reusable
```

**Dependencies:**
- React 19 (or React 18)
- Material-UI v6 (or v5)
- react-hook-form
- zod

---

### ✅ All Utility Functions
**Location:** `src/lib/`

All utilities are pure TypeScript functions with no framework dependencies.

```
src/lib/
├── calculations.ts      ✅ 100% reusable (pure math functions)
├── amortization.ts      ✅ 100% reusable (business logic)
├── pdfGenerator.ts      ✅ 100% reusable (client-side jsPDF)
└── googleSheets.ts      ⚠️  Needs server environment (Node.js)
```

**Client-Side Utilities (no changes needed):**
- `calculations.ts`
- `amortization.ts`
- `pdfGenerator.ts`

**Server-Side Utilities (need API adaptation):**
- `googleSheets.ts` - Works anywhere with Node.js (100% reusable)

---

### ✅ All Type Definitions
**Location:** `src/types/`

```
src/types/
└── mortgage.ts          ✅ 100% reusable
```

TypeScript types work everywhere.

---

### ✅ Static Assets
**Location:** `public/`

```
public/
├── estados-municipios.json    ✅ Reusable (static JSON file)
└── banks/                     ✅ Reusable (SVG images)
    ├── banorte.svg
    ├── bbva.svg
    └── ...
```

---

## What Needs Adaptation

### ⚠️ API Routes
**Current:** Next.js API Routes (`src/app/api/`)
- **NOT Express.js** - these are Next.js built-in API routes
- Handle server-side logic using Next.js Route Handlers
- Interact with Google Sheets API for data

**What Needs Adaptation:**
- API route structure (file-based routing → framework routing)
- Request/Response handling (NextRequest/NextResponse → framework equivalents)
- Google Sheets integration logic is 100% reusable

---

## Migration Examples

### To Express.js

#### 1. Copy Reusable Code
```bash
cp -r src/components new-project/src/components
cp -r src/lib new-project/src/lib
cp -r src/types new-project/src/types
cp -r public new-project/public
```

#### 2. Adapt API Routes

**Next.js API Route (current):**
```typescript
// src/app/api/productos/route.ts
// NOTE: This is NOT Express - it's Next.js Route Handler
import { NextResponse } from 'next/server';
import { getProductsFromSheet } from '@/lib/googleSheets';

export async function GET(request: Request) {
  const products = await getProductsFromSheet();
  return NextResponse.json(products);
}
```

**Express.js (new backend):**
```javascript
// server/routes/productos.js
import express from 'express';
import { getProductsFromSheet } from '../lib/googleSheets.js';

const router = express.Router();

router.get('/productos', async (req, res) => {
  try {
    const products = await getProductsFromSheet();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching products' });
  }
});

export default router;
```

**Key Changes:**
- ✅ `getProductsFromSheet()` function is 100% reusable (no changes)
- ⚠️ Replace `NextResponse.json()` with `res.json()`
- ⚠️ Change file structure from Next.js file-based routing to Express routing

#### 3. Frontend API Calls (no changes needed)

```typescript
// Already using standard fetch, works everywhere
const response = await fetch('/api/productos');
const products = await response.json();
```

#### 4. Server Setup

```javascript
// server/index.js
import express from 'express';
import productosRouter from './routes/productos.js';
import registroRouter from './routes/registro.js';

const app = express();

app.use(express.json());
app.use('/api', productosRouter);
app.use('/api', registroRouter);

// Serve React build
app.use(express.static('build'));

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
```

---

### To Remix

#### 1. Copy Components (same as Express)

#### 2. Adapt to Remix Loaders/Actions

**Next.js API Route (current):**
```typescript
// src/app/api/productos/route.ts
// NOTE: This is a Next.js Route Handler, NOT Express
import { NextResponse } from 'next/server';
import { getProductsFromSheet } from '@/lib/googleSheets';

export async function GET() {
  return NextResponse.json(await getProductsFromSheet());
}
```

**Remix:**
```typescript
// app/routes/api.productos.ts
import { json } from "@remix-run/node";
import { getProductsFromSheet } from "~/lib/googleSheets";

export async function loader() {
  const products = await getProductsFromSheet();
  return json(products);
}
```

#### 3. Frontend API Calls

**Option A:** Keep using fetch (no changes)

**Option B:** Use Remix's `useFetcher` (recommended)
```typescript
import { useFetcher } from "@remix-run/react";

function MyComponent() {
  const fetcher = useFetcher();

  useEffect(() => {
    fetcher.load("/api/productos");
  }, []);

  const products = fetcher.data || [];
}
```

---

### To SvelteKit

#### 1. Convert Components to Svelte

**React Component:**
```typescript
// src/components/SearchForm.tsx
export function SearchForm({ onSubmit, isLoading }) {
  const [value, setValue] = useState(3000000);

  return (
    <TextField
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}
```

**Svelte Component:**
```svelte
<!-- src/components/SearchForm.svelte -->
<script lang="ts">
  let value = 3000000;
  export let onSubmit: (data: any) => void;
  export let isLoading = false;
</script>

<TextField
  bind:value={value}
/>
```

**Note:** Material-UI works with React only. For Svelte, use:
- [Svelte Material UI](https://sveltematerialui.com/)
- [Skeleton UI](https://www.skeleton.dev/)
- Or rebuild with native Svelte components

#### 2. Adapt API Routes

**Next.js:**
```typescript
// src/app/api/productos/route.ts
export async function GET() {
  return NextResponse.json(await getProductsFromSheet());
}
```

**SvelteKit:**
```typescript
// src/routes/api/productos/+server.ts
import { json } from '@sveltejs/kit';
import { getProductsFromSheet } from '$lib/googleSheets';

export async function GET() {
  const products = await getProductsFromSheet();
  return json(products);
}
```

#### 3. Utilities (100% reusable)

```typescript
// src/lib/calculations.ts - No changes needed!
// Works exactly the same in SvelteKit
```

---

### To Vue/Nuxt

#### 1. Convert Components to Vue

**React Component:**
```typescript
export function SearchForm({ onSubmit }) {
  const [value, setValue] = useState(3000000);

  return (
    <input
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}
```

**Vue Component:**
```vue
<!-- components/SearchForm.vue -->
<template>
  <v-text-field
    v-model="value"
    @input="handleInput"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{
  onSubmit: (data: any) => void;
}>();

const value = ref(3000000);
</script>
```

**Note:** Use [Vuetify](https://vuetifyjs.com/) for Material Design in Vue (similar to MUI)

#### 2. Adapt to Nuxt API Routes

**Next.js:**
```typescript
// src/app/api/productos/route.ts
export async function GET() {
  return NextResponse.json(await getProductsFromSheet());
}
```

**Nuxt:**
```typescript
// server/api/productos.ts
import { getProductsFromSheet } from '~/server/lib/googleSheets';

export default defineEventHandler(async (event) => {
  const products = await getProductsFromSheet();
  return products;
});
```

---

## Step-by-Step Migration Process

### Phase 1: Setup (Day 1)

1. **Create new project**
   ```bash
   # Express + React
   npx create-react-app my-app
   mkdir server

   # Remix
   npx create-remix@latest

   # SvelteKit
   npm create svelte@latest my-app

   # Nuxt
   npx nuxi@latest init my-app
   ```

2. **Install dependencies**
   ```bash
   npm install @mui/material @emotion/react @emotion/styled
   npm install react-hook-form zod @hookform/resolvers
   npm install jspdf
   npm install googleapis
   ```

### Phase 2: Copy Reusable Code (Day 1-2)

```bash
# Copy components
cp -r simulador/src/components new-project/src/components

# Copy utilities
cp -r simulador/src/lib new-project/src/lib

# Copy types
cp -r simulador/src/types new-project/src/types

# Copy static assets
cp -r simulador/public new-project/public

# Copy configuration files
cp simulador/config/google-credentials.json new-project/config/
```

### Phase 3: Adapt API Routes (Day 2-3)

See framework-specific examples above.

**Current Next.js API Routes (need adaptation):**
- `src/app/api/productos/route.ts` - GET products from Google Sheets
- `src/app/api/registro-inicial/route.ts` - POST initial search to Google Sheets
- `src/app/api/registro/route.ts` - POST/UPDATE PDF download to Google Sheets

**Key Point:**
- These are **Next.js Route Handlers**, NOT Express routes
- The Google Sheets logic (`getProductsFromSheet()`, etc.) is 100% reusable
- Only the route wrapper needs adaptation to your framework

### Phase 4: Update Main Page (Day 3)

**Current structure:**
```typescript
// src/app/page.tsx
export default function Page() {
  return <MortgageSimulatorPage />;
}
```

**New structure depends on your framework**, but the component usage is the same:

```typescript
import { SearchForm } from '@/components/mortgage/SearchForm';
import { MortgageResultsTable } from '@/components/mortgage/MortgageResultsTable';

function MyPage() {
  const [products, setProducts] = useState([]);

  const handleSearch = async (data) => {
    // Call your new API
    const response = await fetch('/api/productos');
    const products = await response.json();
    setProducts(products);
  };

  return (
    <>
      <SearchForm onSubmit={handleSearch} />
      <MortgageResultsTable products={products} {...} />
    </>
  );
}
```

### Phase 5: Test (Day 4)

1. Test all API endpoints
2. Test form submission
3. Test product comparison
4. Test PDF download
5. Test on mobile devices

---

## Common Pitfalls

### ❌ Don't Do This

```typescript
// Don't hardcode Next.js specific imports
import { useRouter } from 'next/navigation'; // ❌ Next.js only
```

### ✅ Do This Instead

```typescript
// Use standard React Router or framework equivalent
import { useNavigate } from 'react-router-dom'; // ✅ Works everywhere
```

---

### ❌ Don't Do This

```typescript
// Don't use Next.js Image component
import Image from 'next/image'; // ❌ Next.js only
```

### ✅ Do This Instead

```typescript
// Use regular img tags or your framework's image component
<img src="/banks/banorte.svg" alt="Banorte" /> // ✅ Works everywhere
```

---

## Environment Variables

**Current (.env.local):**
```env
GOOGLE_SHEET_ID=...
GOOGLE_SHEET_NAME=...
```

**New (depends on framework):**

**Express:** Same file, use `dotenv` package

**Remix:** `.env` file, use `process.env` in loaders

**SvelteKit:** `.env` file, use `$env/static/private`

**Nuxt:** `.env` file, use `process.env` or `useRuntimeConfig()`

---

## Data Storage

**Google Sheets Only** - No database required
- All product data comes from Google Sheets
- All user events saved to Google Sheets "Resultados" sheet
- `src/lib/googleSheets.ts` is 100% reusable in any Node.js environment
- Just ensure your framework can access Node.js server environment for Google API calls

---

## Deployment

### Current (Next.js)
- Vercel (recommended)
- AWS Amplify
- Docker + any host

### New Options

**Express:**
- AWS EC2
- Heroku
- DigitalOcean
- Docker

**Remix:**
- Vercel
- Netlify
- Fly.io

**SvelteKit:**
- Vercel
- Netlify
- Cloudflare Pages

**Nuxt:**
- Vercel
- Netlify
- AWS Amplify

---

## Estimated Migration Time

| Target Framework | Estimated Time | Difficulty |
|-----------------|----------------|------------|
| Express + React | 3-4 days | Easy |
| Remix | 2-3 days | Easy |
| SvelteKit | 5-7 days | Medium (component conversion) |
| Nuxt/Vue | 5-7 days | Medium (component conversion) |

---

## Need Help?

Contact: privacidad@oiky.mx

---

**Last Updated:** October 2025
**Maintainer:** OIKY Technologies
