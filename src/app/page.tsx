'use client';

import React, { useState, useEffect } from 'react';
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
  Grid,
  IconButton,
  Link,
  Divider,
  Card,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  CheckCircle as CheckCircleIcon,
  Search as SearchIcon,
  Close as CloseIcon,
  LinkedIn as LinkedInIcon,
  Twitter as TwitterIcon,
  Facebook as FacebookIcon,
  Instagram as InstagramIcon,
  Menu as MenuIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationOnIcon,
  ArrowUpward as ArrowUpwardIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import { SearchForm } from '@/components/mortgage/SearchForm';
import { FilterBar } from '@/components/mortgage/FilterBar';
import { AmortizationTableModal } from '@/components/mortgage/AmortizationTableModal';
import { MortgageProduct } from '@/components/mortgage/MortgageResultsTable';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { UpdateNotification } from '@/components/ui/UpdateNotification';
import {
  calculateMexicanMortgagePayment,
  calculateInitialCosts,
  calculateTotalMortgageCost,
} from '@/lib/calculations';
import { getBankColor } from '@/lib/bankColors';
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

const BLOG_POSTS = [
  {
    title: '¿Cuánto ingreso debo comprobar para obtener un crédito hipotecario en México?',
    img: '/imgs/foto1.png',
    excerpt: 'Descubre cuánto necesitas ganar para que te aprueben un crédito hipotecario y cómo calcular tu capacidad real.',
    content: `
# ¿Cuánto ingreso debo comprobar para obtener un crédito hipotecario en México?

Si estás pensando en comprar casa, una de las primeras dudas es: "¿Cuánto debo ganar o comprobar de ingresos para que me den un crédito hipotecario?"

La respuesta depende de un indicador clave que los bancos utilizan: la **Relación Ingreso–Deuda Hipotecaria**, también conocida como Debt-to-Income Ratio (DTI).

## ¿Qué es la Relación Ingreso–Deuda?

Es el porcentaje de tus ingresos mensuales comprobables que el banco permite destinar al pago de tu hipoteca.

- **Bancos conservadores**: entre 30% y 35%
- **Bancos intermedios**: entre 40% y 45%
- **Bancos flexibles**: hasta 50% en perfiles con buen historial y liquidez

Esto significa que si ganas $30,000 al mes, tu mensualidad hipotecaria máxima puede estar entre $9,000 (30%) y $15,000 (50%), dependiendo del banco y tu perfil.

## Ejemplo con CAT promedio 2025 (13.5%–14%)

Tomemos un crédito a 20 años, incluyendo capital, intereses y seguros dentro de la mensualidad (CAT completo).

**Ingreso mensual: $30,000**
- 30% ($9,000/mes): crédito de $720,000 – $750,000
- 40% ($12,000/mes): crédito de $950,000 – $1,000,000
- 50% ($15,000/mes): crédito de $1,150,000 – $1,250,000

**Ingreso mensual: $50,000**
- 30% ($15,000/mes): crédito de $1,150,000 – $1,250,000
- 40% ($20,000/mes): crédito de $1,500,000 – $1,650,000
- 50% ($25,000/mes): crédito de $1,850,000 – $2,050,000

## ¿Por qué el monto parece bajo comparado con años anteriores?

En 2019–2021 los créditos hipotecarios tenían tasas de 9%–10%. Con esos niveles, los mismos $9,000 mensuales alcanzaban para un préstamo de hasta $1.4 millones.

Hoy, con un **CAT promedio de 13.5%–14%**, el monto financiable se reduce porque la mensualidad incluye más carga de intereses y seguros.

## Factores adicionales que influyen

- **Historial crediticio**: un Buró limpio puede permitirte acceder al 45%-50%
- **Enganche**: entre más alto sea, más baja la deuda y más accesible el crédito
- **Plazo**: a 15 años el monto prestado baja, pero el total de intereses también
- **Ingresos adicionales**: arrendamientos o ingresos conyugales declarados aumentan tu capacidad

## Consejos prácticos

1. **Calcula tu capacidad en un rango realista**: 30% a 35% si quieres estar cómodo, hasta 50% si tu perfil lo permite y no tienes deudas adicionales
2. **No te limites a un solo banco**: Cada institución tiene criterios distintos para determinar tu relación ingreso–deuda
3. **Considera siempre un colchón financiero**: aunque el banco te permita destinar hasta la mitad de tus ingresos, lo recomendable es que no comprometas tu presupuesto familiar al límite

## Conclusión

Ya no podemos hablar solo de la "regla del 35%". Hoy, los bancos en México calculan la Relación Ingreso–Deuda Hipotecaria (DTI) en un rango de **30% a 50%** de tus ingresos comprobables.

Con un CAT promedio de 13.5%-14% en 2025, eso significa que por cada $10,000 de ingreso mensual comprobado, podrías aspirar a un crédito de entre **$240,000 y $420,000 pesos**, dependiendo del banco, tu perfil y el porcentaje aplicado.

En **OIKY.mx** creemos que la clave está en hacer números antes de ilusionarte con una propiedad. Conocer tu capacidad real te ayuda a buscar casas dentro de tu rango, ahorrar tiempo y negociar mejor.
    `,
  },
  {
    title: 'Cómo leer el CAT y no morir en el intento',
    img: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?q=80&w=1200&auto=format&fit=crop',
    excerpt: 'CAT, comisiones y seguros: qué significa cada cosa en tu comparativa.',
    content: `
# Cómo leer el CAT y no morir en el intento

## ¿Qué es el CAT?
El Costo Anual Total (CAT) es un indicador que muestra el costo total de tu crédito, expresado en porcentaje anual.

## Componentes del CAT
El CAT incluye:
1. **Tasa de interés**: El costo del dinero prestado
2. **Comisiones**: Apertura, avalúo, etc.
3. **Seguros**: Vida y daños
4. **Otros gastos**: Administración, gestión

## ¿Por qué es importante?
El CAT te permite comparar diferentes ofertas de crédito de manera objetiva, ya que agrupa todos los costos en un solo número.

## Ejemplo práctico
- Banco A: Tasa 10%, CAT 12%
- Banco B: Tasa 9.5%, CAT 13%
→ El Banco A es más económico a pesar de tener tasa mayor

## Tip importante
Siempre solicita el CAT oficial y verifica la fecha de vigencia con cada banco.
    `,
  },
  {
    title: 'Seguros al millar (ppm): guía práctica',
    img: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1200&auto=format&fit=crop',
    excerpt: 'Vida sobre saldo y daños sobre valor destructible, con ejemplos claros.',
    content: `
# Seguros al millar (ppm): guía práctica

## ¿Qué son los seguros al millar?
Los seguros "al millar" o "ppm" (partes por mil) son el costo de los seguros expresado por cada mil pesos del saldo o valor asegurado.

## Tipos de seguros

### 1. Seguro de vida
- Se calcula sobre el saldo insoluto del crédito
- Protege a tus beneficiarios si llegas a faltar
- Ejemplo: 0.6 ppm = $0.60 por cada $1,000 de saldo

### 2. Seguro de daños
- Se calcula sobre el valor destructible de la propiedad
- Protege tu inmueble contra incendios, terremotos, etc.
- Ejemplo: 0.28 ppm = $0.28 por cada $1,000 de valor

## Ejemplo de cálculo
**Crédito de $2,000,000**
- Seguro de vida (0.6 ppm): $2,000,000 × 0.0006 = $1,200/mes
- Seguro de daños (0.28 ppm): $2,000,000 × 0.00028 = $560/mes
- **Total seguros: $1,760/mes**

## Importante
Estos seguros son obligatorios y varían cada mes conforme pagas tu crédito.
    `,
  },
];

export default function MortgageSimulatorPage() {
  const [pageState, setPageState] = useState<PageState>('search');
  const [searchData, setSearchData] = useState<SearchFormData | null>(null);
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
  const [blogModalOpen, setBlogModalOpen] = useState(false);
  const [selectedBlogPost, setSelectedBlogPost] = useState<typeof BLOG_POSTS[0] | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showAllResults, setShowAllResults] = useState(false);
  const [amortizationModalOpen, setAmortizationModalOpen] = useState(false);
  const [selectedProductForAmortization, setSelectedProductForAmortization] = useState<MortgageProduct | null>(null);
  const [currentBlogIndex, setCurrentBlogIndex] = useState(0);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'info'
  });

  // Scroll detection for scroll-to-top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = async (data: SearchFormData) => {
    setSearchData(data);
    setPageState('loading');
    setError(null);
    setShowAllResults(false);

    // Scroll to results section
    setTimeout(() => {
      const element = document.getElementById('resultados');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);

    try {
      setPropertyValue(data.propertyValue);
      setDownPayment(data.downPayment);
      setTerm(data.term);
      setNetIncome(data.netIncome);

      const calculatedLoanAmount = data.propertyValue * (1 - data.downPayment / 100);
      setLoanAmount(calculatedLoanAmount);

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
      }

      const response = await fetch('/api/productos');
      if (!response.ok) {
        throw new Error('Error al cargar productos');
      }
      const productsFromAPI: ProductFromAPI[] = await response.json();
      setRawProducts(productsFromAPI);

      await new Promise((resolve) => setTimeout(resolve, 800));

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

    let filteredProducts = [...dataToUse];
    if (filterBanks) {
      filteredProducts = filteredProducts.filter((p) => p.isBank);
    }

    const productsWithPayments: MortgageProduct[] = filteredProducts.map((product) => {
      const rateToUse = rate === 'max' ? product.maxAnnualRate : product.annualRate;

      const paymentBreakdown = calculateMexicanMortgagePayment(
        loanAmount,
        termMonths,
        rateToUse,
        product.lifeInsurance || 0,
        product.damageInsurance || 0
      );

      const monthlyPayment = paymentBreakdown.totalAverage;

      const initialCostsCalc = calculateInitialCosts(
        propertyValue,
        loanAmount,
        product.openingCommission
      );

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

  const handleSelectProduct = (product: MortgageProduct) => {
    setSelectedProduct(product);
    setShowConfirmation(true);
  };

  const handleConfirmSelection = () => {
    setShowConfirmation(false);
    setShowSuccessMessage(true);
  };

  const handleBlogClick = (post: typeof BLOG_POSTS[0]) => {
    setSelectedBlogPost(post);
    setBlogModalOpen(true);
  };

  // Scroll listener for scroll-to-top button
  React.useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);

    // Navigate to about page for "Quiénes somos"
    if (sectionId === 'about') {
      window.location.href = '/quienes-somos';
      return;
    }

    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePrevBlog = () => {
    setCurrentBlogIndex((prev) => (prev === 0 ? BLOG_POSTS.length - 1 : prev - 1));
  };

  const handleNextBlog = () => {
    setCurrentBlogIndex((prev) => (prev === BLOG_POSTS.length - 1 ? 0 : prev + 1));
  };

  const handleDownloadPDF = async () => {
    if (products.length === 0) {
      setSnackbar({ open: true, message: 'No hay resultados para descargar. Por favor realiza una búsqueda primero.', severity: 'info' });
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 10; // Margen mínimo de 10px (aumentado de 5px para mejor visualización)

    // Load logo image
    let logoImg: HTMLImageElement | null = null;
    try {
      logoImg = new Image();
      logoImg.src = '/imgs/logotipo.png';

      await new Promise((resolve, reject) => {
        logoImg!.onload = resolve;
        logoImg!.onerror = reject;
      });
    } catch (error) {
      console.warn('Could not load logo for PDF:', error);
    }

    // Function to add watermark to current page
    const addWatermark = () => {
      if (!logoImg) return;
      const logoWidth = 100;
      const logoHeight = 50;
      const x = (pageWidth - logoWidth) / 2;
      const y = (pageHeight - logoHeight) / 2;

      doc.setGState(new doc.GState({ opacity: 0.08 }));
      doc.addImage(logoImg, 'PNG', x, y, logoWidth, logoHeight);
      doc.setGState(new doc.GState({ opacity: 1 }));
    };

    // Header with gradient effect (gris para que el logo azul se vea bien)
    doc.setFillColor(71, 85, 105); // Gris oscuro (#475569)
    doc.rect(0, 0, pageWidth, 45, 'F');

    // Add watermark to first page (DESPUÉS del header para que se vea)
    addWatermark();

    // Add logo to header (aligned properly)
    if (logoImg) {
      doc.addImage(logoImg, 'PNG', margin + 2, 8, 40, 20);
    }

    // Title (aligned with margin)
    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text('Comparativa de Créditos Hipotecarios', margin + 45, 18);

    // Subtitle
    doc.setFontSize(10);
    doc.setTextColor(224, 231, 255);
    doc.setFont('helvetica', 'normal');
    doc.text(`${products.length} opciones encontradas para ti`, margin + 45, 26);

    // Fecha de generación en header
    doc.setFontSize(8);
    doc.text(`Generado: ${new Date().toLocaleDateString('es-MX')}`, margin + 45, 32);

    // Search parameters box (con más separación del header)
    const yStart = 55; // Mayor separación
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(margin, yStart, pageWidth - (margin * 2), 50, 3, 3, 'F');

    doc.setFontSize(11);
    doc.setTextColor(68, 44, 212);
    doc.setFont('helvetica', 'bold');
    doc.text('Parámetros de Búsqueda', margin + 5, yStart + 10);

    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'normal');

    const col1X = margin + 5;
    const col2X = pageWidth / 2 + 5;
    const rowHeight = 8;
    let yPos = yStart + 20;

    // Column 1
    doc.setFont('helvetica', 'bold');
    doc.text('Valor de la propiedad:', col1X, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(`$${propertyValue.toLocaleString('es-MX')}`, col1X + 50, yPos);

    yPos += rowHeight;
    doc.setFont('helvetica', 'bold');
    doc.text('Monto del crédito:', col1X, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(`$${loanAmount.toLocaleString('es-MX')}`, col1X + 50, yPos);

    yPos += rowHeight;
    doc.setFont('helvetica', 'bold');
    doc.text('Enganche:', col1X, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(`${downPayment}%`, col1X + 50, yPos);

    // Column 2
    yPos = yStart + 20;
    doc.setFont('helvetica', 'bold');
    doc.text('Plazo:', col2X, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(`${term} años`, col2X + 32, yPos);

    yPos += rowHeight;
    doc.setFont('helvetica', 'bold');
    doc.text('Ingresos brutos:', col2X, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(`$${netIncome.toLocaleString('es-MX')}`, col2X + 32, yPos);

    yPos += rowHeight;
    doc.setFont('helvetica', 'bold');
    doc.text('Ubicación:', col2X, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(`${searchData?.state || 'N/A'}`, col2X + 32, yPos);

    // Prepare table data (All products)
    const tableData = products.map((product, index) => {
      // Calcular seguros en pesos
      const seguroVidaMensual = Math.round(loanAmount * (product.lifeInsurance || 0));
      const seguroDanosMensual = Math.round(propertyValue * (product.damageInsurance || 0));

      return [
        `${index + 1}`,
        product.bank,
        product.product,
        `${rateType === 'min' ? product.annualRate.toFixed(2) : product.maxAnnualRate.toFixed(2)}%`,
        `$${Math.round(product.monthlyPayment).toLocaleString('es-MX')}`,
        `${product.cat.toFixed(2)}%`,
        `$${seguroVidaMensual.toLocaleString('es-MX')}`,
        `$${seguroDanosMensual.toLocaleString('es-MX')}`,
        `${product.openingCommission}%`,
        `$${Math.round(product.totalCost || 0).toLocaleString('es-MX')}`,
      ];
    });

    // Section title for results (con más separación)
    const tableStartY = yStart + 62;
    doc.setFillColor(255, 145, 77);
    doc.roundedRect(margin, tableStartY, pageWidth - (margin * 2), 12, 2, 2, 'F');
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text('Opciones de Crédito Hipotecario', margin + 5, tableStartY + 8);

    // Add table (con más separación)
    autoTable(doc, {
      startY: tableStartY + 18,
      head: [['#', 'Banco', 'Producto', 'Tasa', 'Pago Mensual', 'CAT', 'Seg. Vida', 'Seg. Daños', 'Com. Apert.', 'Costo Total']],
      body: tableData,
      theme: 'striped',
      headStyles: {
        fillColor: [68, 44, 212],
        textColor: 255,
        fontSize: 9,
        fontStyle: 'bold',
        halign: 'center',
        cellPadding: 3,
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [15, 23, 42],
        cellPadding: 3,
        lineColor: [226, 232, 240],
        lineWidth: 0.1,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { cellWidth: 8, halign: 'center' },
        1: { cellWidth: 22, fontStyle: 'bold' },
        2: { cellWidth: 28 },
        3: { cellWidth: 12, halign: 'center' },
        4: { cellWidth: 23, halign: 'right', textColor: [68, 44, 212], fontStyle: 'bold' },
        5: { cellWidth: 12, halign: 'center' },
        6: { cellWidth: 15, halign: 'center' },
        7: { cellWidth: 15, halign: 'center' },
        8: { cellWidth: 13, halign: 'center' },
        9: { cellWidth: 24, halign: 'right', fontStyle: 'bold' },
      },
      margin: { left: margin, right: margin, top: 10, bottom: 20 },
      didDrawPage: (data) => {
        // Add watermark to each new page
        if (data.pageNumber > 1) {
          addWatermark();
        }
      },
    });

    // Footer notes (con más separación y mejor alineación)
    const finalY = (doc as any).lastAutoTable.finalY || tableStartY + 100;

    // Important notes box
    doc.setFillColor(255, 251, 235);
    doc.roundedRect(margin, finalY + 12, pageWidth - (margin * 2), 28, 3, 3, 'F');
    doc.setDrawColor(255, 193, 7);
    doc.setLineWidth(0.5);
    doc.roundedRect(margin, finalY + 12, pageWidth - (margin * 2), 28, 3, 3, 'S');

    doc.setFontSize(10);
    doc.setTextColor(180, 83, 9);
    doc.setFont('helvetica', 'bold');
    doc.text('⚠ Notas Importantes:', margin + 5, finalY + 19);

    doc.setFontSize(8);
    doc.setTextColor(92, 53, 0);
    doc.setFont('helvetica', 'normal');
    doc.text('• El CAT mostrado es una aproximación. Consulta el CAT oficial y vigencia con cada banco.', margin + 5, finalY + 25);
    doc.text('• Los seguros son variables y se calculan sobre el saldo insoluto. El pago mensual disminuye con el tiempo.', margin + 5, finalY + 30);
    doc.text('• Gastos notariales varían del 5%-9% según estado y municipio. Incluyen impuestos, honorarios y gestiones.', margin + 5, finalY + 35);

    // Footer with generation date
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);

      // Footer bar
      doc.setFillColor(68, 44, 212);
      doc.rect(0, pageHeight - 18, pageWidth, 18, 'F');

      // Logo en footer
      if (logoImg && i === 1) {
        doc.addImage(logoImg, 'PNG', margin, pageHeight - 15, 25, 12);
      }

      doc.setFontSize(8);
      doc.setTextColor(224, 231, 255);
      doc.setFont('helvetica', 'normal');
      doc.text(
        `Generado: ${new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(
        `Página ${i} de ${pageCount}`,
        pageWidth - margin - 3,
        pageHeight - 10,
        { align: 'right' }
      );

      doc.setFontSize(7);
      doc.setTextColor(200, 210, 255);
      doc.text('OIKY Simulador Hipotecario', pageWidth / 2, pageHeight - 5, { align: 'center' });
    }

    // Save PDF
    doc.save(`Comparativa_Hipotecaria_OIKY_${new Date().toLocaleDateString('es-MX')}.pdf`);

    // Mostrar snackbar de éxito
    setSnackbar({ open: true, message: 'PDF descargado exitosamente', severity: 'success' });
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'white' }}>
      {/* Modern Navbar */}
      <Box
        component="nav"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          backgroundColor: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
          boxShadow: '0 2px 20px rgba(0, 0, 0, 0.03)',
        }}
      >
        <Container maxWidth="xl">
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              py: 2,
            }}
          >
            {/* Logo */}
            <Box
              onClick={() => handleNavClick('hero')}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                cursor: 'pointer',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'scale(1.05)',
                },
              }}
            >
              <Box
                component="img"
                src="/imgs/logotipo.png"
                alt="OIKY Logo"
                sx={{
                  height: 120,
                  width: 'auto',
                  objectFit: 'contain',
                  my: -2,
                }}
              />
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 900,
                  fontSize: '1.5rem',
                  background: 'linear-gradient(135deg, #442cd4 0%, #ff914d 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '-0.5px',
                }}
              >
                
              </Typography>
            </Box>

            {/* Desktop Menu */}
            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
              {[
                { label: 'Inicio', id: 'hero' },
                { label: 'Simulador', id: 'simulador' },
                { label: 'Blog', id: 'blog' },
                { label: 'Quiénes somos', id: 'about' },
              ].map((item) => (
                <Button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  sx={{
                    px: 3,
                    py: 1,
                    color: '#0f172a',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    textTransform: 'none',
                    borderRadius: 2,
                    transition: 'all 0.2s',
                    '&:hover': {
                      backgroundColor: 'rgba(68, 44, 212, 0.08)',
                      color: '#442cd4',
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
              <Button
                onClick={() => handleNavClick('simulador')}
                variant="contained"
                sx={{
                  ml: 2,
                  px: 3,
                  py: 1,
                  background: 'linear-gradient(135deg, #442cd4 0%, #6b46f0 100%)',
                  color: 'white',
                  fontWeight: 700,
                  textTransform: 'none',
                  borderRadius: 2,
                  boxShadow: '0 4px 12px rgba(68, 44, 212, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #3622a0 0%, #5a38c9 100%)',
                    boxShadow: '0 6px 16px rgba(68, 44, 212, 0.4)',
                  },
                }}
              >
                Empezar ahora
              </Button>
            </Box>

            {/* Mobile Menu Button */}
            <IconButton
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              sx={{
                display: { xs: 'flex', md: 'none' },
                color: '#442cd4',
              }}
            >
              {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </IconButton>
          </Box>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <Box
              sx={{
                display: { xs: 'block', md: 'none' },
                py: 3,
                borderTop: '1px solid rgba(0, 0, 0, 0.05)',
              }}
            >
              {[
                { label: 'Inicio', id: 'hero' },
                { label: 'Simulador', id: 'simulador' },
                { label: 'Blog', id: 'blog' },
                { label: 'Quiénes somos', id: 'about' },
              ].map((item) => (
                <Button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  fullWidth
                  sx={{
                    py: 2,
                    justifyContent: 'flex-start',
                    color: '#0f172a',
                    fontWeight: 600,
                    textTransform: 'none',
                    '&:hover': {
                      backgroundColor: 'rgba(68, 44, 212, 0.08)',
                      color: '#442cd4',
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
              <Button
                onClick={() => handleNavClick('simulador')}
                variant="contained"
                fullWidth
                sx={{
                  mt: 2,
                  py: 2,
                  background: 'linear-gradient(135deg, #442cd4 0%, #6b46f0 100%)',
                  color: 'white',
                  fontWeight: 700,
                  textTransform: 'none',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #3622a0 0%, #5a38c9 100%)',
                  },
                }}
              >
                Empezar ahora
              </Button>
            </Box>
          )}
        </Container>
      </Box>

      {/* Hero Section with Full Background Image */}
      <Box
        sx={{
          position: 'relative',
          minHeight: { xs: '500px', md: '600px' },
          backgroundImage: 'url(/imgs/banner.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            zIndex: 1,
          },
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 2, py: { xs: 8, md: 12 }, width: '100%', maxWidth: '1400px', mx: 'auto', px: { xs: 3, sm: 4, md: 6 } }}>
          <Box sx={{ display: 'flex', width: '100%' }}>
            {/* Left Column - Content (50%) */}
            <Box sx={{ width: { xs: '100%', md: '50%' }, pr: { md: 4 } }}>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  backgroundColor: 'rgba(224, 231, 255, 0.95)',
                  color: '#442cd4',
                  px: 2.5,
                  py: 1,
                  borderRadius: 25,
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  mb: 3,
                }}
              >
                <SearchIcon sx={{ fontSize: 16 }} />
                Simulador / Comparador Hipotecario
              </Box>
              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: '2.25rem', sm: '2.75rem', md: '3.5rem' },
                  fontWeight: 800,
                  lineHeight: 1.2,
                  mb: 3,
                  color: 'white',
                  textShadow: '0 2px 10px rgba(0,0,0,0.3)',
                }}
              >
                Compara hipotecas{' '}
                <Box component="span" sx={{ color: '#e0e7ff' }}>
                  claramente
                </Box>
                , decide{' '}
                <Box component="span" sx={{ color: '#ffd4b3' }}>
                  con confianza
                </Box>
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  fontSize: { xs: '1.05rem', md: '1.2rem' },
                  color: 'rgba(255, 255, 255, 0.95)',
                  mb: 4,
                  lineHeight: 1.7,
                  textShadow: '0 1px 3px rgba(0,0,0,0.3)',
                }}
              >
                Tu aliado número uno en bienes raíces e hipotecas en México. Encontramos la casa de tus sueños y el mejor crédito para hacerla realidad.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 4 }}>
                <Button
                  onClick={() => {
                    const element = document.getElementById('simulador');
                    element?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  variant="contained"
                  size="large"
                  sx={{
                    py: 2,
                    px: 4,
                    backgroundColor: '#ff914d',
                    borderRadius: 25,
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '1.05rem',
                    boxShadow: '0 4px 20px rgba(255, 145, 77, 0.5)',
                    '&:hover': {
                      backgroundColor: '#ea6a0f',
                      boxShadow: '0 6px 24px rgba(255, 145, 77, 0.6)',
                      transform: 'translateY(-2px)',
                    },
                    transition: 'all 0.3s ease',
                  }}
                  endIcon={<SearchIcon />}
                >
                  Empezar ahora
                </Button>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, fontSize: '0.9rem' }}>
                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'rgba(255, 255, 255, 0.9)' }}>
                  🔒 Datos con fuente y vigencia • Compatible con Apoyo/Cofinavit/FOVISSSTE
                </Typography>
              </Box>
            </Box>
            {/* Right Column - Empty (50%) */}
            <Box sx={{ width: { xs: '0%', md: '50%' }, display: { xs: 'none', md: 'block' } }} />
          </Box>
        </Box>
      </Box>

      {/* Search Form - Only show when not in results */}
      {pageState !== 'results' && (
        <SearchForm onSubmit={handleSearch} isLoading={pageState === 'loading'} />
      )}

      {/* Loading */}
      {pageState === 'loading' && (
        <Box id="resultados" sx={{ py: 10, backgroundColor: '#fafafa' }}>
          <Container maxWidth="xl">
            <LoadingSpinner message="Calculando las mejores opciones para ti..." />
          </Container>
        </Box>
      )}

      {/* Results Section */}
      {pageState === 'results' && products.length > 0 && (
        <Box id="resultados" sx={{ py: { xs: 8, md: 12 }, backgroundColor: '#fafafa' }}>
          <Box sx={{ maxWidth: '1400px', mx: 'auto', px: { xs: 3, sm: 4, md: 6 } }}>
            <Typography variant="h2" sx={{ fontSize: { xs: '1.75rem', md: '2.25rem' }, fontWeight: 800, color: '#0f172a', mb: 4, textAlign: 'center' }}>
              Tus mejores opciones de crédito
            </Typography>

            {/* FilterBar */}
            <FilterBar
              propertyValue={propertyValue}
              downPayment={downPayment}
              loanAmount={loanAmount}
              term={term}
              netIncome={netIncome}
              state={searchData?.state || ''}
              onlyBanks={onlyBanks}
              rateType={rateType}
              resultsCount={products.length}
              onToggleOnlyBanks={() => {
                const newValue = !onlyBanks;
                setOnlyBanks(newValue);
                processProducts(loanAmount, propertyValue, term, newValue, rateType);
              }}
              onToggleRateType={() => {
                const newRateType = rateType === 'min' ? 'max' : 'min';
                setRateType(newRateType);
                processProducts(loanAmount, propertyValue, term, onlyBanks, newRateType);
              }}
              onPropertyValueChange={(value) => {
                setPropertyValue(value);
                const newLoanAmount = value * (1 - downPayment / 100);
                setLoanAmount(newLoanAmount);
                processProducts(newLoanAmount, value, term, onlyBanks, rateType);
              }}
              onDownPaymentChange={(value) => {
                setDownPayment(value);
                const newLoanAmount = propertyValue * (1 - value / 100);
                setLoanAmount(newLoanAmount);
                processProducts(newLoanAmount, propertyValue, term, onlyBanks, rateType);
              }}
              onTermChange={(value) => {
                setTerm(value);
                processProducts(loanAmount, propertyValue, value, onlyBanks, rateType);
              }}
              onNetIncomeChange={(value) => {
                setNetIncome(value);
                processProducts(loanAmount, propertyValue, term, onlyBanks, rateType);
              }}
            />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, mt: 6 }}>
              {products.slice(0, showAllResults ? products.length : 3).map((product) => {
                const ltv = ((loanAmount / propertyValue) * 100).toFixed(0);
                const capacityUsed = ((product.monthlyPayment / netIncome) * 100).toFixed(0);
                const isEligible = parseFloat(ltv) <= 90 && parseFloat(capacityUsed) <= 35;

                return (
                  <Box
                    key={product.id}
                    sx={{
                      borderRadius: 4,
                      border: '2px solid',
                      borderColor: 'rgba(226, 232, 240, 0.8)',
                      backgroundColor: 'white',
                      p: 4,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                      '&:hover': {
                        boxShadow: '0 12px 28px rgba(68, 44, 212, 0.15)',
                        borderColor: 'rgba(68, 44, 212, 0.3)',
                        transform: 'translateY(-4px)',
                      },
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  >
                    <Grid container spacing={2} alignItems="center">
                      {/* Bank and Product */}
                      <Grid item xs={12} md={3}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Typography variant="h6" sx={{ fontWeight: 700, color: getBankColor(product.bank), fontSize: '1.05rem' }}>
                            {product.bank}
                          </Typography>
                          {isEligible && (
                            <Box
                              sx={{
                                px: 1.5,
                                py: 0.25,
                                borderRadius: 10,
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                backgroundColor: '#d1fae5',
                                color: '#065f46',
                              }}
                            >
                              ✓
                            </Box>
                          )}
                        </Box>
                        <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.875rem', lineHeight: 1.5 }}>
                          {product.product}
                        </Typography>
                      </Grid>

                      {/* Tasa */}
                      <Grid item xs={4} md={1.5}>
                        <Typography variant="caption" sx={{ color: '#64748b', display: 'block', fontWeight: 600, fontSize: '0.75rem', mb: 0.5 }}>
                          Tasa
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: '1.05rem' }}>
                          {rateType === 'min' ? product.annualRate.toFixed(2) : product.maxAnnualRate.toFixed(2)}%
                        </Typography>
                      </Grid>

                      {/* Monthly Payment */}
                      <Grid item xs={4} md={2}>
                        <Typography variant="caption" sx={{ color: '#64748b', display: 'block', fontWeight: 600, fontSize: '0.75rem', mb: 0.5 }}>
                          Pago mensual
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 900, color: '#442cd4', fontSize: '1.3rem' }}>
                          {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0 }).format(
                            product.monthlyPayment
                          )}
                        </Typography>
                      </Grid>

                      {/* CAT */}
                      <Grid item xs={4} md={1.5}>
                        <Typography variant="caption" sx={{ color: '#64748b', display: 'block', fontWeight: 600, fontSize: '0.75rem', mb: 0.5 }}>
                          CAT
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#0f172a', fontSize: '1.05rem' }}>
                          {product.cat.toFixed(2)}%
                        </Typography>
                      </Grid>

                      {/* Pago Total */}
                      <Grid item xs={12} md={3}>
                        <Typography variant="caption" sx={{ color: '#64748b', display: 'block', fontWeight: 600, fontSize: '0.75rem', mb: 0.5 }}>
                          Pago total
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 700, color: '#0f172a', fontSize: '0.95rem' }}>
                          {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0 }).format(
                            product.totalCost || 0
                          )}
                        </Typography>
                      </Grid>


                      {/* Amortization Button - Below data */}
                      <Grid item xs={12} md={6}>
                        <Button
                          variant="outlined"
                          size="medium"
                          fullWidth
                          onClick={() => {
                            setSelectedProductForAmortization(product);
                            setAmortizationModalOpen(true);
                          }}
                          sx={{
                            py: 1.25,
                            borderRadius: 2,
                            borderColor: '#442cd4',
                            color: '#442cd4',
                            fontWeight: 600,
                            textTransform: 'none',
                            fontSize: '0.875rem',
                            '&:hover': {
                              borderColor: '#442cd4',
                              backgroundColor: 'rgba(68, 44, 212, 0.05)',
                            },
                          }}
                        >
                          Ver tabla de amortización
                        </Button>
                      </Grid>

                      {/* Contact Button with Trust Indicator */}
                      <Grid item xs={12} md={6}>
                        <Button
                          variant="contained"
                          size="medium"
                          fullWidth
                          onClick={() => handleSelectProduct(product)}
                          sx={{
                            py: 1.25,
                            borderRadius: 2,
                            textTransform: 'none',
                            fontWeight: 600,
                            fontSize: '0.875rem',
                            backgroundColor: '#ff914d',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            '&:hover': {
                              backgroundColor: '#ea6a0f',
                            },
                          }}
                        >
                          Contactar con asesor
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>
                );
              })}
            </Box>

            {/* Ver más resultados button */}
            {products.length > 3 && !showAllResults && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
                <Button
                  onClick={() => setShowAllResults(true)}
                  variant="outlined"
                  size="large"
                  sx={{
                    py: 2,
                    px: 6,
                    borderRadius: '16px',
                    borderWidth: '2px',
                    borderColor: '#442cd4',
                    color: '#442cd4',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    textTransform: 'none',
                    '&:hover': {
                      borderWidth: '2px',
                      borderColor: '#3622a0',
                      backgroundColor: 'rgba(68, 44, 212, 0.05)',
                    },
                  }}
                >
                  Ver más resultados ({products.length - 3} más)
                </Button>
              </Box>
            )}

            <Typography variant="body2" sx={{ mt: 6, color: '#64748b', fontSize: '0.9rem', textAlign: 'center' }}>
              * El CAT mostrado es una aproximación. Consulta el CAT oficial y la vigencia con cada banco.
            </Typography>
          </Box>
        </Box>
      )}

      {/* CTA Section - Dinámica según estado de simulación */}
      <Box sx={{ py: { xs: 10, md: 14 }, backgroundColor: 'white' }}>
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          {products.length > 0 ? (
            <>
              <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.75rem' }, fontWeight: 800, color: '#0f172a', mb: 3 }}>
                Descarga tu comparativa y recibe asesoría
              </Typography>
              <Typography variant="body1" sx={{ fontSize: '1.2rem', color: '#64748b', mb: 5 }}>
                Descarga un PDF con todos tus resultados y conéctate por WhatsApp con un asesor verificado.
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, justifyContent: 'center' }}>
                <Button
                  onClick={handleDownloadPDF}
                  variant="contained"
                  size="large"
                  sx={{
                    py: 2,
                    px: 5,
                    backgroundColor: '#442cd4',
                    borderRadius: 25,
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    boxShadow: '0 4px 14px rgba(68, 44, 212, 0.3)',
                    '&:hover': {
                      backgroundColor: '#3622a0',
                      boxShadow: '0 6px 20px rgba(68, 44, 212, 0.4)',
                    },
                  }}
                  startIcon={<Typography>📥</Typography>}
                >
                  Descargar PDF
                </Button>
                <Button
                  component="a"
                  href="https://wa.me/5255307620231"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  size="large"
                  sx={{
                    py: 2,
                    px: 5,
                    backgroundColor: '#22c55e',
                    borderRadius: 25,
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    boxShadow: '0 4px 14px rgba(34, 197, 94, 0.3)',
                    '&:hover': {
                      backgroundColor: '#16a34a',
                      boxShadow: '0 6px 20px rgba(34, 197, 94, 0.4)',
                    },
                  }}
                  startIcon={<Typography>💬</Typography>}
                >
                  Continuar en WhatsApp
                </Button>
              </Box>
            </>
          ) : (
            <>
              <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.75rem' }, fontWeight: 800, color: '#0f172a', mb: 3 }}>
                Compara y descarga tu análisis hipotecario
              </Typography>
              <Typography variant="body1" sx={{ fontSize: '1.2rem', color: '#64748b', mb: 5 }}>
                Usa nuestro simulador para comparar las mejores opciones de crédito hipotecario. Obtendrás un análisis detallado que podrás descargar en PDF y compartir con tu asesor.
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, justifyContent: 'center' }}>
                <Button
                  onClick={() => {
                    const simulatorSection = document.getElementById('simulador');
                    if (simulatorSection) {
                      simulatorSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }}
                  variant="contained"
                  size="large"
                  sx={{
                    py: 2,
                    px: 5,
                    backgroundColor: '#442cd4',
                    borderRadius: 25,
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    boxShadow: '0 4px 14px rgba(68, 44, 212, 0.3)',
                    '&:hover': {
                      backgroundColor: '#3622a0',
                      boxShadow: '0 6px 20px rgba(68, 44, 212, 0.4)',
                    },
                  }}
                  startIcon={<Typography>🧮</Typography>}
                >
                  Ir al simulador
                </Button>
                <Button
                  component="a"
                  href="https://wa.me/5255307620231"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  size="large"
                  sx={{
                    py: 2,
                    px: 5,
                    backgroundColor: '#22c55e',
                    borderRadius: 25,
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    boxShadow: '0 4px 14px rgba(34, 197, 94, 0.3)',
                    '&:hover': {
                      backgroundColor: '#16a34a',
                      boxShadow: '0 6px 20px rgba(34, 197, 94, 0.4)',
                    },
                  }}
                  startIcon={<Typography>💬</Typography>}
                >
                  Continuar en WhatsApp
                </Button>
              </Box>
            </>
          )}
        </Container>
      </Box>

      {/* FAQs Section - Accordion */}
      <Box id="faqs" sx={{ py: { xs: 8, md: 10 }, backgroundColor: '#f8fafc' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: '2rem', md: '2.5rem' },
                fontWeight: 800,
                color: '#0f172a',
                mb: 1.5,
              }}
            >
              Preguntas frecuentes
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: '#64748b',
                fontSize: '1rem',
                maxWidth: '600px',
                mx: 'auto',
              }}
            >
              Resolvemos tus dudas sobre el simulador hipotecario
            </Typography>
          </Box>
          <Box sx={{ maxWidth: '900px', mx: 'auto' }}>
            {[
              {
                q: 'Pagos Únicos (Al inicio)',
                a: [
                  { label: 'Comisión por Apertura', value: '0.5% - 3% del crédito (varía por banco)' },
                  { label: 'Avalúo', value: '$5,000 - $30,000 MXN (varía según valor e institución)' },
                  { label: 'Gastos Notariales', value: '5% - 9% del valor de la vivienda' },
                  { label: 'Incluyen', value: 'Impuestos, honorarios notariales, gestiones administrativas' },
                ],
                icon: '💰',
              },
              {
                q: 'Pagos Mensuales',
                a: [
                  { label: 'Pago Mensual', value: 'Capital + Intereses (fijo o variable según tasa)' },
                  { label: 'Seguros', value: 'Vida + Daños (varía según saldo, edad, ubicación)' },
                  { label: 'Mantenimiento', value: '$0 - $200 MXN (depende del banco)' },
                ],
                icon: '📅',
              },
              {
                q: 'Pagos Opcionales/Eventuales',
                a: [
                  { label: 'Prepagos Parciales', value: 'Algunos bancos no cobran, otros hasta 2% del monto' },
                  { label: 'Liquidación Anticipada', value: '0% - 3% del saldo insoluto (varía por institución)' },
                ],
                icon: '💳',
              },
              {
                q: 'Antes de solicitar el crédito',
                a: [
                  { label: '✓', value: 'Revisa tu historial crediticio (score mínimo: 650+)' },
                  { label: '✓', value: 'Ahorra al menos 20% del valor como enganche' },
                  { label: '✓', value: 'Pago mensual no debe exceder 35% de ingresos brutos' },
                  { label: '✓', value: 'Compara al menos 5 opciones diferentes' },
                  { label: '✓', value: 'Considera gastos adicionales (~$3,000-$5,000/mes)' },
                  { label: '✓', value: 'Apóyate en un asesor hipotecario profesional' },
                ],
                icon: '📋',
              },
              {
                q: 'Durante el crédito',
                a: [
                  { label: '✓', value: 'Realiza pagos adicionales a capital (reduce intereses)' },
                  { label: '✓', value: 'En tasas variables, considera reestructurar si sube' },
                  { label: '✓', value: 'Mantén fondo de emergencia de 6 meses de pago' },
                  { label: '✓', value: 'Paga siempre a tiempo (mora: 5% mensual)' },
                  { label: '✓', value: 'Revisa anualmente mejores tasas para reestructurar' },
                ],
                icon: '🔄',
              },
              {
                q: 'Evita estos errores',
                a: [
                  { label: '✗', value: 'Endeudarte por más del 35% de tus ingresos' },
                  { label: '✗', value: 'Elegir solo por el pago mensual más bajo' },
                  { label: '✗', value: 'Firmar sin leer el contrato completo' },
                  { label: '✗', value: 'Ignorar gastos notariales y seguros' },
                  { label: '✗', value: 'Comprometer tu liquidez sin colchón de ahorro' },
                ],
                icon: '⚠️',
              },
              {
                q: 'El CAT es tu mejor aliado',
                a: [
                  { label: 'CAT incluye', value: 'Tasa, comisiones y seguros (costo total real)' },
                  { label: 'Usa el CAT', value: 'Para comparar, no solo la tasa de interés' },
                  { label: 'Tip clave', value: 'Reducir tasa 0.5% ahorra más que reducir plazo 2 años' },
                ],
                icon: '📊',
              },
              {
                q: 'INFONAVIT y Bancos',
                a: [
                  { label: 'Cofinavit', value: 'Combina crédito INFONAVIT + bancario' },
                  { label: 'Tiempo', value: 'Aprobación puede tardar +30 días' },
                  { label: 'Reestructuración', value: 'Después de 12 meses de pagos puntuales' },
                ],
                icon: '🏦',
              },
              {
                q: 'Apoyo Infonavit',
                a: [
                  { label: 'Abono', value: 'Aportaciones patronales se aplican como prepago' },
                  { label: 'Desempleo', value: 'Usa saldo de Subcuenta para cubrir pagos' },
                  { label: 'Enganche', value: 'Usa saldo como apoyo al enganche' },
                  { label: 'Requisitos', value: 'IMSS, relación laboral, sin crédito Infonavit activo' },
                ],
                icon: '🏠',
              },
              {
                q: 'Cofinavit',
                a: [
                  { label: 'Mayor monto', value: 'Se suman crédito Infonavit + bancario' },
                  { label: 'Enganche', value: 'Aplica saldo de Subcuenta' },
                  { label: 'Pago dividido', value: 'Infonavit por nómina, banco por aparte' },
                  { label: 'Financiamiento', value: 'Hasta 95% del valor del inmueble' },
                ],
                icon: '🤝',
              },
              {
                q: 'FOVISSSTE para Todos',
                a: [
                  { label: 'Cofinanciamiento', value: 'FOVISSSTE + banco para mayor monto' },
                  { label: 'Tasa', value: 'Fija en pesos, descuento vía nómina' },
                  { label: 'Plazo', value: '5-20 años con pagos fijos' },
                  { label: 'Financiamiento', value: 'Hasta 95% del valor' },
                ],
                icon: '🏛️',
              },
              {
                q: 'Tasa vs Plazo',
                a: [
                  { label: 'Comparar', value: 'Reducir tasa 0.5% vs reducir plazo 2 años' },
                  { label: 'Usar CAT', value: 'Muestra el costo real total' },
                  { label: 'Considera', value: 'Tu capacidad de pago a largo plazo' },
                ],
                icon: '⚖️',
              },
            ].map((faq, index) => (
              <Accordion
                key={index}
                sx={{
                  mb: 1.5,
                  backgroundColor: 'white',
                  borderRadius: '12px !important',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                  border: '1px solid #e2e8f0',
                  '&:before': {
                    display: 'none',
                  },
                  '&.Mui-expanded': {
                    margin: '0 0 12px 0 !important',
                    boxShadow: '0 4px 16px rgba(68, 44, 212, 0.12)',
                    borderColor: '#442cd4',
                  },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon sx={{ color: '#442cd4' }} />}
                  sx={{
                    minHeight: '56px',
                    '&.Mui-expanded': {
                      minHeight: '56px',
                      borderBottom: '1px solid #e2e8f0',
                    },
                    '& .MuiAccordionSummary-content': {
                      my: 1.5,
                      alignItems: 'center',
                      gap: 2,
                    },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '1.5rem',
                      flexShrink: 0,
                    }}
                  >
                    {faq.icon}
                  </Typography>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      color: '#0f172a',
                      fontSize: '1rem',
                    }}
                  >
                    {faq.q}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails
                  sx={{
                    pt: 2,
                    pb: 3,
                    px: 3,
                  }}
                >
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {faq.a.map((item: { label: string; value: string }, idx: number) => (
                      <Box key={idx} sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                        <Typography
                          sx={{
                            color: '#442cd4',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            minWidth: 'fit-content',
                            flexShrink: 0,
                          }}
                        >
                          {item.label}
                        </Typography>
                        <Typography
                          sx={{
                            color: '#475569',
                            lineHeight: 1.6,
                            fontSize: '0.9rem',
                          }}
                        >
                          {item.value}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        </Container>
      </Box>

      {/* Blog Section */}
      <Box id="blog" sx={{ py: { xs: 10, md: 14 }, backgroundColor: 'white', position: 'relative', overflow: 'hidden' }}>
        {/* Background decoration */}
        <Box
          sx={{
            position: 'absolute',
            top: -100,
            right: -100,
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(68, 44, 212, 0.05) 0%, rgba(255, 145, 77, 0.05) 100%)',
            filter: 'blur(60px)',
            pointerEvents: 'none',
          }}
        />
        <Container maxWidth="xl" sx={{ position: 'relative' }}>
          <Box sx={{ textAlign: 'center', mb: 10 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                backgroundColor: 'rgba(255, 145, 77, 0.1)',
                color: '#ff914d',
                px: 2.5,
                py: 1,
                borderRadius: 25,
                fontSize: '0.875rem',
                fontWeight: 600,
                mb: 3,
              }}
            >
              📚 Blog
            </Box>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: '2rem', md: '2.75rem' },
                fontWeight: 800,
                color: '#0f172a',
                mb: 2,
              }}
            >
              Aprende a decidir mejor
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: '#64748b',
                fontSize: '1.1rem',
                maxWidth: '600px',
                mx: 'auto',
              }}
            >
              Guías prácticas para entender tu crédito hipotecario
            </Typography>
          </Box>

          {/* Blog Carousel */}
          <Box sx={{ position: 'relative', maxWidth: '1000px', mx: 'auto' }}>
            <Box
              onClick={() => handleBlogClick(BLOG_POSTS[currentBlogIndex])}
              sx={{
                borderRadius: 4,
                overflow: 'hidden',
                backgroundColor: 'white',
                boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                border: '1px solid #f1f5f9',
                cursor: 'pointer',
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  boxShadow: '0 20px 40px rgba(68, 44, 212, 0.15)',
                  transform: 'translateY(-8px)',
                  '& .blog-image': {
                    transform: 'scale(1.08)',
                  },
                },
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  overflow: 'hidden',
                  height: '300px',
                  backgroundColor: '#f8fafc',
                }}
              >
                <Box
                  component="img"
                  src={BLOG_POSTS[currentBlogIndex].img}
                  alt={BLOG_POSTS[currentBlogIndex].title}
                  className="blog-image"
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.4s ease',
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    px: 2,
                    py: 1,
                    borderRadius: 20,
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: '#442cd4',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  }}
                >
                  {currentBlogIndex === 0 ? '🔥 Popular' : currentBlogIndex === 1 ? '📖 Guía' : '💡 Tips'}
                </Box>
              </Box>
              <Box sx={{ p: 5 }}>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 700,
                    color: '#0f172a',
                    mb: 2,
                    fontSize: { xs: '1.5rem', md: '1.75rem' },
                    lineHeight: 1.3,
                  }}
                >
                  {BLOG_POSTS[currentBlogIndex].title}
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: '#64748b',
                    lineHeight: 1.7,
                    fontSize: '1rem',
                  }}
                >
                  {BLOG_POSTS[currentBlogIndex].excerpt}
                </Typography>
              </Box>
            </Box>

            {/* Navigation Buttons */}
            <IconButton
              onClick={handlePrevBlog}
              sx={{
                position: 'absolute',
                left: { xs: -10, md: -20 },
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'white',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                '&:hover': {
                  backgroundColor: '#442cd4',
                  color: 'white',
                },
                zIndex: 2,
              }}
            >
              <ChevronLeftIcon />
            </IconButton>
            <IconButton
              onClick={handleNextBlog}
              sx={{
                position: 'absolute',
                right: { xs: -10, md: -20 },
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'white',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                '&:hover': {
                  backgroundColor: '#442cd4',
                  color: 'white',
                },
                zIndex: 2,
              }}
            >
              <ChevronRightIcon />
            </IconButton>

            {/* Pagination Dots */}
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5, mt: 4 }}>
              {BLOG_POSTS.map((_, index) => (
                <Box
                  key={index}
                  onClick={() => setCurrentBlogIndex(index)}
                  sx={{
                    width: currentBlogIndex === index ? 32 : 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: currentBlogIndex === index ? '#442cd4' : '#cbd5e1',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      backgroundColor: '#442cd4',
                    },
                  }}
                />
              ))}
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Newsletter Section - Minimalista */}
      <Box
        sx={{
          py: { xs: 4, md: 5 },
          backgroundColor: '#f8fafc',
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 3,
            }}
          >
            {/* Texto */}
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  color: '#0f172a',
                  mb: 0.5,
                  fontSize: { xs: '1.25rem', md: '1.5rem' },
                }}
              >
                Recibe las mejores tasas en tu correo
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: '#64748b',
                  fontSize: '0.95rem',
                }}
              >
                Novedades sobre créditos hipotecarios y propiedades
              </Typography>
            </Box>

            {/* Formulario inline */}
            <Box
              component="form"
              onSubmit={async (e: React.FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const email = formData.get('email') as string;

                if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                  setSnackbar({ open: true, message: 'Por favor ingresa un correo electrónico válido', severity: 'error' });
                  return;
                }

                try {
                  const response = await fetch('/api/newsletter', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email }),
                  });

                  const data = await response.json();

                  if (response.ok && data.success) {
                    setSnackbar({ open: true, message: '¡Gracias por suscribirte!', severity: 'success' });
                    (e.target as HTMLFormElement).reset();
                  } else {
                    setSnackbar({ open: true, message: data.error || 'Error al registrar tu suscripción.', severity: 'error' });
                  }
                } catch (error) {
                  console.error('Error:', error);
                  setSnackbar({ open: true, message: 'Error de conexión. Intenta más tarde.', severity: 'error' });
                }
              }}
              sx={{
                display: 'flex',
                gap: 1.5,
                width: { xs: '100%', md: 'auto' },
              }}
            >
              <Box
                component="input"
                type="email"
                name="email"
                placeholder="tu@correo.com"
                required
                sx={{
                  px: 2.5,
                  py: 1.5,
                  fontSize: '0.95rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: 1.5,
                  outline: 'none',
                  transition: 'all 0.2s ease',
                  fontFamily: 'inherit',
                  width: { xs: '100%', md: '280px' },
                  backgroundColor: 'white',
                  '&:focus': {
                    borderColor: '#442cd4',
                    boxShadow: '0 0 0 3px rgba(68, 44, 212, 0.08)',
                  },
                  '&::placeholder': {
                    color: '#94a3b8',
                  },
                }}
              />
              <Button
                type="submit"
                variant="contained"
                sx={{
                  px: 3,
                  py: 1.5,
                  backgroundColor: '#442cd4',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  textTransform: 'none',
                  borderRadius: 1.5,
                  boxShadow: 'none',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                  '&:hover': {
                    backgroundColor: '#3622a0',
                    boxShadow: '0 2px 8px rgba(68, 44, 212, 0.3)',
                  },
                }}
              >
                Suscribirme
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Footer - Minimalista */}
      <Box
        component="footer"
        sx={{
          backgroundColor: '#0f172a',
          color: 'white',
          py: 4,
        }}
      >
        <Container maxWidth="xl">
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 3,
            }}
          >
            {/* Logo y Copyright */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                component="img"
                src="/imgs/logotipo.png"
                alt="OIKY Logo"
                sx={{
                  height: 120,
                  width: 'auto',
                  objectFit: 'contain',
                }}
              />
              <Box>
                <Typography variant="body1" sx={{ fontWeight: 700, color: 'white', fontSize: '0.95rem' }}>
                  
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.75rem' }}>
                  © {new Date().getFullYear()} Todos los derechos reservados
                </Typography>
              </Box>
            </Box>

            {/* Links de navegación */}
            <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link
                onClick={() => handleNavClick('hero')}
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  transition: 'color 0.2s ease',
                  '&:hover': {
                    color: '#442cd4',
                  },
                }}
              >
                Inicio
              </Link>
              <Link
                onClick={() => handleNavClick('simulator')}
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  transition: 'color 0.2s ease',
                  '&:hover': {
                    color: '#442cd4',
                  },
                }}
              >
                Simulador
              </Link>
              <Link
                onClick={() => handleNavClick('faqs')}
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  transition: 'color 0.2s ease',
                  '&:hover': {
                    color: '#442cd4',
                  },
                }}
              >
                FAQ
              </Link>
              <Link
                onClick={() => handleNavClick('blog')}
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  transition: 'color 0.2s ease',
                  '&:hover': {
                    color: '#442cd4',
                  },
                }}
              >
                Blog
              </Link>
              <Link
                onClick={() => handleNavClick('about')}
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  transition: 'color 0.2s ease',
                  '&:hover': {
                    color: '#442cd4',
                  },
                }}
              >
                Quiénes somos
              </Link>
            </Box>

            {/* Social Media */}
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <IconButton
                size="small"
                sx={{
                  color: '#94a3b8',
                  '&:hover': {
                    color: '#442cd4',
                  },
                }}
              >
                <FacebookIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                sx={{
                  color: '#94a3b8',
                  '&:hover': {
                    color: '#442cd4',
                  },
                }}
              >
                <TwitterIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                sx={{
                  color: '#94a3b8',
                  '&:hover': {
                    color: '#442cd4',
                  },
                }}
              >
                <InstagramIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                sx={{
                  color: '#94a3b8',
                  '&:hover': {
                    color: '#442cd4',
                  },
                }}
              >
                <LinkedInIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <Box
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          sx={{
            position: 'fixed',
            bottom: 32,
            right: 32,
            zIndex: 999,
            width: 56,
            height: 56,
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #442cd4 0%, #5b3fd4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(68, 44, 212, 0.4)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 12px 32px rgba(68, 44, 212, 0.5)',
            },
          }}
        >
          <ArrowUpwardIcon sx={{ color: 'white', fontSize: '1.5rem' }} />
        </Box>
      )}

      {/* Amortization Table Modal */}
      {selectedProductForAmortization && (
        <AmortizationTableModal
          open={amortizationModalOpen}
          onClose={() => {
            setAmortizationModalOpen(false);
            setSelectedProductForAmortization(null);
          }}
          product={selectedProductForAmortization}
          loanAmount={loanAmount}
          termYears={term}
        />
      )}

      {/* Blog Modal */}
      <Dialog
        open={blogModalOpen}
        onClose={() => setBlogModalOpen(false)}
        maxWidth="md"
        fullWidth
        scroll="paper"
        PaperProps={{
          sx: {
            maxHeight: '90vh',
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle sx={{ m: 0, p: 0, position: 'relative' }}>
          {selectedBlogPost && (
            <Box>
              <Box
                component="img"
                src={selectedBlogPost.img}
                alt={selectedBlogPost.title}
                sx={{
                  width: '100%',
                  height: '300px',
                  objectFit: 'cover',
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
                  p: 4,
                }}
              >
                <Typography
                  variant="h3"
                  sx={{
                    color: 'white',
                    fontWeight: 800,
                    fontSize: { xs: '1.75rem', md: '2.25rem' },
                    lineHeight: 1.2,
                    textShadow: '0 2px 10px rgba(0,0,0,0.5)',
                  }}
                >
                  {selectedBlogPost.title}
                </Typography>
              </Box>
            </Box>
          )}
          <IconButton
            onClick={() => setBlogModalOpen(false)}
            sx={{
              position: 'absolute',
              right: 16,
              top: 16,
              color: 'white',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              backdropFilter: 'blur(10px)',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          {selectedBlogPost && (
            <Box sx={{ px: { xs: 3, md: 6 }, py: { xs: 4, md: 5 } }}>
              {selectedBlogPost.content.split('\n').map((line, index) => {
                // Parse markdown-style content
                if (line.startsWith('# ')) {
                  return (
                    <Typography
                      key={index}
                      variant="h1"
                      sx={{
                        fontSize: { xs: '1.75rem', md: '2.25rem' },
                        fontWeight: 800,
                        color: '#0f172a',
                        mt: index > 0 ? 6 : 0,
                        mb: 3,
                        lineHeight: 1.2,
                      }}
                    >
                      {line.substring(2)}
                    </Typography>
                  );
                } else if (line.startsWith('## ')) {
                  return (
                    <Typography
                      key={index}
                      variant="h2"
                      sx={{
                        fontSize: { xs: '1.35rem', md: '1.65rem' },
                        fontWeight: 700,
                        color: '#442cd4',
                        mt: 5,
                        mb: 2.5,
                        lineHeight: 1.3,
                        pb: 1,
                        borderBottom: '2px solid rgba(68, 44, 212, 0.1)',
                      }}
                    >
                      {line.substring(3)}
                    </Typography>
                  );
                } else if (line.startsWith('### ')) {
                  return (
                    <Typography
                      key={index}
                      variant="h3"
                      sx={{
                        fontSize: { xs: '1.15rem', md: '1.35rem' },
                        fontWeight: 700,
                        color: '#1e293b',
                        mt: 3.5,
                        mb: 2,
                        lineHeight: 1.4,
                      }}
                    >
                      {line.substring(4)}
                    </Typography>
                  );
                } else if (line.startsWith('- ')) {
                  return (
                    <Box
                      key={index}
                      sx={{
                        display: 'flex',
                        gap: 1.5,
                        mb: 1.5,
                        pl: 2,
                      }}
                    >
                      <Typography sx={{ color: '#442cd4', fontWeight: 700, fontSize: '1.1rem', lineHeight: 1.8 }}>
                        •
                      </Typography>
                      <Typography
                        sx={{
                          color: '#475569',
                          lineHeight: 1.8,
                          fontSize: '1.05rem',
                          flex: 1,
                          '& strong': { fontWeight: 700, color: '#0f172a' },
                        }}
                        dangerouslySetInnerHTML={{
                          __html: line
                            .substring(2)
                            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                            .replace(/→/g, '→'),
                        }}
                      />
                    </Box>
                  );
                } else if (line.match(/^\d+\.\s/)) {
                  const number = line.match(/^(\d+)\.\s/)![1];
                  const text = line.substring(number.length + 2);
                  return (
                    <Box
                      key={index}
                      sx={{
                        display: 'flex',
                        gap: 1.5,
                        mb: 1.5,
                        pl: 2,
                      }}
                    >
                      <Box
                        sx={{
                          minWidth: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          backgroundColor: 'rgba(68, 44, 212, 0.1)',
                          color: '#442cd4',
                          fontWeight: 700,
                          fontSize: '0.9rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {number}
                      </Box>
                      <Typography
                        sx={{
                          color: '#475569',
                          lineHeight: 1.8,
                          fontSize: '1.05rem',
                          flex: 1,
                          pt: 0.3,
                          '& strong': { fontWeight: 700, color: '#0f172a' },
                        }}
                        dangerouslySetInnerHTML={{
                          __html: text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'),
                        }}
                      />
                    </Box>
                  );
                } else if (line.trim() === '') {
                  return <Box key={index} sx={{ height: '1rem' }} />;
                } else if (line.includes('**')) {
                  return (
                    <Typography
                      key={index}
                      sx={{
                        color: '#334155',
                        lineHeight: 1.8,
                        fontSize: '1.05rem',
                        mb: 2,
                        '& strong': { fontWeight: 700, color: '#0f172a', backgroundColor: 'rgba(255, 145, 77, 0.1)', px: 0.5, borderRadius: 0.5 },
                      }}
                      dangerouslySetInnerHTML={{
                        __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'),
                      }}
                    />
                  );
                } else {
                  return (
                    <Typography
                      key={index}
                      sx={{
                        color: '#475569',
                        lineHeight: 1.8,
                        fontSize: '1.05rem',
                        mb: 2,
                      }}
                    >
                      {line}
                    </Typography>
                  );
                }
              })}

              {/* CTA Section at the end */}
              <Box
                sx={{
                  mt: 6,
                  p: 4,
                  borderRadius: 3,
                  background: 'linear-gradient(135deg, rgba(68, 44, 212, 0.05) 0%, rgba(255, 145, 77, 0.05) 100%)',
                  border: '2px solid rgba(68, 44, 212, 0.1)',
                  textAlign: 'center',
                }}
              >
                <Typography variant="h5" sx={{ fontWeight: 700, color: '#0f172a', mb: 2 }}>
                  ¿Listo para comparar opciones?
                </Typography>
                <Typography sx={{ color: '#64748b', mb: 3, fontSize: '1.05rem' }}>
                  Usa nuestro simulador para encontrar el mejor crédito hipotecario para ti
                </Typography>
                <Button
                  onClick={() => {
                    setBlogModalOpen(false);
                    handleNavClick('simulador');
                  }}
                  variant="contained"
                  size="large"
                  sx={{
                    px: 4,
                    py: 1.5,
                    background: 'linear-gradient(135deg, #442cd4 0%, #6b46f0 100%)',
                    color: 'white',
                    fontWeight: 700,
                    textTransform: 'none',
                    fontSize: '1.05rem',
                    borderRadius: 25,
                    boxShadow: '0 4px 12px rgba(68, 44, 212, 0.3)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #3622a0 0%, #5a38c9 100%)',
                      boxShadow: '0 6px 16px rgba(68, 44, 212, 0.4)',
                    },
                  }}
                >
                  Ir al Simulador
                </Button>
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>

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
              <Box sx={{ p: 3, background: '#f8fafc', borderRadius: 3, mb: 2 }}>
                <Typography variant="h6" gutterBottom fontWeight={700}>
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
              borderRadius: 3,
              borderColor: '#cbd5e1',
              color: '#475569',
            }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirmSelection}
            variant="contained"
            sx={{
              textTransform: 'none',
              borderRadius: 3,
              backgroundColor: '#ff914d',
              '&:hover': {
                backgroundColor: '#ea6a0f',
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

      {/* General Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{
          vertical: 'top',
          horizontal: snackbar.severity === 'error' ? 'right' : 'center'
        }}
        sx={{
          mt: 8,
          '& .MuiSnackbarContent-root': {
            minWidth: '400px',
          },
        }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            width: '100%',
            minWidth: { xs: '320px', sm: '420px' },
            fontSize: '1rem',
            fontWeight: 500,
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
            '& .MuiAlert-icon': {
              fontSize: '1.5rem',
            },
            '& .MuiAlert-message': {
              fontSize: '1rem',
              py: 0.5,
            },
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Update Notification */}
      <UpdateNotification
        show={showUpdateNotification}
        onClose={() => setShowUpdateNotification(false)}
      />
    </Box>
  );
}
