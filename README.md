# Mortgage Simulator - OIKY

A comprehensive mortgage comparison and simulation platform built with Next.js 15, TypeScript, and Material-UI. This application fetches real-time mortgage product data from Google Sheets and provides detailed amortization calculations for Mexican financial institutions.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [Documentation](#documentation)
- [Migration Guide](#migration-guide)
- [Environment Variables](#environment-variables)

---

## 🎯 Overview

The Mortgage Simulator helps users compare different mortgage products from Mexican banks and financial institutions. It provides:

- **Real-time data** from Google Sheets
- **Detailed amortization tables** with month-by-month breakdowns
- **PDF generation** for download and sharing
- **Advanced filtering** by institution type and bank
- **Comprehensive cost calculations** including insurance, commissions, and fees

---

## ✨ Features

### User-Facing Features
- 🏠 Property value and down payment calculation
- 📊 Interactive comparison table with sorting
- 📈 Detailed amortization schedules
- 💰 One-time costs breakdown (opening commission, notary fees, appraisal)
- 📄 PDF export with complete loan details
- 🔍 Smart filtering (Banks vs Sofomes)
- 📱 Fully responsive design
- 🌐 Mexican states and municipalities selection

### Technical Features
- ⚡ Server-side rendering with Next.js 15
- 🔐 Google Sheets API integration (data + user tracking)
- 🎨 Material-UI components
- 📱 Mobile-first responsive design
- 🔄 Real-time data fetching
- 📦 Modular component architecture
- 🗄️ No database required - everything in Google Sheets

---

## 🛠 Tech Stack

### Frontend
- **Next.js 15.5.4** - React framework with App Router
- **React 19** - UI library
- **TypeScript 5** - Type safety
- **Material-UI (MUI) 6** - Component library
- **Emotion** - CSS-in-JS styling
- **jsPDF** - PDF generation
- **React Hook Form** - Form management
- **Zod** - Schema validation

### Backend
- **Next.js API Routes** - Server endpoints (NOT Express)
- **Google Sheets API** - Data source AND user event storage
- **googleapis** - Google API client
- **No database required** - Everything stored in Google Sheets

---

## 📁 Project Structure

```
simulador/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── page.tsx                  # Main page component
│   │   ├── layout.tsx                # Root layout
│   │   ├── globals.css               # Global styles
│   │   └── api/                      # API routes
│   │       ├── productos/route.ts    # Product fetching endpoint
│   │       ├── registro/route.ts     # User registration endpoint
│   │       └── registro-inicial/route.ts  # Initial form submission
│   │
│   ├── components/                   # React components
│   │   ├── mortgage/                 # Mortgage-specific components
│   │   │   ├── SearchForm.tsx        # Main search form
│   │   │   ├── MortgageResultsTable.tsx  # Results comparison table
│   │   │   └── AmortizationTableModal.tsx # Detailed amortization view
│   │   └── ui/                       # Reusable UI components
│   │       ├── CustomSlider.tsx      # Custom MUI slider
│   │       ├── InfoTooltip.tsx       # Tooltip component
│   │       └── FormulasModal.tsx     # Formulas explanation modal
│   │
│   ├── lib/                          # Utility libraries
│   │   ├── googleSheets.ts           # Google Sheets integration
│   │   ├── calculations.ts           # Financial calculations
│   │   ├── amortization.ts           # Amortization logic
│   │   └── pdfGenerator.ts           # PDF generation
│   │
│   └── types/                        # TypeScript definitions
│       └── mortgage.ts               # Mortgage-related types
│
├── public/                           # Static assets
│   ├── estados-municipios.json       # Mexican states & municipalities data
│   └── banks/                        # Bank logo images
│
├── config/                           # Configuration files
│   └── google-credentials.json       # Google API credentials (not in repo)
│
├── docs/                             # Documentation
│   ├── ARCHITECTURE.md               # System architecture
│   ├── COMPONENTS.md                 # Component documentation
│   ├── API.md                        # API documentation
│   └── MIGRATION.md                  # Migration guide
│
├── .env.local                        # Environment variables (not in repo)
├── package.json                      # Dependencies
├── tsconfig.json                     # TypeScript configuration
└── next.config.ts                    # Next.js configuration
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18.18.0 or higher (or Node.js 20+)
- npm or yarn
- Google Cloud Project with Sheets API enabled
- Google Sheets spreadsheet (see docs/GOOGLE_SHEETS.md)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd simulador
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Google Sheets API**
   - Create a Google Cloud Project
   - Enable Google Sheets API
   - Create a Service Account
   - Download credentials JSON
   - Place it in `config/google-credentials.json`

4. **Configure environment variables**
   Copy the example file and configure:
   ```bash
   cp .env.example .env.local
   ```

   Then edit `.env.local` with your values:
   ```env
   GOOGLE_SHEET_ID=your_actual_spreadsheet_id
   GOOGLE_SHEET_NAME=Hoja1
   ```

   **Note:** No database configuration needed - all data stored in Google Sheets!

   See **[docs/GOOGLE_SHEETS.md](docs/GOOGLE_SHEETS.md)** for detailed setup instructions.

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open the application**
   Navigate to `http://localhost:3000`

---

## ⚙️ Configuration

### Google Sheets Setup

Your Google Sheet should have the following columns (A-S):

| Column | Name | Type | Description |
|--------|------|------|-------------|
| A | ID | Number | Unique product ID |
| B | Banco | String | Bank name |
| C | Producto | String | Product name |
| D | Plazos | String | Available terms |
| E | Tasa_min_% | Number | Minimum annual rate |
| F | Tasa_max_% | Number | Maximum annual rate |
| G | Tasa_ref_% | Number | Reference rate |
| H | CAT_ref | Number | Annual Total Cost (CAT) |
| I | Vida_ppm | Number | Life insurance (ppm) |
| J | Danos_ppm | Number | Damage insurance (ppm) |
| K | Apertura | Percentage | Opening commission % |
| L | Admin_mensual | Number | Monthly admin fee |
| M | Admin_flat_mensual | Number | Flat monthly admin |
| N | Avaluo | Percentage | Appraisal % |
| O | Avaluo_flat | Number | Flat appraisal cost |
| P | Fuente | String | Source URL |
| Q | Clave | String | Product code |
| R | Banco | String | Bank classification |
| S | Financia_Hasta | Number | Max financing % |

**Example row:**
```
1, Banorte, Hipoteca Fuerte, 5-30, 10.5, 12.5, 11.5, 12.2, 0.6, 0.28, 1.00%, 0, 0, 0.00%, 0, https://..., HF001, Banorte, 90
```

---

## 📚 Documentation

All documentation files are located in the `docs/` folder. Each file serves a specific purpose:

### 🏗️ [ARCHITECTURE.md](docs/ARCHITECTURE.md)
**Purpose:** Understanding the system structure and data flow

**What you'll find:**
- Complete architecture diagrams (client-side, server-side, data flow)
- How data flows from form submission to PDF download
- Component hierarchy and relationships
- API layer explanation (Next.js Route Handlers)
- Performance optimizations and caching strategies
- Deployment considerations

**When to read:** Before making architectural changes or understanding how the app works

---

### 🧩 [COMPONENTS.md](docs/COMPONENTS.md)
**Purpose:** Component API reference and usage examples

**What you'll find:**
- Detailed documentation for each React component
- Props, state, and methods for all components
- SearchForm, MortgageResultsTable, AmortizationTableModal specs
- UI components (CustomSlider, InfoTooltip, FormulasModal)
- TypeScript interfaces and type definitions
- Usage examples with code snippets

**When to read:** When using, modifying, or creating components

---

### 🔌 [API.md](docs/API.md)
**Purpose:** API endpoints reference and data schemas

**What you'll find:**
- All API endpoints documentation
  - `GET /api/productos` - Fetch mortgage products
  - `POST /api/registro-inicial` - Save initial search
  - `POST /api/registro` - Update with PDF download
- Request/Response schemas
- Google Sheets data structure
- Error handling examples
- Testing with curl commands

**When to read:** When integrating with the API or debugging data flow

---

### 🧮 [FORMULAS.md](docs/FORMULAS.md)
**Purpose:** Mathematical formulas and calculation logic explained

**What you'll find:**
- French amortization system formula
- Monthly payment calculation (principal + interest)
- Insurance calculations (life + damage)
- Initial costs breakdown (opening commission, notary, appraisal)
- Month-by-month amortization table generation
- CAT (Total Annual Cost) explanation
- Excel column to variable mapping
- Working examples with real numbers

**When to read:** When understanding or modifying financial calculations

---

### 📊 [GOOGLE_SHEETS.md](docs/GOOGLE_SHEETS.md)
**Purpose:** Complete setup guide for Google Sheets integration

**What you'll find:**
- Step-by-step Google Cloud Project setup
- Service Account creation and authentication
- Sheet 1 structure: Product Data (columns A-S)
- Resultados sheet: User Events (columns A-O)
- Column-by-column field descriptions
- Environment variable configuration
- Connection testing scripts
- Troubleshooting common errors
- Security best practices

**When to read:** When setting up the project for the first time or configuring Google Sheets

---

### 🔄 [MIGRATION.md](docs/MIGRATION.md)
**Purpose:** Guide for migrating to other React frameworks

**What you'll find:**
- What's 100% reusable (components, utilities, types)
- What needs adaptation (API routes)
- Framework-specific migration examples:
  - Express.js + React
  - Remix
  - SvelteKit
  - Nuxt/Vue
- Step-by-step migration process
- Estimated migration time per framework

**When to read:** When planning to migrate to another framework

---

### 📋 Quick Reference

| Documentation | Use Case |
|---------------|----------|
| **ARCHITECTURE.md** | Understanding system design |
| **COMPONENTS.md** | Using/modifying React components |
| **API.md** | API integration and data schemas |
| **FORMULAS.md** | Understanding calculations |
| **GOOGLE_SHEETS.md** | Initial setup and configuration |
| **MIGRATION.md** | Moving to another framework |

**Key Architecture Points:**
- ✅ **Google Sheets only** - All data stored in 2 sheets: "Hoja1" (products) and "Resultados" (user events)
- ✅ **Next.js API Routes** - Uses Route Handlers (NOT Express)
- ✅ **100% reusable** - Components and utilities work in any React framework
- ✅ **Framework-agnostic** - Easy to migrate (see MIGRATION.md)

---

## 🔄 Migration Guide

This codebase is designed to be framework-agnostic. See [docs/MIGRATION.md](docs/MIGRATION.md) for detailed migration instructions to:
- Express.js
- Remix
- SvelteKit
- Vue/Nuxt
- Other React frameworks

**Quick Summary:**
- ✅ Components: 100% reusable
- ✅ Utilities: 100% reusable
- ⚠️ API Routes: Need framework adaptation
- ✅ Types: 100% reusable

---

## 📦 Environment Variables

```env
# Google Sheets Configuration
GOOGLE_SHEET_ID=your_google_sheet_id_here
GOOGLE_SHEET_NAME=Hoja1

# All data stored in Google Sheets:
# - Product data: Sheet "Hoja1" (columns A-S)
# - User events: Sheet "Resultados" (columns A-O)
```

For detailed Google Sheets setup, see **[docs/GOOGLE_SHEETS.md](docs/GOOGLE_SHEETS.md)**

---

## 📄 License

This project is proprietary software owned by OIKY Technologies, S.A. de C.V.

---

## 🤝 Support

For questions or issues:
- Email: privacidad@oiky.mx
- Website: https://oiky.mx

---

**Last Updated:** October 2025
**Version:** 1.0.0
**Maintained by:** OIKY Technologies
