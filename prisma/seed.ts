/**
 * Database Seed Script
 *
 * This script populates the database with sample mortgage credit data.
 * Run with: npx tsx prisma/seed.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Mexican states
const MEXICAN_STATES = [
  "Aguascalientes", "Baja California", "Baja California Sur", "Campeche",
  "Chiapas", "Chihuahua", "Ciudad de México", "Coahuila", "Colima",
  "Durango", "Guanajuato", "Guerrero", "Hidalgo", "Jalisco", "México",
  "Michoacán", "Morelos", "Nayarit", "Nuevo León", "Oaxaca", "Puebla",
  "Querétaro", "Quintana Roo", "San Luis Potosí", "Sinaloa", "Sonora",
  "Tabasco", "Tamaulipas", "Tlaxcala", "Veracruz", "Yucatán", "Zacatecas"
];

// Available payment methods
const PAYMENT_METHODS = ["Transferencia", "Depósito", "Tarjeta de Débito", "Tarjeta de Crédito"];

/**
 * Sample mortgage credit data
 * Each entry represents a different financial institution's credit product
 */
const SAMPLE_CREDITS = [
  {
    bank: "Solcrédito",
    product: "Préstamo hasta $12,000",
    basePaymentTotal: 2000.00,
    baseInterest: 0.00,
    disbursementTime: "15 minutos",
    catWithoutVat: 0,
    minAmount: 50000,
    maxAmount: 12000000,
    minTerm: 6,
    maxTerm: 360,
    availableStates: JSON.stringify(MEXICAN_STATES),
    paymentMethods: JSON.stringify(PAYMENT_METHODS),
    description: "Quick and easy credit with no complications"
  },
  {
    bank: "AmigoCredi",
    product: "Préstamo Personal",
    basePaymentTotal: 2000.00,
    baseInterest: 0.00,
    disbursementTime: "1 hora",
    catWithoutVat: 0,
    minAmount: 50000,
    maxAmount: 15000000,
    minTerm: 12,
    maxTerm: 240,
    availableStates: JSON.stringify(MEXICAN_STATES.slice(0, 20)),
    paymentMethods: JSON.stringify(PAYMENT_METHODS),
    description: "Your friend in personal credits"
  },
  {
    bank: "Moneyman",
    product: "Préstamo Personal",
    basePaymentTotal: 2000.00,
    baseInterest: 0.00,
    disbursementTime: "15 minutos",
    catWithoutVat: 0,
    minAmount: 50000,
    maxAmount: 10000000,
    minTerm: 6,
    maxTerm: 180,
    availableStates: JSON.stringify(MEXICAN_STATES),
    paymentMethods: JSON.stringify(PAYMENT_METHODS.slice(0, 3)),
    description: "Fast money when you need it"
  },
  {
    bank: "CreditoZen",
    product: "Préstamo Rápido",
    basePaymentTotal: 2000.00,
    baseInterest: 0.00,
    disbursementTime: "1 hora",
    catWithoutVat: 0,
    minAmount: 50000,
    maxAmount: 20000000,
    minTerm: 12,
    maxTerm: 360,
    availableStates: JSON.stringify(MEXICAN_STATES.slice(0, 25)),
    paymentMethods: JSON.stringify(PAYMENT_METHODS),
    description: "Peace of mind with your credit"
  },
  {
    bank: "4finance S.A. de C.V., SOFON ENR",
    product: "Préstamo Fácil",
    basePaymentTotal: 2380.02,
    baseInterest: 380.02,
    disbursementTime: "1 hora",
    catWithoutVat: 4843.28,
    minAmount: 50000,
    maxAmount: 25000000,
    minTerm: 6,
    maxTerm: 300,
    availableStates: JSON.stringify(MEXICAN_STATES),
    paymentMethods: JSON.stringify(PAYMENT_METHODS),
    description: "Financial solutions tailored for you"
  },
  {
    bank: "Avafin",
    product: "Préstamo Inmediato",
    basePaymentTotal: 2380.02,
    baseInterest: 380.02,
    disbursementTime: "24 horas",
    catWithoutVat: 4843.28,
    minAmount: 50000,
    maxAmount: 30000000,
    minTerm: 12,
    maxTerm: 360,
    availableStates: JSON.stringify(MEXICAN_STATES.slice(0, 28)),
    paymentMethods: JSON.stringify(PAYMENT_METHODS),
    description: "Immediate and reliable financing"
  },
  {
    bank: "CrediClic",
    product: "Préstamo Personal",
    basePaymentTotal: 2380.02,
    baseInterest: 380.02,
    disbursementTime: "1 hora",
    catWithoutVat: 4843.28,
    minAmount: 50000,
    maxAmount: 18000000,
    minTerm: 6,
    maxTerm: 240,
    availableStates: JSON.stringify(MEXICAN_STATES),
    paymentMethods: JSON.stringify(PAYMENT_METHODS),
    description: "One click for your credit"
  },
  {
    bank: "Kueski S.A.",
    product: "Crédito Inmediato",
    basePaymentTotal: 2386.51,
    baseInterest: 386.51,
    disbursementTime: "2 horas",
    catWithoutVat: 5158.36,
    minAmount: 50000,
    maxAmount: 22000000,
    minTerm: 12,
    maxTerm: 300,
    availableStates: JSON.stringify(MEXICAN_STATES.slice(0, 30)),
    paymentMethods: JSON.stringify(PAYMENT_METHODS),
    description: "Financial technology at the service of Mexico"
  },
  {
    bank: "Finabay México",
    product: "Préstamo Inmediato",
    basePaymentTotal: 2389.76,
    baseInterest: 389.76,
    disbursementTime: "20 minutos",
    catWithoutVat: 5323.06,
    minAmount: 50000,
    maxAmount: 35000000,
    minTerm: 6,
    maxTerm: 360,
    availableStates: JSON.stringify(MEXICAN_STATES),
    paymentMethods: JSON.stringify(PAYMENT_METHODS),
    description: "Fast financial solutions"
  },
  {
    bank: "Adelanta tu Nómina S.A.",
    product: "Préstamo Inmediato",
    basePaymentTotal: 2430.03,
    baseInterest: 430.03,
    disbursementTime: "30 minutos",
    catWithoutVat: 7824.9,
    minAmount: 50000,
    maxAmount: 40000000,
    minTerm: 12,
    maxTerm: 360,
    availableStates: JSON.stringify(MEXICAN_STATES.slice(0, 25)),
    paymentMethods: JSON.stringify(PAYMENT_METHODS),
    description: "Advance your salary easily"
  },
  {
    bank: "Ferratum México, S. de R.L. de C.V.",
    product: "Préstamo Rápido",
    basePaymentTotal: 2477.46,
    baseInterest: 477.46,
    disbursementTime: "24 horas",
    catWithoutVat: 12200.87,
    minAmount: 50000,
    maxAmount: 45000000,
    minTerm: 6,
    maxTerm: 300,
    availableStates: JSON.stringify(MEXICAN_STATES),
    paymentMethods: JSON.stringify(PAYMENT_METHODS),
    description: "Fast and secure loans"
  },
  {
    bank: "Lime24",
    product: "Préstamo Lime",
    basePaymentTotal: 2487.20,
    baseInterest: 487.20,
    disbursementTime: "1 hora",
    catWithoutVat: 13351.37,
    minAmount: 50000,
    maxAmount: 50000000,
    minTerm: 12,
    maxTerm: 360,
    availableStates: JSON.stringify(MEXICAN_STATES.slice(0, 30)),
    paymentMethods: JSON.stringify(PAYMENT_METHODS),
    description: "Fresh and fast credits"
  }
];

/**
 * Main seed function
 * Clears existing data and populates the database with sample credits
 */
async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  await prisma.mortgageCredit.deleteMany();
  console.log('🗑️  Cleared existing mortgage credits');

  // Insert sample data
  for (const credit of SAMPLE_CREDITS) {
    await prisma.mortgageCredit.create({
      data: credit
    });
  }

  console.log(`✅ Successfully seeded ${SAMPLE_CREDITS.length} mortgage credits!`);
}

// Execute seed
main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
