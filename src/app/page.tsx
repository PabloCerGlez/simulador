'use client';

import React, { useState } from 'react';
import {
  Container,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Fade,
  Alert,
  Snackbar,
  Button,
} from '@mui/material';
import { CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import { SearchForm } from '@/components/mortgage/SearchForm';
import { FilterBar } from '@/components/mortgage/FilterBar';
import { MortgageResultsTable, MortgageProduct } from '@/components/mortgage/MortgageResultsTable';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { UpdateNotification } from '@/components/ui/UpdateNotification';
import { Footer } from '@/components/ui/Footer';
import {
  calculateMonthlyPaymentWithCAT,
  calculateInitialCosts,
  calculateTotalMortgageCost,
  calculateMexicanMortgagePayment,
} from '@/lib/calculations';
import type { SearchFormData } from '@/types/mortgage';

type PageState = 'search' | 'loading' | 'results';

interface ProductFromAPI {
  banco: string;
  producto: string;
  annualRate: number;
  maxAnnualRate: number;
  cat: number;
  lifeInsurance: number;
  damageInsurance: number;
  openingCommission: number;
  appraisalPercentage: number;
  financesUpTo: number;
  fuente: string;
  isBank: boolean;
}

export default function MortgageSimulatorPage() {
  const [pageState, setPageState] = useState<PageState>('search');
  const [searchData, setSearchData] = useState<SearchFormData | null>(null);

  // Editable parameters
  const [propertyValue, setPropertyValue] = useState<number>(0);
  const [downPayment, setDownPayment] = useState<number>(0);
  const [term, setTerm] = useState<number>(0);
  const [netIncome, setNetIncome] = useState<number>(0);
  const [loanAmount, setLoanAmount] = useState<number>(0);

  const [onlyBanks, setOnlyBanks] = useState<boolean>(false);
  const [rateType, setRateType] = useState<'min' | 'max'>('min');
  const [products, setProducts] = useState<MortgageProduct[]>([]);
  const [rawProducts, setRawProducts] = useState<ProductFromAPI[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<MortgageProduct | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showUpdateNotification, setShowUpdateNotification] = useState(false);

  const handleSearch = async (data: SearchFormData) => {
    setSearchData(data);
    setPageState('loading');
    setError(null);

    try {
      // Set editable parameters
      setPropertyValue(data.propertyValue);
      setDownPayment(data.downPayment);
      setTerm(data.term);
      setNetIncome(data.netIncome);

      // Calculate loan amount
      const calculatedLoanAmount = data.propertyValue * (1 - data.downPayment / 100);
      setLoanAmount(calculatedLoanAmount);

      // Guardar registro inicial en Excel
      try {
        await fetch('/api/registro-inicial', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: data.email,
            state: data.state,
            municipality: data.municipality,
            propertyValue: data.propertyValue,
            downPayment: data.downPayment,
            loanAmount: calculatedLoanAmount,
            termYears: data.term,
            netIncome: data.netIncome,
          }),
        });
      } catch (registroError) {
        console.error('Error saving initial registro:', registroError);
        // No detenemos el flujo si falla el registro
      }

      // Fetch products from Google Sheets API
      const response = await fetch('/api/productos');
      if (!response.ok) {
        throw new Error('Error al cargar productos');
      }
      const productsFromAPI: ProductFromAPI[] = await response.json();
      setRawProducts(productsFromAPI);

      // Simulate loading
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Process products
      processProducts(calculatedLoanAmount, data.propertyValue, data.term, onlyBanks, rateType, productsFromAPI);

      setPageState('results');
    } catch (err) {
      console.error('Error searching credits:', err);
      setError('Error al buscar opciones de crédito. Por favor intenta de nuevo.');
      setPageState('search');
    }
  };

  const processProducts = (
    loanAmount: number,
    propertyValue: number,
    termYears: number,
    filterBanks: boolean,
    rate: 'min' | 'max',
    productsData?: ProductFromAPI[]
  ) => {
    const termMonths = termYears * 12;
    const dataToUse = productsData || rawProducts;

    // Filter products by bank type
    let filteredProducts = [...dataToUse];
    if (filterBanks) {
      filteredProducts = filteredProducts.filter((p) => p.isBank);
    }

    // Calculate payments and costs using annual rate (with min/max filter)
    const productsWithPayments: MortgageProduct[] = filteredProducts.map((product, index) => {
      // Debug: Log first product to verify insurance values
      if (index === 0) {
        console.log('\n=== FIRST PRODUCT FROM API ===');
        console.log('Product:', product.banco, '-', product.producto);
        console.log('lifeInsurance:', product.lifeInsurance);
        console.log('damageInsurance:', product.damageInsurance);
        console.log('================================\n');
      }

      // Use annualRate with min/max filter
      const rateToUse = rate === 'max' ? product.maxAnnualRate : product.annualRate;

      // Calculate monthly payment INCLUDING insurance (Mexican mortgage standard)
      const paymentBreakdown = calculateMexicanMortgagePayment(
        loanAmount,
        termMonths,
        rateToUse,
        product.lifeInsurance || 0,
        product.damageInsurance || 0
      );

      // Use average monthly payment (base + average insurance) for table display
      // This represents what the customer will pay on average each month
      const monthlyPayment = paymentBreakdown.totalAverage;

      // Calculate initial costs (opening commission, notary, appraisal)
      const initialCostsCalc = calculateInitialCosts(
        propertyValue,
        loanAmount,
        product.openingCommission
      );

      // Calculate total cost over loan lifetime
      const totalCostCalc = calculateTotalMortgageCost(
        monthlyPayment,
        termMonths,
        loanAmount,
        initialCostsCalc.total
      );

      return {
        id: `${product.banco}-${product.producto}`.replace(/\s+/g, '-').toLowerCase(),
        bank: product.banco,
        product: product.producto,
        annualRate: product.annualRate,
        maxAnnualRate: product.maxAnnualRate,
        cat: product.cat,
        lifeInsurance: product.lifeInsurance,
        damageInsurance: product.damageInsurance,
        openingCommission: product.openingCommission,
        appraisalPercentage: product.appraisalPercentage,
        financesUpTo: product.financesUpTo,
        fuente: product.fuente,
        isBank: product.isBank,
        monthlyPayment,
        initialCosts: initialCostsCalc.total,
        totalCost: totalCostCalc.totalCost,
      };
    });

    setProducts(productsWithPayments);
  };

  const handleToggleOnlyBanks = () => {
    const newOnlyBanks = !onlyBanks;
    setOnlyBanks(newOnlyBanks);
    setShowUpdateNotification(true);
    if (searchData) {
      processProducts(loanAmount, propertyValue, searchData.term, newOnlyBanks, rateType);
    }
  };

  const handleToggleRateType = () => {
    const newRateType = rateType === 'min' ? 'max' : 'min';
    setRateType(newRateType);
    setShowUpdateNotification(true);
    if (searchData) {
      processProducts(loanAmount, propertyValue, term, onlyBanks, newRateType);
    }
  };

  const handlePropertyValueChange = (value: number) => {
    setPropertyValue(value);
    const newLoanAmount = value * (1 - downPayment / 100);
    setLoanAmount(newLoanAmount);
    setShowUpdateNotification(true);
    processProducts(newLoanAmount, value, term, onlyBanks, rateType);
  };

  const handleDownPaymentChange = (value: number) => {
    setDownPayment(value);
    const newLoanAmount = propertyValue * (1 - value / 100);
    setLoanAmount(newLoanAmount);
    setShowUpdateNotification(true);
    processProducts(newLoanAmount, propertyValue, term, onlyBanks, rateType);
  };

  const handleTermChange = (value: number) => {
    setTerm(value);
    setShowUpdateNotification(true);
    processProducts(loanAmount, propertyValue, value, onlyBanks, rateType);
  };

  const handleNetIncomeChange = (value: number) => {
    setNetIncome(value);
    // Just update the state, no need to reprocess
  };

  const handleSelectProduct = (product: MortgageProduct) => {
    setSelectedProduct(product);
    setShowConfirmation(true);
  };

  const handleConfirmSelection = () => {
    setShowConfirmation(false);
    setShowSuccessMessage(true);
    // Here you could send the selection to your backend
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      {/* Search Form Banner - Only show when in search state */}
      {pageState === 'search' && (
        <Fade in timeout={500}>
          <Box>
            <SearchForm onSubmit={handleSearch} isLoading={pageState === 'loading'} />
          </Box>
        </Fade>
      )}

      {/* Loading Section */}
      {pageState === 'loading' && (
        <Fade in timeout={500}>
          <Container maxWidth="xl" sx={{ py: 8 }}>
            <Box sx={{ background: 'white', borderRadius: 2, p: 6 }}>
              <LoadingSpinner message="Calculando las mejores opciones para ti..." />
            </Box>
          </Container>
        </Fade>
      )}

      {/* Results Section */}
      {pageState === 'results' && searchData && (
        <Fade in timeout={500}>
          <Container maxWidth="xl" sx={{ py: 4 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            {/* Filter Bar - Only Sliders and Loan Amount */}
            <FilterBar
              propertyValue={propertyValue}
              downPayment={downPayment}
              loanAmount={loanAmount}
              term={term}
              netIncome={netIncome}
              state={searchData.state}
              onlyBanks={onlyBanks}
              rateType={rateType}
              resultsCount={products.length}
              onToggleOnlyBanks={handleToggleOnlyBanks}
              onToggleRateType={handleToggleRateType}
              onPropertyValueChange={handlePropertyValueChange}
              onDownPaymentChange={handleDownPaymentChange}
              onTermChange={handleTermChange}
              onNetIncomeChange={handleNetIncomeChange}
              showFilters={false}
            />

            {/* Results Table with Filters on the Right */}
            <MortgageResultsTable
              products={products}
              onSelectProduct={handleSelectProduct}
              resultsCount={products.length}
              loanAmount={loanAmount}
              propertyValue={propertyValue}
              termYears={term}
              onlyBanks={onlyBanks}
              rateType={rateType}
              onToggleOnlyBanks={handleToggleOnlyBanks}
              onToggleRateType={handleToggleRateType}
              searchData={searchData ? {
                email: searchData.email,
                state: searchData.state,
                municipality: searchData.municipality,
                netIncome: searchData.netIncome,
                downPayment: searchData.downPayment,
              } : undefined}
            />
          </Container>
        </Fade>
      )}

      {/* Confirmation Dialog */}
      <Dialog
        open={showConfirmation}
        onClose={() => setShowConfirmation(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CheckCircleIcon color="success" />
            <Typography variant="h6" fontWeight={700}>
              Confirmar Selección
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedProduct && searchData && (
            <Box>
              <Typography variant="body1" paragraph>
                Has seleccionado:
              </Typography>
              <Box sx={{ p: 2, background: '#f8f9fa', borderRadius: 2, mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  {selectedProduct.bank}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {selectedProduct.product}
                </Typography>
                <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Typography variant="body2">
                    <strong>Pago Mensual:</strong>{' '}
                    {new Intl.NumberFormat('es-MX', {
                      style: 'currency',
                      currency: 'MXN',
                    }).format(selectedProduct.monthlyPayment)}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Costo Total:</strong>{' '}
                    {new Intl.NumberFormat('es-MX', {
                      style: 'currency',
                      currency: 'MXN',
                    }).format(selectedProduct.totalCost || 0)}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Gastos Iniciales:</strong>{' '}
                    {new Intl.NumberFormat('es-MX', {
                      style: 'currency',
                      currency: 'MXN',
                    }).format(selectedProduct.initialCosts || 0)}
                  </Typography>
                  <Typography variant="body2">
                    <strong>CAT:</strong> {selectedProduct.cat.toFixed(2)}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Se enviará un correo de confirmación a: <strong>{searchData.email}</strong>
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={() => setShowConfirmation(false)}
            variant="outlined"
            sx={{
              textTransform: 'none',
              borderColor: '#442cd4',
              color: '#442cd4',
              '&:hover': {
                borderColor: '#442cd4',
                backgroundColor: 'rgba(68, 44, 212, 0.04)',
              },
            }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirmSelection}
            variant="contained"
            sx={{
              textTransform: 'none',
              backgroundColor: '#ff914d',
              '&:hover': {
                backgroundColor: '#ff7a2e',
              },
            }}
          >
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success Message */}
      <Snackbar
        open={showSuccessMessage}
        autoHideDuration={6000}
        onClose={() => setShowSuccessMessage(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setShowSuccessMessage(false)}
          severity="success"
          variant="filled"
          sx={{ width: '100%' }}
        >
          ¡Selección confirmada! Recibirás un correo con los detalles.
        </Alert>
      </Snackbar>

      {/* Update Notification */}
      <UpdateNotification
        show={showUpdateNotification}
        onClose={() => setShowUpdateNotification(false)}
      />

      {/* Footer - Only show in results state */}
      {pageState === 'results' && <Footer />}
    </Box>
  );
}
