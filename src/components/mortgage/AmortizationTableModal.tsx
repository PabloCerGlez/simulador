'use client';

import React, { useMemo } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Grid,
  Divider,
  IconButton,
} from '@mui/material';
import { Close as CloseIcon, Download as DownloadIcon } from '@mui/icons-material';
import { formatCurrency } from '@/lib/calculations';
import {
  calculateAmortizationTable,
  calculateAmortizationSummary,
  formatDateMX,
  type AmortizationRow,
} from '@/lib/amortization';
import { InfoTooltip } from '@/components/ui/InfoTooltip';
import { generateAmortizationPDF } from '@/lib/pdfGenerator';
import type { MortgageProduct } from './MortgageResultsTable';

interface AmortizationTableModalProps {
  open: boolean;
  onClose: () => void;
  product: MortgageProduct | null;
  loanAmount: number;
  propertyValue: number;
  termYears: number;
  searchData?: {
    email: string;
    state: string;
    municipality: string;
    netIncome: number;
    downPayment: number;
  };
}

export function AmortizationTableModal({
  open,
  onClose,
  product,
  loanAmount,
  propertyValue,
  termYears,
  searchData,
}: AmortizationTableModalProps) {
  // Debug log for incoming props
  console.log('\n=== MODAL PROPS DEBUG ===');
  console.log('propertyValue type:', typeof propertyValue);
  console.log('propertyValue raw:', propertyValue);
  console.log('propertyValue as number:', Number(propertyValue));
  console.log('========================\n');

  const amortizationData = useMemo(() => {
    if (!product) return null;

    const termMonths = termYears * 12;

    // Debug: Log insurance values and property details being passed
    console.log('\n=== AMORTIZATION MODAL DEBUG ===');
    console.log('Product:', product.bank, '-', product.product);
    console.log('Property Value:', propertyValue);
    console.log('Loan Amount:', loanAmount);
    console.log('lifeInsurance from product:', product.lifeInsurance);
    console.log('damageInsurance from product:', product.damageInsurance);
    console.log('lifeInsurance ?? 0:', product.lifeInsurance ?? 0);
    console.log('damageInsurance ?? 0:', product.damageInsurance ?? 0);

    const table = calculateAmortizationTable(
      loanAmount,
      product.annualRate,
      termMonths,
      product.lifeInsurance ?? 0,
      product.damageInsurance ?? 0,
      new Date()
    );

    // Debug: Log first row of amortization table
    if (table.length > 0) {
      console.log('First row of table:');
      console.log('  lifeInsurancePayment:', table[0].lifeInsurancePayment);
      console.log('  damageInsurancePayment:', table[0].damageInsurancePayment);
      console.log('  insurancePayment:', table[0].insurancePayment);
    }
    console.log('================================\n');

    const summary = calculateAmortizationSummary(table);

    return { table, summary };
  }, [product, loanAmount, termYears]);

  // Calculate one-time costs
  const oneTimeCosts = useMemo(() => {
    if (!product || !amortizationData) return null;

    const IVA = 0.16;

    // Opening commission from Excel (column K)
    const openingCommission = loanAmount * ((product.openingCommission || 0) / 100);
    const openingCommissionWithVAT = openingCommission * (1 + IVA);

    // Notary fees: 6% of property value (fixed percentage as example)
    const NOTARY_PERCENTAGE = 0.06; // 6%
    
    // Ensure propertyValue is properly handled
    // If propertyValue is undefined/null/NaN, use the loan amount * 1.2 as an estimate
    const propertyValueNum = Number(propertyValue) > 0 
      ? Number(propertyValue) 
      : loanAmount * 1.2; // Estimate property value as 120% of loan if not provided
    
    console.log('\n=== NOTARY FEES CALCULATION ===');
    console.log('Using property value:', formatCurrency(propertyValueNum));
    console.log('Notary percentage:', `${NOTARY_PERCENTAGE * 100}%`);
    console.log('Calculation:', `${formatCurrency(propertyValueNum)} × ${NOTARY_PERCENTAGE * 100}% = ${formatCurrency(propertyValueNum * NOTARY_PERCENTAGE)}`);
    console.log('============================\n');
    
    const notaryFees = propertyValueNum * NOTARY_PERCENTAGE;

    // Appraisal from Excel (column N) - percentage of property value
    // If no value in Excel, use $5,000 as fallback
    const appraisal = product.appraisalPercentage
      ? propertyValue * (product.appraisalPercentage / 100)
      : 5000;

    // First month insurance goes to disbursement
    const firstMonthInsurance = amortizationData.table[0]?.insurancePayment || 0;

    // Ensure all values are numbers with default 0 if undefined
    const total = (openingCommissionWithVAT || 0) + (notaryFees || 0) + (appraisal || 0) + (firstMonthInsurance || 0);

    return {
      openingCommission,
      openingCommissionWithVAT,
      notaryFees,
      appraisal,
      firstMonthInsurance,
      total,
    };
  }, [product, loanAmount, propertyValue, amortizationData]);

  // Calculate total CAT cost in currency amount
  const catAmount = useMemo(() => {
    if (!product || !amortizationData) return 0;

    // CAT includes all costs: interest + insurance + commissions + other fees
    // Total credit cost = Total paid - Loan amount
    const totalCost = amortizationData.summary.totalAmount + (oneTimeCosts?.total || 0) - loanAmount;

    return totalCost;
  }, [product, amortizationData, oneTimeCosts, loanAmount]);

  if (!product || !amortizationData) return null;

  const { table, summary } = amortizationData;

  const handleDownloadPDF = async () => {
    if (!product) return;

    // Save download record with product data
    if (searchData) {
      try {
        await fetch('/api/registro', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: searchData.email,
            state: searchData.state,
            municipality: searchData.municipality,
            propertyValue,
            downPayment: searchData.downPayment,
            loanAmount,
            termYears,
            netIncome: searchData.netIncome,
            bank: product.bank,
            product: product.product,
            annualRate: product.annualRate,
            cat: product.cat,
            monthlyPayment: product.monthlyPayment,
            totalCost: product.totalCost || 0,
          }),
        });
      } catch (error) {
        console.error('Error saving registro:', error);
        // Don't stop PDF download if record fails
      }
    }

    // Generate PDF including form data
    await generateAmortizationPDF({
      productName: product.product,
      bank: product.bank,
      loanAmount,
      propertyValue,
      termYears,
      annualRate: product.annualRate,
      cat: product.cat,
      openingCommission: product.openingCommission,
      totalPayments: summary.totalAmount,
      totalPrincipal: summary.totalPrincipal,
      totalInterest: summary.totalInterest,
      totalInsurance: summary.totalInsurance,
      amortizationTable: table,
      // Form data
      userEmail: searchData?.email,
      userState: searchData?.state,
      userMunicipality: searchData?.municipality,
      downPayment: searchData?.downPayment,
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          maxHeight: '90vh',
        },
      }}
    >
      <DialogTitle
        sx={{
          backgroundColor: '#442cd4',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box>
          <Typography variant="h6" fontWeight={700}>
            Tabla de Amortización
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.9 }}>
            {product.product} - {product.bank}
          </Typography>
        </Box>
        <IconButton onClick={onClose} sx={{ color: 'white' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        {/* Summary */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom sx={{ color: '#442cd4' }}>
            Resumen del Crédito
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Paper sx={{ p: 2, backgroundColor: '#f8f9fa', border: '1px solid #e0e0e0' }}>
                <Typography variant="caption" color="text.secondary">
                  Monto del Crédito
                </Typography>
                <Typography variant="h6" fontWeight={700} sx={{ color: '#442cd4' }}>
                  {formatCurrency(loanAmount)}
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Paper sx={{ p: 2, backgroundColor: '#f8f9fa', border: '1px solid #e0e0e0' }}>
                <Typography variant="caption" color="text.secondary">
                  Plazo
                </Typography>
                <Typography variant="h6" fontWeight={700} sx={{ color: '#442cd4' }}>
                  {termYears} años ({termYears * 12} meses)
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Paper sx={{ p: 2, backgroundColor: '#f8f9fa', border: '1px solid #e0e0e0' }}>
                <Typography variant="caption" color="text.secondary">
                  Tasa Anual
                </Typography>
                <Typography variant="h6" fontWeight={700} sx={{ color: '#442cd4' }}>
                  {product.annualRate.toFixed(2)}%
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Paper sx={{ p: 2, backgroundColor: '#f8f9fa', border: '1px solid #e0e0e0' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    CAT
                  </Typography>
                  <InfoTooltip title="Costo Anual Total. Es el indicador más completo del costo del crédito, incluye tasa de interés, comisiones, seguros y otros gastos. Te permite comparar productos de forma estandarizada. Fórmula aproximada: CAT considera: 1) Intereses del crédito, 2) Comisión de apertura, 3) Seguros mensuales (vida y daños), 4) Avalúo, 5) Gastos notariales. El CAT se calcula con una fórmula compleja de valor presente que considera todos estos flujos de efectivo." />
                </Box>
                <Typography variant="h6" fontWeight={700} sx={{ color: '#442cd4' }}>
                  {product.cat.toFixed(2)}%
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  {formatCurrency(catAmount)} total
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Paper sx={{ p: 2, backgroundColor: '#e8f5e9', border: '1px solid #81c784' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    Ingreso Recomendable
                  </Typography>
                  <InfoTooltip title="Ingreso mensual bruto recomendable para mantener una deuda saludable. Se calcula como el pago mensual dividido entre 35% (pago mensual / 0.35). Este es un valor RECOMENDADO por expertos financieros para mantener capacidad de ahorro y no comprometer demasiado tu presupuesto." />
                </Box>
                <Typography variant="h6" fontWeight={700} sx={{ color: '#2e7d32' }}>
                  {formatCurrency((table[0]?.totalPayment || 0) / 0.35)}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  (35% recomendable)
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          {/* One-Time Costs */}
          {oneTimeCosts && (
            <>
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Typography variant="h6" fontWeight={700} sx={{ color: '#442cd4' }}>
                    Costos de Un Solo Pago (Inicial)
                  </Typography>
                  <InfoTooltip title="Estos son gastos que pagas UNA SOLA VEZ al inicio del crédito, no son pagos mensuales. Incluyen: Comisión de Apertura (cobrada por el banco + IVA), Gastos Notariales (8% del valor de la propiedad, incluye escrituras y registro), y Avalúo (tasación de la propiedad, aprox $5,000). Estos costos YA ESTÁN incluidos en el CAT mostrado arriba." />
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={2.4}>
                    <Paper sx={{ p: 2, backgroundColor: '#fff8e1', border: '1px solid #ffe082' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          Comisión Apertura
                        </Typography>
                        <InfoTooltip title={`Comisión que cobra el banco por abrir el crédito. Fórmula: Comisión = Monto Crédito × (${product.openingCommission}% / 100) + IVA 16%. Ejemplo: $${formatCurrency(loanAmount)} × ${product.openingCommission}% = ${formatCurrency(oneTimeCosts.openingCommission)} + IVA = ${formatCurrency(oneTimeCosts.openingCommissionWithVAT)}`} />
                      </Box>
                      <Typography variant="h6" fontWeight={700}>
                        {formatCurrency(oneTimeCosts.openingCommissionWithVAT)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        (con IVA 16%)
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6} md={2.4}>
                    <Paper sx={{ p: 2, backgroundColor: '#fff8e1', border: '1px solid #ffe082' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          Gastos Notariales
                        </Typography>
                        <InfoTooltip title={`Gastos de escrituración, registro y trámites legales. Fórmula: Notariales = Valor Propiedad × 0.06. Ejemplo: ${formatCurrency(propertyValue)} × 6% = ${formatCurrency(oneTimeCosts.notaryFees)}. NOTA: Este porcentaje es VARIABLE (4-10%) dependiendo del estado, notaría, impuestos locales, y tipo de vivienda. El 6% es un promedio nacional de referencia.`} />
                      </Box>
                      <Typography variant="h6" fontWeight={700}>
                        {formatCurrency(oneTimeCosts.notaryFees)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        (6% del valor)
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6} md={2.4}>
                    <Paper sx={{ p: 2, backgroundColor: '#fff8e1', border: '1px solid #ffe082' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          Avalúo
                        </Typography>
                        <InfoTooltip title={`Tasación profesional de la propiedad requerida por el banco para confirmar el valor del inmueble. ${product.appraisalPercentage ? `Fórmula: Avalúo = Valor Propiedad × ${product.appraisalPercentage}% = ${formatCurrency(propertyValue)} × ${product.appraisalPercentage}% = ${formatCurrency(oneTimeCosts.appraisal)}` : 'Costo fijo aproximado de $5,000 MXN.'} Se paga una sola vez al inicio.`} />
                      </Box>
                      <Typography variant="h6" fontWeight={700}>
                        {formatCurrency(oneTimeCosts.appraisal)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {product.appraisalPercentage ? `(${product.appraisalPercentage}% del valor)` : '(costo fijo aprox.)'}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6} md={2.4}>
                    <Paper sx={{ p: 2, backgroundColor: '#fff8e1', border: '1px solid #ffe082' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          Seguros Mes 1
                        </Typography>
                        <InfoTooltip title={`El primer mes de seguros se paga al desembolso (inicio del crédito). Fórmula: Seguros = Saldo Inicial × (Vida PPM + Daños PPM) / 1000. Ejemplo: ${formatCurrency(loanAmount)} × (${((product.lifeInsurance || 0) * 1000).toFixed(2)} + ${((product.damageInsurance || 0) * 1000).toFixed(2)}) PPM = ${formatCurrency(oneTimeCosts.firstMonthInsurance)}. A partir del mes 2, los seguros se pagan mensualmente junto con la amortización sobre el saldo insoluto.`} />
                      </Box>
                      <Typography variant="h6" fontWeight={700}>
                        {formatCurrency(oneTimeCosts.firstMonthInsurance)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        (vida + daños)
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6} md={2.4}>
                    <Paper sx={{ p: 2, backgroundColor: '#e3f2fd', border: '2px solid #442cd4' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          Total Inicial
                        </Typography>
                        <InfoTooltip title={`Suma de todos los gastos iniciales que debes pagar al iniciar el crédito. Fórmula: Total = Comisión Apertura + Notariales + Avalúo + Seguros Mes 1 = ${formatCurrency(oneTimeCosts.openingCommissionWithVAT)} + ${formatCurrency(oneTimeCosts.notaryFees)} + ${formatCurrency(oneTimeCosts.appraisal)} + ${formatCurrency(oneTimeCosts.firstMonthInsurance)} = ${formatCurrency(oneTimeCosts.total)}. Este monto se suma al enganche que ya tienes que dar.`} />
                      </Box>
                      <Typography variant="h6" fontWeight={700} sx={{ color: '#442cd4' }}>
                        {formatCurrency(oneTimeCosts.total)}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#442cd4' }}>
                        (suma de costos iniciales)
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Box>
              <Divider sx={{ my: 3 }} />
            </>
          )}

          {/* Loan Totals */}

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Total a Pagar
                </Typography>
                <Typography variant="h6" fontWeight={700}>
                  {formatCurrency(summary.totalAmount)}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Total Capital
                </Typography>
                <Typography variant="h6" fontWeight={700}>
                  {formatCurrency(summary.totalPrincipal)}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Total Intereses
                </Typography>
                <Typography variant="h6" fontWeight={700} color="error">
                  {formatCurrency(summary.totalInterest)}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    Total Seguros
                  </Typography>
                  <InfoTooltip title="Los seguros son un COSTO VARIABLE que depende del saldo insoluto (deuda restante). Son obligatorios en todos los créditos hipotecarios en México. Fórmula: Seguro Mensual = Saldo Insoluto × (Tasa Seguro / 12). Incluye: 1) Seguro de Vida (aprox 0.045% anual, VARIABLE según edad/salud) y 2) Seguro de Daños (aprox 0.027% anual, VARIABLE según ubicación/tipo vivienda). Ejemplo: Saldo $2,000,000 × 0.072%/12 = $120 MXN/mes. El costo disminuye conforme pagas el crédito." />
                </Box>
                <Typography variant="h6" fontWeight={700}>
                  {formatCurrency(summary.totalInsurance)}
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Box>

        {/* Amortization table */}
        <Box>
          <Typography variant="h6" fontWeight={700} gutterBottom sx={{ color: '#442cd4' }}>
            Desglose Mensual
          </Typography>
          <TableContainer
            component={Paper}
            sx={{
              maxHeight: 400,
              border: '1px solid #e0e0e0',
            }}
          >
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell rowSpan={2} sx={{ fontWeight: 700, backgroundColor: '#f8f9fa', verticalAlign: 'middle' }}>Mes</TableCell>
                  <TableCell rowSpan={2} sx={{ fontWeight: 700, backgroundColor: '#f8f9fa', verticalAlign: 'middle' }}>Fecha</TableCell>
                  <TableCell rowSpan={2} sx={{ fontWeight: 700, backgroundColor: '#f8f9fa', textAlign: 'right', verticalAlign: 'middle' }}>
                    Saldo Inicial
                  </TableCell>
                  <TableCell rowSpan={2} sx={{ fontWeight: 700, backgroundColor: '#f8f9fa', textAlign: 'right', verticalAlign: 'middle' }}>
                    Pago a Capital
                  </TableCell>
                  <TableCell rowSpan={2} sx={{ fontWeight: 700, backgroundColor: '#f8f9fa', textAlign: 'right', verticalAlign: 'middle' }}>
                    Interés
                  </TableCell>
                  <TableCell colSpan={2} sx={{ fontWeight: 700, backgroundColor: '#f8f9fa', textAlign: 'center', borderBottom: '1px solid #e0e0e0' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                      Seguros
                      <InfoTooltip title="Costo mensual de seguros (COSTO VARIABLE). Fórmula: Seguro Mensual = Saldo Insoluto × (Tasa Seguro Anual / 12). Este monto disminuye cada mes porque el saldo insoluto baja. Incluye Seguro de Vida y Seguro de Daños, obligatorios en México." />
                    </Box>
                  </TableCell>
                  <TableCell rowSpan={2} sx={{ fontWeight: 700, backgroundColor: '#f8f9fa', textAlign: 'right', verticalAlign: 'middle' }}>
                    Pago Total
                  </TableCell>
                  <TableCell rowSpan={2} sx={{ fontWeight: 700, backgroundColor: '#f8f9fa', textAlign: 'right', verticalAlign: 'middle' }}>
                    Saldo Final
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, backgroundColor: '#f8f9fa', textAlign: 'right', fontSize: '0.75rem' }}>
                    Vida
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, backgroundColor: '#f8f9fa', textAlign: 'right', fontSize: '0.75rem' }}>
                    Daños
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {table.map((row: AmortizationRow) => (
                  <TableRow
                    key={row.period}
                    sx={{
                      '&:hover': { backgroundColor: 'rgba(68, 44, 212, 0.04)' },
                      '&:nth-of-type(12n)': { backgroundColor: '#fffbf0' },
                    }}
                  >
                    <TableCell>{row.period}</TableCell>
                    <TableCell>{formatDateMX(row.paymentDate)}</TableCell>
                    <TableCell sx={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                      {formatCurrency(row.initialBalance)}
                    </TableCell>
                    <TableCell sx={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '0.875rem', color: '#2e7d32' }}>
                      {formatCurrency(row.principalPayment)}
                    </TableCell>
                    <TableCell sx={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '0.875rem', color: '#d32f2f' }}>
                      {formatCurrency(row.interestPayment)}
                    </TableCell>
                    <TableCell sx={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '0.875rem', color: '#1976d2' }}>
                      {formatCurrency(row.lifeInsurancePayment)}
                    </TableCell>
                    <TableCell sx={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '0.875rem', color: '#1976d2' }}>
                      {formatCurrency(row.damageInsurancePayment)}
                    </TableCell>
                    <TableCell sx={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '0.875rem', fontWeight: 600 }}>
                      {formatCurrency(row.totalPayment)}
                    </TableCell>
                    <TableCell sx={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '0.875rem', color: '#442cd4' }}>
                      {formatCurrency(row.remainingBalance)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3, backgroundColor: '#f8f9fa' }}>
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            borderColor: '#442cd4',
            color: '#442cd4',
            '&:hover': {
              borderColor: '#442cd4',
              backgroundColor: 'rgba(68, 44, 212, 0.04)',
            },
          }}
        >
          Cerrar
        </Button>
        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          sx={{
            backgroundColor: '#ff914d',
            '&:hover': {
              backgroundColor: '#ff7a2e',
            },
          }}
          onClick={handleDownloadPDF}
        >
          Descargar PDF
        </Button>
      </DialogActions>
    </Dialog>
  );
}
