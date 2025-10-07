/**
 * Application Constants
 *
 * Centralized location for all application-wide constants
 * including validation limits, default values, and configuration.
 */

/**
 * Property Value Constraints
 */
export const PROPERTY_VALUE_LIMITS = {
  MIN: 700000,
  MAX: 10000000,
  STEP: 50000,
  DEFAULT: 1000000,
} as const;

/**
 * Down Payment Constraints (percentage)
 */
export const DOWN_PAYMENT_LIMITS = {
  MIN: 10,
  MAX: 100,
  STEP: 5,
  DEFAULT: 30,
} as const;

/**
 * Credit Term Constraints (in years)
 */
export const TERM_LIMITS = {
  MIN: 5,
  MAX: 20,
  STEP: 1,
  DEFAULT: 15,
} as const;

/**
 * Net Income Constraints
 */
export const INCOME_LIMITS = {
  MIN: 2000,
  MAX: 250000,
  STEP: 1000,
  DEFAULT: 20000,
} as const;

/**
 * Mexican States
 * Complete list of all states in Mexico
 */
export const MEXICAN_STATES = [
  'Aguascalientes',
  'Baja California',
  'Baja California Sur',
  'Campeche',
  'Chiapas',
  'Chihuahua',
  'Ciudad de México',
  'Coahuila',
  'Colima',
  'Durango',
  'Guanajuato',
  'Guerrero',
  'Hidalgo',
  'Jalisco',
  'México',
  'Michoacán',
  'Morelos',
  'Nayarit',
  'Nuevo León',
  'Oaxaca',
  'Puebla',
  'Querétaro',
  'Quintana Roo',
  'San Luis Potosí',
  'Sinaloa',
  'Sonora',
  'Tabasco',
  'Tamaulipas',
  'Tlaxcala',
  'Veracruz',
  'Yucatán',
  'Zacatecas',
] as const;

/**
 * Available Payment Methods
 */
export const PAYMENT_METHODS = [
  'Transferencia',
  'Depósito',
  'Tarjeta de Débito',
  'Tarjeta de Crédito',
] as const;
