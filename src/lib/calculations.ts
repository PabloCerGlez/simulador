/**
 * Credit Calculation Utilities
 *
 * This module contains functions for calculating mortgage payments,
 * interest, and formatting currency values.
 */

/**
 * Calculates monthly payment for a credit
 *
 * @param amount - Loan amount in MXN
 * @param term - Loan term in months
 * @param catWithoutVat - Annual Cost Rate (CAT) as percentage
 * @returns Monthly payment amount
 */
export function calculateMonthlyPayment(
  amount: number,
  term: number,
  catWithoutVat: number
): number {
  if (catWithoutVat === 0) {
    return amount / term;
  }

  // Convert annual CAT to monthly rate
  const monthlyRate = catWithoutVat / 100 / 12;

  // Calculate monthly payment using amortization formula
  const monthlyPayment =
    (amount * (monthlyRate * Math.pow(1 + monthlyRate, term))) /
    (Math.pow(1 + monthlyRate, term) - 1);

  // Handle edge cases (NaN, Infinity)
  if (!isFinite(monthlyPayment)) {
    return amount / term;
  }

  return monthlyPayment;
}

/**
 * Calculates the total payment for a credit based on amount, term, and CAT
 *
 * @param amount - Loan amount in MXN
 * @param term - Loan term in months
 * @param catWithoutVat - Annual Cost Rate (CAT) as percentage
 * @returns Total payment amount
 */
export function calculateTotalPayment(
  amount: number,
  term: number,
  catWithoutVat: number
): number {
  const monthlyPayment = calculateMonthlyPayment(amount, term, catWithoutVat);
  return monthlyPayment * term;
}

/**
 * Calculates interest and fees based on total payment and principal
 *
 * @param totalPayment - Total amount to be paid
 * @param principal - Original loan amount
 * @returns Interest and fees amount
 */
export function calculateInterestAndFees(
  totalPayment: number,
  principal: number
): number {
  return totalPayment - principal;
}

/**
 * Formats a number as Mexican Peso currency
 *
 * @param value - Numeric value to format
 * @returns Formatted currency string (e.g., "$1,000,000.00")
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Formats a number with thousand separators
 *
 * @param value - Numeric value to format
 * @returns Formatted number string (e.g., "1,000,000")
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('es-MX').format(value);
}

/**
 * Parses a time string and returns a numeric value for sorting
 * (e.g., "15 minutos" -> 0.25, "1 hora" -> 1, "24 horas" -> 24)
 *
 * @param timeString - Time string from database
 * @returns Numeric hours value for sorting
 */
export function parseTimeToHours(timeString: string): number {
  const minutesMatch = timeString.match(/(\d+)\s*minuto/i);
  if (minutesMatch) {
    return parseInt(minutesMatch[1]) / 60;
  }

  const hoursMatch = timeString.match(/(\d+)\s*hora/i);
  if (hoursMatch) {
    return parseInt(hoursMatch[1]);
  }

  return 999; // Default high value for unknown formats
}

/**
 * Calculates the monthly rate from CAT (Costo Anual Total)
 * This is the Mexican standard for mortgage cost comparison
 *
 * @param cat - CAT as percentage (e.g., 9.82)
 * @returns Monthly rate as decimal
 */
export function calculateMonthlyRateFromCAT(cat: number): number {
  const catDecimal = cat / 100;
  // CAT ya es tasa efectiva anual, convertimos a mensual
  return Math.pow(1 + catDecimal, 1 / 12) - 1;
}

/**
 * Calculates the monthly rate from annual interest rate
 *
 * @param annualRate - Annual interest rate as percentage
 * @returns Monthly rate as decimal
 */
export function calculateMonthlyRate(annualRate: number): number {
  return annualRate / 100 / 12;
}

/**
 * Calculates amortization table for a single month
 * Used to calculate insurance on actual remaining balance
 *
 * @param remainingBalance - Remaining loan balance
 * @param monthlyRate - Monthly interest rate as decimal
 * @param regularPayment - Regular monthly payment amount
 * @returns Object with interest, principal, and new balance
 */
export function calculateMonthAmortization(
  remainingBalance: number,
  monthlyRate: number,
  regularPayment: number
): { interest: number; principal: number; newBalance: number } {
  const interest = remainingBalance * monthlyRate;
  const principal = regularPayment - interest;
  const newBalance = remainingBalance - principal;

  return {
    interest,
    principal,
    newBalance: Math.max(0, newBalance),
  };
}

/**
 * Calculates monthly payment using CAT (Mexican standard)
 * CAT already includes interest, commissions, and insurance
 *
 * @param loanAmount - Loan amount in MXN
 * @param termInMonths - Loan term in months
 * @param cat - CAT as percentage
 * @returns Monthly payment amount
 */
export function calculateMonthlyPaymentWithCAT(
  loanAmount: number,
  termInMonths: number,
  cat: number
): number {
  const monthlyRate = calculateMonthlyRateFromCAT(cat);

  // French amortization formula
  const payment =
    (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, termInMonths))) /
    (Math.pow(1 + monthlyRate, termInMonths) - 1);

  if (!isFinite(payment)) {
    return loanAmount / termInMonths;
  }

  return payment;
}

/**
 * Calculates monthly payment with separate insurance on remaining balance
 * More accurate for Mexican mortgages where insurance is calculated monthly
 *
 * @param loanAmount - Loan amount in MXN
 * @param termInMonths - Loan term in months
 * @param annualRate - Annual interest rate as percentage
 * @param lifeInsuranceRate - Monthly life insurance rate on remaining balance (e.g., 0.001)
 * @param damageInsuranceRate - Monthly damage insurance rate on remaining balance (e.g., 0.000)
 * @returns Object with payment breakdown
 */
export function calculateMexicanMortgagePayment(
  loanAmount: number,
  termInMonths: number,
  annualRate: number,
  lifeInsuranceRate: number = 0,
  damageInsuranceRate: number = 0
): {
  basePayment: number;
  firstMonthInsurance: number;
  averageMonthlyInsurance: number;
  totalFirstMonth: number;
  totalAverage: number;
} {
  const monthlyRate = calculateMonthlyRate(annualRate);

  // Calculate base payment (principal + interest only)
  const basePayment =
    (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, termInMonths))) /
    (Math.pow(1 + monthlyRate, termInMonths) - 1);

  if (!isFinite(basePayment)) {
    return {
      basePayment: loanAmount / termInMonths,
      firstMonthInsurance: 0,
      averageMonthlyInsurance: 0,
      totalFirstMonth: loanAmount / termInMonths,
      totalAverage: loanAmount / termInMonths,
    };
  }

  // Insurance on first month (on full loan amount)
  const firstMonthInsurance = loanAmount * (lifeInsuranceRate + damageInsuranceRate);

  // Average insurance (on average remaining balance)
  const averageBalance = loanAmount / 2;
  const averageMonthlyInsurance = averageBalance * (lifeInsuranceRate + damageInsuranceRate);

  return {
    basePayment,
    firstMonthInsurance,
    averageMonthlyInsurance,
    totalFirstMonth: basePayment + firstMonthInsurance,
    totalAverage: basePayment + averageMonthlyInsurance,
  };
}

/**
 * Calculates initial costs for Mexican mortgage
 *
 * @param propertyValue - Property value in MXN
 * @param loanAmount - Loan amount in MXN
 * @param openingCommissionRate - Opening commission rate as percentage (from Excel)
 * @returns Object with cost breakdown
 */
export function calculateInitialCosts(
  propertyValue: number,
  loanAmount: number,
  openingCommissionRate: number = 0
): {
  openingCommission: number;
  openingCommissionWithVAT: number;
  notaryFees: number;
  appraisal: number;
  total: number;
} {
  const IVA = 0.16;

  // Opening commission (from Excel column K "Apertura")
  const openingCommission = loanAmount * (openingCommissionRate / 100);
  const openingCommissionWithVAT = openingCommission * (1 + IVA);

  // Notary fees (6% of property value - updated from 8%)
  const notaryFees = propertyValue * 0.06;

  // Appraisal (fixed cost, average in Mexico)
  const appraisal = 5000;

  const total = openingCommissionWithVAT + notaryFees + appraisal;

  return {
    openingCommission,
    openingCommissionWithVAT,
    notaryFees,
    appraisal,
    total,
  };
}

/**
 * Calculates total cost of mortgage over its lifetime
 *
 * @param monthlyPayment - Monthly payment amount
 * @param termInMonths - Loan term in months
 * @param loanAmount - Original loan amount
 * @param initialCosts - Initial costs (opening, notary, etc.)
 * @returns Total cost breakdown
 */
export function calculateTotalMortgageCost(
  monthlyPayment: number,
  termInMonths: number,
  loanAmount: number,
  initialCosts: number = 0
): {
  totalPaid: number;
  totalInterest: number;
  totalCost: number;
} {
  const totalPaid = monthlyPayment * termInMonths;
  const totalInterest = totalPaid - loanAmount;
  const totalCost = totalPaid + initialCosts;

  return {
    totalPaid,
    totalInterest,
    totalCost,
  };
}
