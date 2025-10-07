/**
 * Amortization calculations for mortgage loans in Mexico
 */

export interface AmortizationRow {
  period: number; // Número de pago
  paymentDate: Date; // Fecha de pago
  initialBalance: number; // Saldo inicial
  payment: number; // Pago mensual
  principalPayment: number; // Pago a capital
  interestPayment: number; // Pago de interés
  lifeInsurancePayment: number; // Seguro de vida
  damageInsurancePayment: number; // Seguro de daños
  insurancePayment: number; // Seguros totales (vida + daños)
  totalPayment: number; // Pago total mensual
  remainingBalance: number; // Saldo insoluto
}

export interface AmortizationSummary {
  totalPayments: number;
  totalPrincipal: number;
  totalInterest: number;
  totalInsurance: number;
  totalAmount: number;
}

/**
 * Calcula la tabla de amortización completa para un crédito hipotecario
 * Usa el sistema francés (cuota fija) estándar en México
 */
export function calculateAmortizationTable(
  loanAmount: number, // Monto del préstamo
  annualRate: number, // Tasa anual (ej: 10.5 para 10.5%)
  termMonths: number, // Plazo en meses
  lifeInsuranceRate: number = 0, // Tasa mensual seguro de vida en decimal (ej: 0.0006 para 0.6 ppm)
  damageInsuranceRate: number = 0, // Tasa mensual seguro de daños en decimal (ej: 0.00028 para 0.28 ppm)
  startDate: Date = new Date() // Fecha de inicio
): AmortizationRow[] {
  // DEBUG: Log received insurance rates
  console.log('🔴 CALCULATEAMORTIZATIONTABLE RECEIVED:');
  console.log('  lifeInsuranceRate:', lifeInsuranceRate, typeof lifeInsuranceRate);
  console.log('  damageInsuranceRate:', damageInsuranceRate, typeof damageInsuranceRate);

  const monthlyRate = annualRate / 100 / 12; // Tasa mensual

  // Validar y convertir tasas de seguros a números válidos
  const validLifeInsuranceRate = isNaN(lifeInsuranceRate) || lifeInsuranceRate === null || lifeInsuranceRate === undefined ? 0 : lifeInsuranceRate;
  const validDamageInsuranceRate = isNaN(damageInsuranceRate) || damageInsuranceRate === null || damageInsuranceRate === undefined ? 0 : damageInsuranceRate;

  console.log('  validLifeInsuranceRate:', validLifeInsuranceRate);
  console.log('  validDamageInsuranceRate:', validDamageInsuranceRate);

  // Cálculo del pago mensual usando fórmula del sistema francés
  // Pago = [Capital × (tasa/12)] / [1 - (1 + tasa/12)^(-meses)]
  const monthlyPayment =
    (loanAmount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -termMonths));

  const amortizationTable: AmortizationRow[] = [];
  let remainingBalance = loanAmount;

  for (let period = 1; period <= termMonths; period++) {
    const initialBalance = remainingBalance;

    // Cálculo de interés sobre saldo insoluto
    const interestPayment = remainingBalance * monthlyRate;

    // Pago a capital = pago mensual - intereses
    const principalPayment = monthlyPayment - interestPayment;

    // Seguros calculados sobre saldo insoluto
    const lifeInsurance = remainingBalance * validLifeInsuranceRate;
    const damageInsurance = remainingBalance * validDamageInsuranceRate;
    const insurancePayment = lifeInsurance + damageInsurance;

    // Mes 1 de seguros va a desembolso, NO se suma a la amortización del mes 1
    // Para evitar doble conteo, en el mes 1 los seguros se muestran pero no se suman al pago total
    const totalPayment = period === 1 ? monthlyPayment : monthlyPayment + insurancePayment;

    // Actualizar saldo insoluto
    remainingBalance = remainingBalance - principalPayment;

    // Asegurar que el último pago ajuste cualquier diferencia por redondeo
    if (period === termMonths) {
      remainingBalance = 0;
    }

    // Calcular fecha de pago
    const paymentDate = new Date(startDate);
    paymentDate.setMonth(paymentDate.getMonth() + period);

    amortizationTable.push({
      period,
      paymentDate,
      initialBalance,
      payment: monthlyPayment,
      principalPayment,
      interestPayment,
      lifeInsurancePayment: lifeInsurance,
      damageInsurancePayment: damageInsurance,
      insurancePayment,
      totalPayment,
      remainingBalance: Math.max(0, remainingBalance),
    });
  }

  return amortizationTable;
}

/**
 * Calcula el resumen de la tabla de amortización
 * Los seguros del mes 1 NO se incluyen en el total porque van al desembolso
 */
export function calculateAmortizationSummary(
  amortizationTable: AmortizationRow[]
): AmortizationSummary {
  const summary = amortizationTable.reduce(
    (acc, row, index) => {
      acc.totalPayments += row.totalPayment;
      acc.totalPrincipal += row.principalPayment;
      acc.totalInterest += row.interestPayment;
      // Mes 1 de seguros va a desembolso, no se cuenta aquí
      if (index > 0) {
        acc.totalInsurance += row.insurancePayment;
      }
      return acc;
    },
    {
      totalPayments: 0,
      totalPrincipal: 0,
      totalInterest: 0,
      totalInsurance: 0,
      totalAmount: 0,
    }
  );

  summary.totalAmount = summary.totalPayments;

  return summary;
}

/**
 * Formatea fechas para México (dd/mm/yyyy)
 */
export function formatDateMX(date: Date): string {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}
