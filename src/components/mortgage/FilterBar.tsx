/**
 * FilterBar Component
 *
 * Displays editable search parameters and filter options
 */

'use client';

import React from 'react';
import {
  Box,
  Typography,
  Button,
  ButtonGroup,
  Chip,
  Grid,
  Divider,
} from '@mui/material';
import { CustomSlider } from '@/components/ui/CustomSlider';
import { InfoTooltip } from '@/components/ui/InfoTooltip';
import {
  PROPERTY_VALUE_LIMITS,
  DOWN_PAYMENT_LIMITS,
  TERM_LIMITS,
  INCOME_LIMITS,
} from '@/lib/constants';

interface FilterBarProps {
  propertyValue: number;
  downPayment: number;
  loanAmount: number;
  term: number;
  netIncome: number;
  state: string;
  onlyBanks: boolean;
  rateType: 'min' | 'max';
  resultsCount: number;
  onToggleOnlyBanks: () => void;
  onToggleRateType: () => void;
  onPropertyValueChange: (value: number) => void;
  onDownPaymentChange: (value: number) => void;
  onTermChange: (value: number) => void;
  onNetIncomeChange: (value: number) => void;
  showFilters?: boolean;
}

export function FilterBar({
  propertyValue,
  downPayment,
  loanAmount,
  term,
  netIncome,
  state,
  onlyBanks,
  rateType,
  resultsCount,
  onToggleOnlyBanks,
  onToggleRateType,
  onPropertyValueChange,
  onDownPaymentChange,
  onTermChange,
  onNetIncomeChange,
  showFilters = true,
}: FilterBarProps) {
  return (
    <Box sx={{ mb: 3 }}>
      {/* Editable Parameters - Centered with more spacing */}
      <Box
        sx={{
          maxWidth: '1000px',
          mx: 'auto',
          mb: 4,
          px: 4,
          animation: 'fadeIn 0.5s ease-in',
          '@keyframes fadeIn': {
            from: { opacity: 0, transform: 'translateY(-10px)' },
            to: { opacity: 1, transform: 'translateY(0)' },
          },
        }}
      >
        <Grid container spacing={4}>
          {/* Valor de la Vivienda */}
          <Grid item xs={12} sm={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Valor de la Vivienda
              </Typography>
              <InfoTooltip title="Precio total de la vivienda que deseas comprar. Este valor se usa para calcular cuánto dinero necesitas financiar según tu enganche." />
            </Box>
            <CustomSlider
              label=""
              value={propertyValue}
              onChange={onPropertyValueChange}
              min={PROPERTY_VALUE_LIMITS.MIN}
              max={PROPERTY_VALUE_LIMITS.MAX}
              step={PROPERTY_VALUE_LIMITS.STEP}
              isCurrency
            />
          </Grid>

          {/* Enganche */}
          <Grid item xs={12} sm={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Enganche
              </Typography>
              <InfoTooltip title="Porcentaje del valor de la vivienda que pagarás de contado. Un enganche mayor reduce tu monto a financiar y puede darte mejores tasas. Fórmula: Enganche en MXN = Valor Vivienda × (% Enganche / 100). Ejemplo: Si la vivienda vale $3,000,000 y el enganche es 20%, pagas $3,000,000 × 0.20 = $600,000 MXN de contado." />
            </Box>
            <CustomSlider
              label=""
              value={downPayment}
              onChange={onDownPaymentChange}
              min={DOWN_PAYMENT_LIMITS.MIN}
              max={DOWN_PAYMENT_LIMITS.MAX}
              step={DOWN_PAYMENT_LIMITS.STEP}
              suffix="%"
            />
          </Grid>

          {/* Plazo */}
          <Grid item xs={12} sm={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Plazo del Crédito
              </Typography>
              <InfoTooltip title="Tiempo en años durante el cual pagarás el crédito. Un plazo más largo reduce tu pago mensual pero aumenta el total de intereses. Un plazo más corto significa pagos mayores pero menos intereses totales." />
            </Box>
            <CustomSlider
              label=""
              value={term}
              onChange={onTermChange}
              min={TERM_LIMITS.MIN}
              max={TERM_LIMITS.MAX}
              step={TERM_LIMITS.STEP}
              suffix="años"
            />
          </Grid>

          {/* Ingresos Netos */}
          <Grid item xs={12} sm={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Ingresos Netos Mensuales
              </Typography>
              <InfoTooltip title="Tu ingreso mensual después de impuestos. Los bancos lo usan para calcular tu capacidad de pago. Fórmula de Capacidad: Pago Mensual Máximo = Ingresos Netos × 0.35 (35% es el límite recomendado). Ejemplo: Con ingresos netos de $50,000 MXN, tu pago mensual no debería exceder $50,000 × 0.35 = $17,500 MXN." />
            </Box>
            <CustomSlider
              label=""
              value={netIncome}
              onChange={onNetIncomeChange}
              min={INCOME_LIMITS.MIN}
              max={INCOME_LIMITS.MAX}
              step={INCOME_LIMITS.STEP}
              isCurrency
            />
          </Grid>
        </Grid>

        {/* Loan Amount Display */}
        <Box
          sx={{
            mt: 4,
            p: 3,
            backgroundColor: '#f8f9fa',
            borderRadius: 2,
            textAlign: 'center',
            border: '2px dashed #442cd4',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: '0 4px 12px rgba(68, 44, 212, 0.15)',
              transform: 'translateY(-2px)',
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Monto a Financiar
            </Typography>
            <InfoTooltip title="Cantidad que solicitarás al banco. Se calcula restando el enganche del valor de la vivienda. Fórmula: Monto a Financiar = Valor Vivienda × (1 - % Enganche / 100). Equivalente a: Monto a Financiar = Valor Vivienda - Enganche en MXN. Ejemplo: Vivienda de $3,000,000 con 20% de enganche: Monto = $3,000,000 × (1 - 0.20) = $3,000,000 × 0.80 = $2,400,000 MXN a financiar." size="medium" />
          </Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: '#442cd4',
              fontSize: { xs: '1.75rem', sm: '2rem' },
            }}
          >
            {new Intl.NumberFormat('es-MX', {
              style: 'currency',
              currency: 'MXN',
              minimumFractionDigits: 0,
            }).format(loanAmount)}
          </Typography>
        </Box>
      </Box>

      {/* Filters moved to table component */}
    </Box>
  );
}
