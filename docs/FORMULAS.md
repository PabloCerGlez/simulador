# Mortgage Calculation Formulas

## Overview

This document explains all mathematical formulas used in the Mortgage Simulator. All calculations follow Mexican banking standards and regulations.

---

## Table of Contents

1. [Monthly Payment Calculation](#monthly-payment-calculation)
2. [Insurance Calculations](#insurance-calculations)
3. [Initial Costs](#initial-costs)
4. [Amortization Table](#amortization-table)
5. [Total Cost Calculation](#total-cost-calculation)
6. [CAT (Costo Anual Total)](#cat-costo-anual-total)

---

## Monthly Payment Calculation

### French Amortization System

Mexican mortgages use the **French amortization system** (sistema francés), where monthly payments remain constant throughout the loan term.

**Formula:**

```
MonthlyPayment = (LoanAmount × MonthlyRate) / (1 - (1 + MonthlyRate)^(-TermMonths))
```

**Where:**
- `LoanAmount` = Property value - Down payment (in MXN)
- `MonthlyRate` = Annual interest rate / 12 / 100
- `TermMonths` = Loan term in months (years × 12)

**Example:**

```javascript
LoanAmount = $2,400,000 MXN
AnnualRate = 10.5%
TermYears = 20 (240 months)

MonthlyRate = 10.5 / 12 / 100 = 0.00875

MonthlyPayment = (2,400,000 × 0.00875) / (1 - (1 + 0.00875)^(-240))
               = 21,000 / (1 - 0.1395)
               = 21,000 / 0.8605
               = $24,405.81 MXN
```

**Code Reference:**
`src/lib/calculations.ts:205-249` - `calculateMexicanMortgagePayment()`

---

## Insurance Calculations

Mexican mortgages require two types of insurance calculated **monthly on the remaining balance**:

### Life Insurance (Seguro de Vida)

**Formula:**

```
LifeInsurance = RemainingBalance × LifeInsuranceRate
```

**Where:**
- `RemainingBalance` = Loan balance at beginning of month
- `LifeInsuranceRate` = Monthly rate in decimal (from Excel, in ppm)

**Example from Excel:**

```
Excel column I (Vida_ppm): 0.6
Conversion: 0.6 ppm = 0.6 / 1000 = 0.0006 decimal

Month 1:
RemainingBalance = $2,400,000
LifeInsurance = 2,400,000 × 0.0006 = $1,440 MXN

Month 120 (middle of loan):
RemainingBalance = $1,200,000
LifeInsurance = 1,200,000 × 0.0006 = $720 MXN
```

### Damage Insurance (Seguro de Daños)

**Formula:**

```
DamageInsurance = RemainingBalance × DamageInsuranceRate
```

**Example from Excel:**

```
Excel column J (Danos_ppm): 0.28
Conversion: 0.28 ppm = 0.28 / 1000 = 0.00028 decimal

Month 1:
RemainingBalance = $2,400,000
DamageInsurance = 2,400,000 × 0.00028 = $672 MXN
```

### Total Monthly Insurance

```
TotalInsurance = LifeInsurance + DamageInsurance
```

**Important Note:**
Insurance for Month 1 goes to **initial costs** (disbursement), not to the first monthly payment. This avoids double-charging the user.

**Code Reference:**
`src/lib/amortization.ts:31-107` - `calculateAmortizationTable()`

---

## Initial Costs

One-time costs paid at loan origination:

### Opening Commission (Comisión por Apertura)

**Formula:**

```
OpeningCommission = LoanAmount × (OpeningCommissionRate / 100)
OpeningCommissionWithVAT = OpeningCommission × 1.16
```

**Where:**
- `OpeningCommissionRate` = Percentage from Excel column K (e.g., 1.0 = 1%)
- `VAT (IVA)` = 16% in Mexico

**Example:**

```
LoanAmount = $2,400,000
OpeningCommissionRate = 1.0% (from Excel)

OpeningCommission = 2,400,000 × 0.01 = $24,000
OpeningCommissionWithVAT = 24,000 × 1.16 = $27,840
```

### Notary Fees (Gastos Notariales)

**Formula:**

```
NotaryFees = PropertyValue × 0.06
```

Standard notary fees in Mexico are approximately **6% of property value**.

**Example:**

```
PropertyValue = $3,000,000
NotaryFees = 3,000,000 × 0.06 = $180,000
```

### Appraisal (Avalúo)

**Formula:**

```
If Excel column N (Avaluo_%) has value:
    Appraisal = PropertyValue × (AppraisalPercentage / 100)
Else:
    Appraisal = $5,000 (fixed default)
```

**Example:**

```
PropertyValue = $3,000,000
AppraisalPercentage = 0.15% (from Excel column N)

Appraisal = 3,000,000 × 0.0015 = $4,500

If no value in Excel:
Appraisal = $5,000 (default)
```

### First Month Insurance

Insurance for the first month goes to initial costs:

```
FirstMonthInsurance = LoanAmount × (LifeInsuranceRate + DamageInsuranceRate)
```

**Example:**

```
LoanAmount = $2,400,000
LifeInsuranceRate = 0.0006
DamageInsuranceRate = 0.00028

FirstMonthInsurance = 2,400,000 × (0.0006 + 0.00028)
                     = 2,400,000 × 0.00088
                     = $2,112
```

### Total Initial Costs

```
TotalInitialCosts = OpeningCommissionWithVAT + NotaryFees + Appraisal + FirstMonthInsurance
```

**Example:**

```
TotalInitialCosts = $27,840 + $180,000 + $5,000 + $2,112
                  = $214,952
```

**Code Reference:**
`src/lib/calculations.ts:252-291` - `calculateInitialCosts()`

---

## Amortization Table

The amortization table shows month-by-month breakdown of each payment.

### Monthly Breakdown

For each month (period `p` from 1 to `n`):

**1. Initial Balance:**
```
InitialBalance[p] = RemainingBalance[p-1]
```

**2. Interest Payment:**
```
InterestPayment[p] = InitialBalance[p] × MonthlyRate
```

**3. Principal Payment:**
```
PrincipalPayment[p] = MonthlyPayment - InterestPayment[p]
```

**4. Insurance Payments:**
```
LifeInsurance[p] = InitialBalance[p] × LifeInsuranceRate
DamageInsurance[p] = InitialBalance[p] × DamageInsuranceRate
TotalInsurance[p] = LifeInsurance[p] + DamageInsurance[p]
```

**5. Total Payment:**
```
If p == 1:
    TotalPayment[1] = MonthlyPayment  (insurance goes to initial costs)
Else:
    TotalPayment[p] = MonthlyPayment + TotalInsurance[p]
```

**6. Remaining Balance:**
```
RemainingBalance[p] = InitialBalance[p] - PrincipalPayment[p]
```

### Example Month-by-Month

**Month 1:**
```
InitialBalance = $2,400,000
InterestPayment = 2,400,000 × 0.00875 = $21,000
PrincipalPayment = 24,405.81 - 21,000 = $3,405.81
LifeInsurance = 2,400,000 × 0.0006 = $1,440 (to initial costs)
DamageInsurance = 2,400,000 × 0.00028 = $672 (to initial costs)
TotalPayment = $24,405.81 (no insurance added)
RemainingBalance = 2,400,000 - 3,405.81 = $2,396,594.19
```

**Month 2:**
```
InitialBalance = $2,396,594.19
InterestPayment = 2,396,594.19 × 0.00875 = $20,970.20
PrincipalPayment = 24,405.81 - 20,970.20 = $3,435.61
LifeInsurance = 2,396,594.19 × 0.0006 = $1,437.96
DamageInsurance = 2,396,594.19 × 0.00028 = $671.05
TotalPayment = 24,405.81 + 1,437.96 + 671.05 = $26,514.82
RemainingBalance = 2,396,594.19 - 3,435.61 = $2,393,158.58
```

**Month 240 (last month):**
```
InitialBalance ≈ $24,200
InterestPayment ≈ $211.75
PrincipalPayment ≈ $24,194.06
LifeInsurance ≈ $14.52
DamageInsurance ≈ $6.78
TotalPayment ≈ $24,627.11
RemainingBalance = $0
```

**Code Reference:**
`src/lib/amortization.ts:31-107` - `calculateAmortizationTable()`

---

## Total Cost Calculation

### Total Paid Over Loan Lifetime

```
TotalPaid = MonthlyPayment × TermMonths + TotalInsurance
```

**Where:**
- `MonthlyPayment` = Base payment (principal + interest)
- `TermMonths` = Loan term in months
- `TotalInsurance` = Sum of all insurance payments (months 2-240)

**Example:**

```
MonthlyPayment = $24,405.81
TermMonths = 240
AverageMonthlyInsurance = $1,050 (average over loan lifetime)
TotalInsurance = $1,050 × 239 months = $250,950

TotalPaid = (24,405.81 × 240) + 250,950
          = $5,857,394.40 + $250,950
          = $6,108,344.40
```

### Total Interest

```
TotalInterest = TotalPaid - LoanAmount - TotalInsurance
```

**Example:**

```
TotalInterest = 6,108,344.40 - 2,400,000 - 250,950
              = $3,457,394.40
```

### Total Cost (Including Initial Costs)

```
TotalCost = TotalPaid + TotalInitialCosts
```

**Example:**

```
TotalCost = $6,108,344.40 + $214,952
          = $6,323,296.40
```

**Code Reference:**
`src/lib/calculations.ts:294-321` - `calculateTotalMortgageCost()`

---

## CAT (Costo Anual Total)

### What is CAT?

**CAT** (Costo Anual Total / Total Annual Cost) is a **Mexican banking standard** that represents the **true total cost** of a loan as an annual percentage.

CAT includes:
- ✅ Interest rate
- ✅ Opening commissions
- ✅ Insurance (life + damage)
- ✅ Monthly administration fees (if any)
- ✅ All other charges

**Formula (Simplified):**

CAT is provided directly from the bank (Excel column H) because it's a complex calculation that includes all costs.

```
MonthlyRateFromCAT = (1 + CAT/100)^(1/12) - 1
```

**Example:**

```
CAT = 12.2%

MonthlyRateFromCAT = (1 + 0.122)^(1/12) - 1
                    = (1.122)^(0.0833) - 1
                    = 1.00962 - 1
                    = 0.00962 (0.962% monthly)
```

### Why CAT is Important

CAT allows **apples-to-apples comparison** between products:

| Bank | Interest Rate | CAT | Winner |
|------|--------------|-----|--------|
| Bank A | 10.5% | 12.2% | ❌ |
| Bank B | 11.0% | 11.8% | ✅ Better deal |

Even though Bank B has a higher interest rate, its lower CAT means lower total cost.

**Code Reference:**
`src/lib/calculations.ts:119-129` - `calculateMonthlyRateFromCAT()`

---

## Summary of Key Functions

| Function | File | Purpose |
|----------|------|---------|
| `calculateMexicanMortgagePayment()` | calculations.ts:205 | Main payment calculation with insurance |
| `calculateAmortizationTable()` | amortization.ts:31 | Generate month-by-month table |
| `calculateInitialCosts()` | calculations.ts:252 | Opening commission, notary, appraisal |
| `calculateTotalMortgageCost()` | calculations.ts:294 | Total cost over loan lifetime |
| `calculateMonthlyRateFromCAT()` | calculations.ts:119 | Convert CAT to monthly rate |

---

## Data Sources

### Excel Column Mapping

These values come from Google Sheets:

| Excel Column | Variable | Example | Conversion |
|--------------|----------|---------|------------|
| E | Tasa_min_% | 10.5 | Used as-is (%) |
| I | Vida_ppm | 0.6 | 0.6 / 1000 = 0.0006 |
| J | Danos_ppm | 0.28 | 0.28 / 1000 = 0.00028 |
| K | Apertura_% | 1.0 | Used as-is (%) |
| N | Avaluo_% | 0.15 | Used as-is (%) |
| H | CAT_ref | 12.2 | Used as-is (%) |

---

## Validation and Edge Cases

### Zero Interest Rate

If `annualRate = 0`:

```javascript
monthlyPayment = loanAmount / termMonths
```

### Infinity Check

If calculation results in `Infinity` or `NaN`:

```javascript
if (!isFinite(monthlyPayment)) {
  return loanAmount / termMonths; // Simple division
}
```

### Last Month Adjustment

The final payment is adjusted to ensure remaining balance = 0:

```javascript
if (period === termMonths) {
  remainingBalance = 0;
}
```

---

## Testing Examples

### Test Case 1: Standard Mortgage

```javascript
propertyValue: $3,000,000
downPayment: 20% ($600,000)
loanAmount: $2,400,000
termYears: 20 (240 months)
annualRate: 10.5%
lifeInsurance: 0.0006
damageInsurance: 0.00028

Expected Results:
- MonthlyPayment: ~$24,405.81
- FirstMonthInsurance: ~$2,112
- TotalInitialCosts: ~$214,952
- TotalCost: ~$6,323,296
```

### Test Case 2: High Down Payment

```javascript
propertyValue: $3,000,000
downPayment: 50% ($1,500,000)
loanAmount: $1,500,000
termYears: 15 (180 months)
annualRate: 9.8%

Expected Results:
- Lower monthly payment due to lower principal
- Lower total cost due to shorter term
```

---

## References

- **Código de Conducta (Conduct Code) - CONDUSEF:** Mexican banking regulations
- **Circular Única de Bancos - CNBV:** Mexican banking commission rules
- **NOM-143-SCFI-2017:** Official Mexican standard for mortgage cost disclosure

---

**Last Updated:** October 2025
**Maintainer:** OIKY Technologies
