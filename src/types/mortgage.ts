/**
 * Type Definitions for Mortgage Credit Simulator
 *
 * This file contains all TypeScript type definitions and Zod schemas
 * used throughout the application for type safety and validation.
 */

import { z } from 'zod';

/**
 * Search Form Schema
 * Validates the user input for searching mortgage credits
 */
export const searchFormSchema = z.object({
  /** Property value in MXN (min: 700,000, max: 10,000,000) */
  propertyValue: z.number()
    .min(700000, 'El valor mínimo es $700,000')
    .max(10000000, 'El valor máximo es $10,000,000'),

  /** Down payment percentage (min: 10%, max: 100%) */
  downPayment: z.number()
    .min(10, 'El enganche mínimo es 10%')
    .max(100, 'El enganche máximo es 100%'),

  /** Loan term in years (min: 5, max: 20) */
  term: z.number()
    .min(5, 'El plazo mínimo es 5 años')
    .max(20, 'El plazo máximo es 20 años'),

  /** User's net monthly income */
  netIncome: z.number()
    .min(2000, 'El ingreso mínimo es $2,000')
    .max(250000, 'El ingreso máximo es $250,000'),

  /** User's state/location in Mexico */
  state: z.string()
    .min(1, 'Por favor selecciona un estado'),

  /** User's municipality/city */
  municipality: z.string()
    .min(1, 'Por favor selecciona un municipio'),

  /** User's email address */
  email: z.string()
    .email('Por favor ingresa un correo válido'),

  /** User's WhatsApp number (optional) */
  whatsapp: z.string()
    .optional()
    .refine((val) => !val || /^[0-9]{10}$/.test(val), {
      message: 'El número debe tener 10 dígitos',
    }),

  /** User accepts terms and wants to receive promotions */
  acceptTermsAndPromotions: z.boolean()
    .refine(val => val === true, 'Debes aceptar los términos y condiciones'),
}).refine((data) => {
  // Si hay estado, debe haber municipio
  if (data.state && !data.municipality) {
    return false;
  }
  return true;
}, {
  message: 'Por favor selecciona un municipio',
  path: ['municipality'],
});

/** TypeScript type inferred from the Zod schema */
export type SearchFormData = z.infer<typeof searchFormSchema>;

/**
 * Mortgage Credit Record
 * Represents a single mortgage credit product from the database
 */
export interface MortgageCredit {
  id: number;
  bank: string;
  product: string;
  basePaymentTotal: number;
  baseInterest: number;
  disbursementTime: string;
  catWithoutVat: number;
  minAmount: number;
  maxAmount: number;
  minTerm: number;
  maxTerm: number;
  availableStates: string;
  paymentMethods: string;
  logo?: string | null;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Calculated Credit Result
 * Represents a credit option with calculated values based on user input
 */
export interface CreditResult {
  id: number;
  bank: string;
  product: string;
  totalPayment: number;
  interestAndFees: number;
  disbursementTime: string;
  catWithoutVat: number;
  description?: string | null;
}

/**
 * API Search Request Body
 */
export interface SearchRequest {
  propertyValue: number;
  downPayment: number;
  loanAmount: number;
  term: number;
  netIncome: number;
  state: string;
}

/**
 * API Search Response
 */
export interface SearchResponse {
  totalResults: number;
  credits: CreditResult[];
}

/**
 * Sort Field Options
 */
export type SortField = 'totalPayment' | 'interestAndFees' | 'catWithoutVat' | 'disbursementTime';

/**
 * Sort Order Options
 */
export type SortOrder = 'asc' | 'desc';

/**
 * Table Sorting Configuration
 */
export interface SortConfig {
  field: SortField;
  order: SortOrder;
}
