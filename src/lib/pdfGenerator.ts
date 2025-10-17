import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { AmortizationRow } from './amortization';
import { formatDateMX } from './amortization';

export interface PDFData {
  productName: string;
  bank: string;
  loanAmount: number;
  propertyValue: number;
  termYears: number;
  annualRate: number;
  cat: number;
  openingCommission: number;
  totalPayments: number;
  totalPrincipal: number;
  totalInterest: number;
  totalInsurance: number;
  amortizationTable: AmortizationRow[];
  // Datos del formulario
  userEmail?: string;
  userState?: string;
  userMunicipality?: string;
  downPayment?: number;
}

export async function generateAmortizationPDF(data: PDFData) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;

  // Colores
  const primaryColor: [number, number, number] = [68, 44, 212]; // #442cd4
  const accentColor: [number, number, number] = [255, 145, 77]; // #ff914d

  // Cargar logotipo
  let logoImg: HTMLImageElement | null = null;
  let logoLoaded = false;

  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => {
        logoImg = img;
        logoLoaded = true;
        console.log('✓ Logo cargado exitosamente para PDF amortización:', img.width, 'x', img.height);
        resolve();
      };
      img.onerror = (err) => {
        console.error('✗ Error al cargar logo para PDF amortización:', err);
        reject(err);
      };
      img.src = window.location.origin + '/imgs/logotipo.png';
    });
  } catch (error) {
    console.warn('No se pudo cargar el logo para el PDF de amortización:', error);
    logoLoaded = false;
  }

  // Colores de marca de bancos
  const getBankColor = (bankName: string): [number, number, number] => {
    const bankColors: { [key: string]: [number, number, number] } = {
      'Banorte': [236, 0, 41],
      'BBVA': [20, 84, 156],
      'HSBC': [219, 0, 17],
      'Santander': [218, 41, 28],
      'Scotiabank': [228, 28, 35],
      'Banamex': [16, 75, 132],
      'Afirme': [0, 122, 51],
      'Banregio': [232, 119, 34],
      'Inbursa': [0, 44, 95],
      'Bancoppel': [255, 210, 0],
    };

    const bankKey = Object.keys(bankColors).find(
      key => bankName.toLowerCase().includes(key.toLowerCase())
    );

    return bankKey ? bankColors[bankKey] : primaryColor;
  };

  // Calcular costos de un solo pago (6% como en la ventana modal)
  const IVA = 0.16;
  const openingCommissionAmount = data.loanAmount * (data.openingCommission / 100);
  const openingCommissionWithVAT = openingCommissionAmount * (1 + IVA);
  const notaryFees = data.propertyValue * 0.06; // 6% como en la modal
  const appraisal = 5000;
  const totalOneTimeCosts = openingCommissionWithVAT + notaryFees + appraisal;

  // Header con fondo gris claro
  doc.setFillColor(248, 249, 250);
  doc.rect(0, 0, pageWidth, 45, 'F');

  // Logo en el encabezado
  if (logoLoaded && logoImg) {
    try {
      doc.addImage(logoImg, 'PNG', margin, 8, 55, 28);
      console.log('✓ Logo agregado en header del PDF de amortización');
    } catch (e) {
      console.error('Error al agregar logo en header:', e);
    }
  }

  // Título del documento
  doc.setTextColor(68, 44, 212);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Tabla de Amortización', pageWidth / 2, 18, { align: 'center' });

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text('OIKY - Simulador Hipotecario', pageWidth / 2, 28, { align: 'center' });

  // Línea separadora
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.5);
  doc.line(0, 45, pageWidth, 45);

  // Información del producto con color de marca del banco (centrado y destacado)
  const bankColor = getBankColor(data.bank);

  // Box con fondo para destacar el banco y producto
  let yPos = 55;
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(margin, yPos, pageWidth - (margin * 2), 24, 3, 3, 'F');
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, yPos, pageWidth - (margin * 2), 24, 3, 3, 'S');

  doc.setFontSize(14);
  doc.setTextColor(...bankColor);
  doc.setFont('helvetica', 'bold');
  doc.text(data.bank, pageWidth / 2, yPos + 11, { align: 'center' });

  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.setFont('helvetica', 'normal');
  doc.text(data.productName, pageWidth / 2, yPos + 18, { align: 'center' });

  yPos += 35;

  // Datos del cliente (si existen) - opcional
  if (data.userEmail || data.userState || data.userMunicipality) {
    doc.setFillColor(248, 249, 250);
    doc.roundedRect(margin, yPos, pageWidth - (margin * 2), 22, 3, 3, 'F');
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.5);
    doc.roundedRect(margin, yPos, pageWidth - (margin * 2), 22, 3, 3, 'S');

    doc.setFontSize(9);
    doc.setTextColor(68, 44, 212);
    doc.setFont('helvetica', 'bold');
    doc.text('Datos del Cliente', margin + 8, yPos + 9);

    doc.setFontSize(8);
    doc.setTextColor(80, 80, 80);
    doc.setFont('helvetica', 'normal');

    if (data.userEmail) {
      doc.text(`Email: ${data.userEmail}`, margin + 8, yPos + 16);
    }
    if (data.userState && data.userMunicipality) {
      doc.text(`Ubicación: ${data.userMunicipality}, ${data.userState}`, pageWidth / 2 + 8, yPos + 16);
    }

    yPos += 32;
  }

  // Resumen del crédito
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(margin, yPos, pageWidth - (margin * 2), 52, 3, 3, 'F');
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, yPos, pageWidth - (margin * 2), 52, 3, 3, 'S');

  doc.setFontSize(12);
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.text('Resumen del Crédito', margin + 8, yPos + 11);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 60, 60);

  const col1X = margin + 8;
  const col2X = pageWidth / 2 + 8;
  yPos += 22;

  // Primera columna
  doc.setFont('helvetica', 'bold');
  doc.text('Valor Vivienda:', col1X, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(formatCurrencyPDF(data.propertyValue), col1X + 40, yPos);

  doc.setFont('helvetica', 'bold');
  doc.text('Monto del Crédito:', col1X, yPos + 7);
  doc.setFont('helvetica', 'normal');
  doc.text(formatCurrencyPDF(data.loanAmount), col1X + 40, yPos + 7);

  if (data.downPayment) {
    doc.setFont('helvetica', 'bold');
    doc.text('Enganche:', col1X, yPos + 14);
    doc.setFont('helvetica', 'normal');
    doc.text(`${data.downPayment}%`, col1X + 40, yPos + 14);
  }

  // Segunda columna
  doc.setFont('helvetica', 'bold');
  doc.text('Plazo:', col2X, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(`${data.termYears} años`, col2X + 25, yPos);

  doc.setFont('helvetica', 'bold');
  doc.text('Tasa Anual:', col2X, yPos + 7);
  doc.setFont('helvetica', 'normal');
  doc.text(`${data.annualRate.toFixed(2)}%`, col2X + 25, yPos + 7);

  doc.setFont('helvetica', 'bold');
  doc.text('CAT:', col2X, yPos + 14);
  doc.setFont('helvetica', 'normal');
  doc.text(`${data.cat.toFixed(2)}%`, col2X + 25, yPos + 14);

  // Totales
  yPos += 28;
  doc.setFillColor(...accentColor);
  doc.roundedRect(margin, yPos, pageWidth - (margin * 2), 37, 3, 3, 'F');

  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('Totales', margin + 8, yPos + 11);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  yPos += 20;

  doc.text(`Total a Pagar: ${formatCurrencyPDF(data.totalPayments)}`, margin + 8, yPos);
  doc.text(`Capital: ${formatCurrencyPDF(data.totalPrincipal)}`, col2X, yPos);
  doc.text(`Intereses: ${formatCurrencyPDF(data.totalInterest)}`, margin + 8, yPos + 8);
  doc.text(`Seguros: ${formatCurrencyPDF(data.totalInsurance)}`, col2X, yPos + 8);

  // Sección de Costos de Un Solo Pago
  yPos += 28;

  // Título de la sección
  doc.setFontSize(12);
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.text('Costos de Un Solo Pago (Inicial)', margin + 8, yPos);

  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text('Estos gastos se pagan UNA SOLA VEZ al inicio del crédito', margin + 8, yPos + 7);

  yPos += 17;

  // Grid de costos con cajas individuales
  const boxWidth = (pageWidth - (margin * 2) - 8) / 3; // 3 cajas con espacio entre ellas
  const boxHeight = 30;
  const boxSpacing = 4;

  // Caja 1: Comisión de Apertura
  doc.setFillColor(255, 248, 225);
  doc.roundedRect(margin, yPos, boxWidth, boxHeight, 2, 2, 'F');
  doc.setDrawColor(255, 210, 0);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, yPos, boxWidth, boxHeight, 2, 2, 'S');

  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.setFont('helvetica', 'bold');
  doc.text('Comisión de Apertura', margin + boxWidth / 2, yPos + 8, { align: 'center' });

  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text('(con IVA 16%)', margin + boxWidth / 2, yPos + 13, { align: 'center' });

  doc.setFontSize(11);
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrencyPDF(openingCommissionWithVAT), margin + boxWidth / 2, yPos + 22, { align: 'center' });

  // Caja 2: Gastos Notariales
  const box2X = margin + boxWidth + boxSpacing;
  doc.setFillColor(255, 248, 225);
  doc.roundedRect(box2X, yPos, boxWidth, boxHeight, 2, 2, 'F');
  doc.setDrawColor(255, 210, 0);
  doc.roundedRect(box2X, yPos, boxWidth, boxHeight, 2, 2, 'S');

  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.setFont('helvetica', 'bold');
  doc.text('Gastos Notariales', box2X + boxWidth / 2, yPos + 8, { align: 'center' });

  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text('(6% del valor)', box2X + boxWidth / 2, yPos + 13, { align: 'center' });

  doc.setFontSize(11);
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrencyPDF(notaryFees), box2X + boxWidth / 2, yPos + 22, { align: 'center' });

  // Caja 3: Avalúo
  const box3X = box2X + boxWidth + boxSpacing;
  doc.setFillColor(255, 248, 225);
  doc.roundedRect(box3X, yPos, boxWidth, boxHeight, 2, 2, 'F');
  doc.setDrawColor(255, 210, 0);
  doc.roundedRect(box3X, yPos, boxWidth, boxHeight, 2, 2, 'S');

  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.setFont('helvetica', 'bold');
  doc.text('Avalúo', box3X + boxWidth / 2, yPos + 8, { align: 'center' });

  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text('(costo fijo aprox.)', box3X + boxWidth / 2, yPos + 13, { align: 'center' });

  doc.setFontSize(11);
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrencyPDF(appraisal), box3X + boxWidth / 2, yPos + 22, { align: 'center' });

  // Caja de TOTAL INICIAL (más grande y destacada)
  yPos += boxHeight + 10;
  doc.setFillColor(227, 242, 253); // Azul claro
  doc.roundedRect(margin, yPos, pageWidth - (margin * 2), 24, 3, 3, 'F');
  doc.setDrawColor(...primaryColor);
  doc.setLineWidth(1);
  doc.roundedRect(margin, yPos, pageWidth - (margin * 2), 24, 3, 3, 'S');

  doc.setFontSize(11);
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL COSTOS INICIALES:', pageWidth / 2 - 30, yPos + 14, { align: 'center' });

  doc.setFontSize(14);
  doc.text(formatCurrencyPDF(totalOneTimeCosts), pageWidth / 2 + 30, yPos + 14, { align: 'center' });

  // Tabla de amortización
  const tableData = data.amortizationTable.map((row) => [
    row.period.toString(),
    formatDateMX(row.paymentDate),
    formatCurrencyPDF(row.initialBalance),
    formatCurrencyPDF(row.principalPayment),
    formatCurrencyPDF(row.interestPayment),
    formatCurrencyPDF(row.insurancePayment),
    formatCurrencyPDF(row.totalPayment),
    formatCurrencyPDF(row.remainingBalance),
  ]);

  autoTable(doc, {
    startY: yPos + 32,
    head: [['Mes', 'Fecha', 'Saldo Inicial', 'Capital', 'Interés', 'Seguros', 'Pago Total', 'Saldo Final']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: primaryColor,
      fontSize: 7,
      fontStyle: 'bold',
      halign: 'center',
      cellPadding: 3,
    },
    bodyStyles: {
      fontSize: 6,
      cellPadding: 2,
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      1: { halign: 'center', cellWidth: 20 },
      2: { halign: 'right', cellWidth: 25 },
      3: { halign: 'right', cellWidth: 22 },
      4: { halign: 'right', cellWidth: 22 },
      5: { halign: 'right', cellWidth: 22 },
      6: { halign: 'right', cellWidth: 25, fontStyle: 'bold' },
      7: { halign: 'right', cellWidth: 25 },
    },
    alternateRowStyles: {
      fillColor: [248, 249, 250],
    },
    didParseCell: (data) => {
      // Destacar cada 12 meses (años completos)
      if (data.section === 'body' && data.row.index % 12 === 11) {
        data.cell.styles.fillColor = [255, 251, 240];
        data.cell.styles.fontStyle = 'bold';
      }
    },
    margin: { left: margin, right: margin },
  });

  // Agregar marca de agua y footer en cada página
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    // Marca de agua centrada
    if (logoLoaded && logoImg) {
      try {
        const watermarkW = 150;
        const watermarkH = 75;
        const watermarkX = (pageWidth - watermarkW) / 2;
        const watermarkY = (pageHeight - watermarkH) / 2;

        doc.saveGraphicsState();
        doc.setGState(new doc.GState({ opacity: 0.08 }));
        doc.addImage(logoImg, 'PNG', watermarkX, watermarkY, watermarkW, watermarkH);
        doc.restoreGraphicsState();
      } catch (e) {
        console.error('Error al agregar marca de agua en página', i, ':', e);
      }
    }

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Página ${i} de ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
    doc.text(
      `Generado el ${new Date().toLocaleDateString('es-MX')}`,
      pageWidth - 14,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'right' }
    );
  }

  // Descargar
  const fileName = `tabla-amortizacion-${data.bank.replace(/\s+/g, '-')}-${Date.now()}.pdf`;
  doc.save(fileName);
}

function formatCurrencyPDF(amount: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
