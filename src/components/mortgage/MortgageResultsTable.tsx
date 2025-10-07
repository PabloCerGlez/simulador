'use client';

import React, { useState, useMemo } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Typography,
  Chip,
} from '@mui/material';
import {
  ArrowUpward as ArrowUpIcon,
  ArrowDownward as ArrowDownIcon,
  InfoOutlined as InfoIcon,
} from '@mui/icons-material';
import { formatCurrency } from '@/lib/calculations';
import { AmortizationTableModal } from './AmortizationTableModal';
import { InfoTooltip } from '@/components/ui/InfoTooltip';
import { Button as MuiButton, ButtonGroup, Grid } from '@mui/material';

export interface MortgageProduct {
  id: number | string;
  product: string;
  bank: string;
  isBank: boolean;
  annualRate: number;
  maxAnnualRate: number;
  cat: number;
  financesUpTo?: number;
  lifeInsurance?: number;
  damageInsurance?: number;
  openingCommission: number;
  appraisalPercentage?: number;
  logo?: string;
  fuente?: string;
  monthlyPayment: number;
  totalCost?: number;
  initialCosts?: number;
}

type SortField = 'monthlyPayment' | 'annualRate' | 'cat' | 'financesUpTo' | 'totalCost';
type SortOrder = 'asc' | 'desc';

interface MortgageResultsTableProps {
  products: MortgageProduct[];
  onSelectProduct: (product: MortgageProduct) => void;
  resultsCount?: number;
  loanAmount: number;
  propertyValue: number;
  termYears: number;
  onlyBanks: boolean;
  rateType: 'min' | 'max';
  onToggleOnlyBanks: () => void;
  onToggleRateType: () => void;
  searchData?: {
    email: string;
    state: string;
    municipality: string;
    netIncome: number;
    downPayment: number;
  };
}

export function MortgageResultsTable({
  products,
  onSelectProduct,
  resultsCount,
  loanAmount,
  propertyValue,
  termYears,
  onlyBanks,
  rateType,
  onToggleOnlyBanks,
  onToggleRateType,
  searchData,
}: MortgageResultsTableProps) {
  const [sortField, setSortField] = useState<SortField>('monthlyPayment');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [selectedProduct, setSelectedProduct] = useState<MortgageProduct | null>(null);
  const [showAmortization, setShowAmortization] = useState(false);

  // Calculate notary costs (8% of property value)
  const notaryCosts = propertyValue * 0.08;

  // Function to get brand color for each bank
  const getBankColor = (bankName: string): string => {
    const bankColors: { [key: string]: string } = {
      'Banorte': '#EC0029',
      'BBVA': '#14549C',
      'HSBC': '#DB0011',
      'Santander': '#DA291C',
      'Scotiabank': '#E41C23',
      'Banamex': '#104B84',
      'Afirme': '#007A33',
      'Banregio': '#E87722',
      'Inbursa': '#002C5F',
      'Bancoppel': '#FFD200',
    };

    // Buscar el color del banco (case-insensitive)
    const bankKey = Object.keys(bankColors).find(
      key => bankName.toLowerCase().includes(key.toLowerCase())
    );

    return bankKey ? bankColors[bankKey] : '#442cd4'; // Color por defecto si no se encuentra
  };

  const handleShowAmortization = (product: MortgageProduct) => {
    setSelectedProduct(product);
    setShowAmortization(true);
  };

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => {
      let aValue: number;
      let bValue: number;

      switch (sortField) {
        case 'monthlyPayment':
          aValue = a.monthlyPayment;
          bValue = b.monthlyPayment;
          break;
        case 'annualRate':
          aValue = a.annualRate;
          bValue = b.annualRate;
          break;
        case 'cat':
          aValue = a.cat;
          bValue = b.cat;
          break;
        case 'financesUpTo':
          aValue = a.financesUpTo;
          bValue = b.financesUpTo;
          break;
        case 'totalCost':
          aValue = a.totalCost || 0;
          bValue = b.totalCost || 0;
          break;
        default:
          return 0;
      }

      const comparison = aValue - bValue;
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [products, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (field === sortField) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? (
      <ArrowUpIcon fontSize="small" />
    ) : (
      <ArrowDownIcon fontSize="small" />
    );
  };

  if (products.length === 0) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 8,
          textAlign: 'center',
          borderRadius: 3,
          border: '1px dashed #e0e0e0',
        }}
      >
        <Typography variant="h6" color="text.secondary">
          No se encontraron productos con los filtros seleccionados
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Intenta ajustar los filtros
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      {/* Header with Results Count and Filters */}
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#442cd4' }}>
            Resultados
          </Typography>
          <Chip
            label={`${resultsCount || products.length} opciones`}
            sx={{
              backgroundColor: '#442cd4',
              color: 'white',
              fontWeight: 600,
              fontSize: '0.9rem',
            }}
          />
        </Box>

        {/* Filters on the Right */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {/* Institution Type */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                Tipo de Institución
              </Typography>
              <InfoTooltip title="Filtra por tipo de institución financiera. Los bancos tradicionales suelen tener más sucursales y servicios. Las instituciones no bancarias pueden ofrecer productos más flexibles." />
            </Box>
            <ButtonGroup variant="outlined" size="small">
              <MuiButton
                variant={!onlyBanks ? 'contained' : 'outlined'}
                onClick={onToggleOnlyBanks}
                sx={{
                  fontWeight: 600,
                  py: 0.5,
                  px: 2,
                  fontSize: '0.75rem',
                  ...(!onlyBanks && {
                    backgroundColor: '#ff914d',
                    borderColor: '#ff914d',
                    '&:hover': {
                      backgroundColor: '#ff7a2e',
                      borderColor: '#ff7a2e',
                    },
                  }),
                }}
              >
                Todas
              </MuiButton>
              <MuiButton
                variant={onlyBanks ? 'contained' : 'outlined'}
                onClick={onToggleOnlyBanks}
                sx={{
                  fontWeight: 600,
                  py: 0.5,
                  px: 2,
                  fontSize: '0.75rem',
                  ...(onlyBanks && {
                    backgroundColor: '#ff914d',
                    borderColor: '#ff914d',
                    '&:hover': {
                      backgroundColor: '#ff7a2e',
                      borderColor: '#ff7a2e',
                    },
                  }),
                }}
              >
                Solo Bancos
              </MuiButton>
            </ButtonGroup>
          </Box>

          {/* Considerar Tasa */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                Considerar Tasa
              </Typography>
              <InfoTooltip title="Elige si quieres ver cálculos con la tasa mínima o máxima. La tasa mínima muestra el mejor escenario posible. La tasa máxima te muestra el peor escenario si tu tasa sube." />
            </Box>
            <ButtonGroup variant="outlined" size="small">
              <MuiButton
                variant={rateType === 'min' ? 'contained' : 'outlined'}
                onClick={onToggleRateType}
                sx={{
                  fontWeight: 600,
                  py: 0.5,
                  px: 2,
                  fontSize: '0.75rem',
                  ...(rateType === 'min' && {
                    backgroundColor: '#ff914d',
                    borderColor: '#ff914d',
                    '&:hover': {
                      backgroundColor: '#ff7a2e',
                      borderColor: '#ff7a2e',
                    },
                  }),
                }}
              >
                Mínima
              </MuiButton>
              <MuiButton
                variant={rateType === 'max' ? 'contained' : 'outlined'}
                onClick={onToggleRateType}
                sx={{
                  fontWeight: 600,
                  py: 0.5,
                  px: 2,
                  fontSize: '0.75rem',
                  ...(rateType === 'max' && {
                    backgroundColor: '#ff914d',
                    borderColor: '#ff914d',
                    '&:hover': {
                      backgroundColor: '#ff7a2e',
                      borderColor: '#ff7a2e',
                    },
                  }),
                }}
              >
                Máxima
              </MuiButton>
            </ButtonGroup>
          </Box>
        </Box>
      </Box>

      {/* Currency clarification */}
      <Box sx={{ mb: 2, px: 2 }}>
        <Typography variant="caption" sx={{ color: '#666', fontStyle: 'italic' }}>
          * Todos los montos están expresados en Pesos Mexicanos (MXN)
        </Typography>
      </Box>

      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
          border: '1px solid #e0e0e0',
        }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ background: 'linear-gradient(135deg, #f8f9fa 0%, #f0f1f3 100%)' }}>
              <TableCell sx={{ fontWeight: 700, minWidth: 250 }}>Producto</TableCell>
              <TableCell sx={{ fontWeight: 700, cursor: 'pointer', userSelect: 'none', '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' } }} onClick={() => handleSort('monthlyPayment')}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  Pago Mensual
                  <SortIcon field="monthlyPayment" />
                  <InfoTooltip title="Pago mensual PROMEDIO que realizarás (incluye capital + interés + seguros). Este es el monto aproximado que pagarás cada mes. IMPORTANTE: Los seguros son un COSTO VARIABLE calculado sobre el saldo insoluto, por lo que el pago mensual disminuirá conforme pagas el crédito. El monto mostrado representa el promedio de todos los pagos mensuales durante la vida del crédito." />
                </Box>
              </TableCell>
              <TableCell sx={{ fontWeight: 700, cursor: 'pointer', userSelect: 'none', '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' } }} onClick={() => handleSort('totalCost')}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  Costo Total
                  <SortIcon field="totalCost" />
                  <InfoTooltip title="Suma total que pagarás por el crédito durante toda su vida. Fórmula: Costo Total = (Pago Mensual × Meses) + Gastos Iniciales. Donde Gastos Iniciales = Comisión Apertura + Avalúo + Notaría + Otros. NOTA: El avalúo (aprox $5,000-$8,000) y la notaría (aprox 4-6% del valor de la vivienda, COSTO VARIABLE) son estimaciones de referencia que varían según el caso. Ejemplo: Pago mensual $20,016 × 240 meses = $4,803,840 + Gastos iniciales $180,000 = $4,983,840 MXN total." />
                </Box>
              </TableCell>
              <TableCell sx={{ fontWeight: 700, cursor: 'pointer', userSelect: 'none', '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' } }} onClick={() => handleSort('annualRate')}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  Tasa Anual
                  <SortIcon field="annualRate" />
                  <InfoTooltip title="Tasa de interés anual aplicada al crédito. Esta tasa se divide entre 12 para obtener la tasa mensual. Algunos productos tienen tasa variable que puede aumentar hasta la tasa máxima mostrada." />
                </Box>
              </TableCell>
              <TableCell sx={{ fontWeight: 700, cursor: 'pointer', userSelect: 'none', '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' } }} onClick={() => handleSort('cat')}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  CAT
                  <SortIcon field="cat" />
                  <InfoTooltip title="Costo Anual Total. Es el indicador más completo del costo del crédito, incluye tasa de interés, comisiones, seguros y otros gastos. Te permite comparar productos de forma estandarizada." />
                </Box>
              </TableCell>
              <TableCell sx={{ fontWeight: 700, cursor: 'pointer', userSelect: 'none', '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' } }} onClick={() => handleSort('financesUpTo')}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  Financia Hasta
                  <SortIcon field="financesUpTo" />
                  <InfoTooltip title="Porcentaje máximo del valor de la vivienda que el banco está dispuesto a financiar. Por ejemplo, si financia hasta 90%, necesitas un enganche mínimo del 10%." />
                </Box>
              </TableCell>
              <TableCell sx={{ fontWeight: 700, textAlign: 'center' }}>Acción</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedProducts.map((product, index) => (
              <TableRow
                key={product.id}
                hover
                sx={{
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(68, 44, 212, 0.06)',
                    transform: 'translateX(4px)',
                  },
                }}
              >
                <TableCell>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      sx={{
                        color: getBankColor(product.bank),
                        fontSize: '0.95rem',
                        letterSpacing: '0.02em'
                      }}
                    >
                      {product.bank}
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {product.product}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body1" fontWeight={700} sx={{ color: '#442cd4' }}>
                    {formatCurrency(product.monthlyPayment)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body1" fontWeight={600}>
                    {product.totalCost ? formatCurrency(product.totalCost) : '-'}
                  </Typography>
                  {product.initialCosts && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      Inicial: {formatCurrency(product.initialCosts)}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>
                    {product.annualRate.toFixed(2)}%
                  </Typography>
                  {product.annualRate !== product.maxAnnualRate && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      (hasta {product.maxAnnualRate.toFixed(2)}%)
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>
                    {product.cat.toFixed(2)}%
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>
                    {product.financesUpTo !== undefined && product.financesUpTo !== null && !isNaN(product.financesUpTo)
                      ? `${product.financesUpTo.toFixed(1)}%`
                      : 'N/D'}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<InfoIcon />}
                    onClick={() => handleShowAmortization(product)}
                    sx={{
                      backgroundColor: '#ff914d',
                      textTransform: 'none',
                      fontWeight: 600,
                      px: 3,
                      py: 1,
                      '&:hover': {
                        backgroundColor: '#ff7a2e',
                      },
                    }}
                  >
                    Más Info
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Amortization Table Modal */}
      <AmortizationTableModal
        open={showAmortization}
        onClose={() => setShowAmortization(false)}
        product={selectedProduct}
        loanAmount={loanAmount}
        propertyValue={propertyValue}
        termYears={termYears}
        searchData={searchData}
      />
    </Box>
  );
}
