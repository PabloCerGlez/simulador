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

export function generateAmortizationPDF(data: PDFData) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Colores
  const primaryColor: [number, number, number] = [68, 44, 212]; // #442cd4
  const accentColor: [number, number, number] = [255, 145, 77]; // #ff914d

  // Colores de marca de bancos
  const getBankColor = (bankName: string): [number, number, number] => {
    const bankColors: { [key: string]: [number, number, number] } = {
      'Banorte': [236, 0, 41],      // #EC0029
      'BBVA': [20, 84, 156],         // #14549C
      'HSBC': [219, 0, 17],          // #DB0011
      'Santander': [218, 41, 28],    // #DA291C
      'Scotiabank': [228, 28, 35],   // #E41C23
      'Banamex': [16, 75, 132],      // #104B84
      'Afirme': [0, 122, 51],        // #007A33
      'Banregio': [232, 119, 34],    // #E87722
      'Inbursa': [0, 44, 95],        // #002C5F
      'Bancoppel': [255, 210, 0],    // #FFD200
    };

    const bankKey = Object.keys(bankColors).find(
      key => bankName.toLowerCase().includes(key.toLowerCase())
    );

    return bankKey ? bankColors[bankKey] : primaryColor;
  };

  // Calcular costos de un solo pago
  const IVA = 0.16;
  const openingCommissionAmount = data.loanAmount * (data.openingCommission / 100);
  const openingCommissionWithVAT = openingCommissionAmount * (1 + IVA);
  const notaryFees = data.propertyValue * 0.08;
  const appraisal = 5000;
  const totalOneTimeCosts = openingCommissionWithVAT + notaryFees + appraisal;

  // Header con logo y nombre de plataforma
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 40, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('Simulador Hipotecario', pageWidth / 2, 20, { align: 'center' });

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Tu comparador de créditos hipotecarios', pageWidth / 2, 30, { align: 'center' });

  // Título del documento centrado
  doc.setTextColor(68, 44, 212);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Tabla de Amortización', pageWidth / 2, 55, { align: 'center' });

  // Información del producto con color de marca del banco (centrado y destacado)
  const bankColor = getBankColor(data.bank);

  // Box con fondo para destacar el banco y producto
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(14, 62, pageWidth - 28, 20, 3, 3, 'F');

  doc.setFontSize(16);
  doc.setTextColor(...bankColor);
  doc.setFont('helvetica', 'bold');
  doc.text(data.bank, pageWidth / 2, 72, { align: 'center' });

  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'normal');
  doc.text(data.productName, pageWidth / 2, 78, { align: 'center' });

  // Datos del cliente (si existen)
  let yPos = 85;
  if (data.userEmail || data.userState || data.userMunicipality) {
    doc.setFillColor(248, 249, 250);
    doc.roundedRect(14, yPos, pageWidth - 28, 18, 3, 3, 'F');

    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    doc.setFont('helvetica', 'bold');
    doc.text('Datos del Cliente', 20, yPos + 7);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    yPos += 14;

    if (data.userEmail) {
      doc.text(`Email: ${data.userEmail}`, 20, yPos);
    }
    if (data.userState && data.userMunicipality) {
      doc.text(`Ubicación: ${data.userMunicipality}, ${data.userState}`, pageWidth / 2, yPos);
    }

    yPos += 10;
  }

  // Resumen del crédito
  yPos = yPos > 85 ? yPos : 85;
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(14, yPos, pageWidth - 28, 45, 3, 3, 'F');

  doc.setFontSize(12);
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.text('Resumen del Crédito', 20, yPos + 10);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 60, 60);

  const col1X = 20;
  const col2X = pageWidth / 2;
  yPos += 20;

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
  yPos += 25;
  doc.setFillColor(...accentColor);
  doc.roundedRect(14, yPos, pageWidth - 28, 35, 3, 3, 'F');

  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('Totales', 20, yPos + 10);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  yPos += 18;

  doc.text(`Total a Pagar: ${formatCurrencyPDF(data.totalPayments)}`, 20, yPos);
  doc.text(`Capital: ${formatCurrencyPDF(data.totalPrincipal)}`, col2X, yPos);
  doc.text(`Intereses: ${formatCurrencyPDF(data.totalInterest)}`, 20, yPos + 7);
  doc.text(`Seguros: ${formatCurrencyPDF(data.totalInsurance)}`, col2X, yPos + 7);

  // Sección de Costos de Un Solo Pago
  yPos += 25;

  // Título de la sección
  doc.setFontSize(12);
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.text('Costos de Un Solo Pago (Inicial)', 20, yPos);

  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text('Estos gastos se pagan UNA SOLA VEZ al inicio del crédito', 20, yPos + 6);

  yPos += 15;

  // Grid de costos con cajas individuales
  const boxWidth = (pageWidth - 28 - 9) / 3; // 3 cajas con espacio entre ellas
  const boxHeight = 28;
  const boxSpacing = 3;

  // Caja 1: Comisión de Apertura
  doc.setFillColor(255, 248, 225);
  doc.roundedRect(14, yPos, boxWidth, boxHeight, 2, 2, 'F');
  doc.setDrawColor(255, 210, 0);
  doc.setLineWidth(0.5);
  doc.roundedRect(14, yPos, boxWidth, boxHeight, 2, 2, 'S');

  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.setFont('helvetica', 'bold');
  doc.text('Comisión de Apertura', 14 + boxWidth / 2, yPos + 7, { align: 'center' });

  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text('(con IVA 16%)', 14 + boxWidth / 2, yPos + 12, { align: 'center' });

  doc.setFontSize(11);
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrencyPDF(openingCommissionWithVAT), 14 + boxWidth / 2, yPos + 21, { align: 'center' });

  // Caja 2: Gastos Notariales
  const box2X = 14 + boxWidth + boxSpacing;
  doc.setFillColor(255, 248, 225);
  doc.roundedRect(box2X, yPos, boxWidth, boxHeight, 2, 2, 'F');
  doc.setDrawColor(255, 210, 0);
  doc.roundedRect(box2X, yPos, boxWidth, boxHeight, 2, 2, 'S');

  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.setFont('helvetica', 'bold');
  doc.text('Gastos Notariales', box2X + boxWidth / 2, yPos + 7, { align: 'center' });

  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text('(8% del valor)', box2X + boxWidth / 2, yPos + 12, { align: 'center' });

  doc.setFontSize(11);
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrencyPDF(notaryFees), box2X + boxWidth / 2, yPos + 21, { align: 'center' });

  // Caja 3: Avalúo
  const box3X = box2X + boxWidth + boxSpacing;
  doc.setFillColor(255, 248, 225);
  doc.roundedRect(box3X, yPos, boxWidth, boxHeight, 2, 2, 'F');
  doc.setDrawColor(255, 210, 0);
  doc.roundedRect(box3X, yPos, boxWidth, boxHeight, 2, 2, 'S');

  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.setFont('helvetica', 'bold');
  doc.text('Avalúo', box3X + boxWidth / 2, yPos + 7, { align: 'center' });

  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text('(costo fijo aprox.)', box3X + boxWidth / 2, yPos + 12, { align: 'center' });

  doc.setFontSize(11);
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrencyPDF(appraisal), box3X + boxWidth / 2, yPos + 21, { align: 'center' });

  // Caja de TOTAL INICIAL (más grande y destacada)
  yPos += boxHeight + 8;
  doc.setFillColor(227, 242, 253); // Azul claro
  doc.roundedRect(14, yPos, pageWidth - 28, 22, 3, 3, 'F');
  doc.setDrawColor(...primaryColor);
  doc.setLineWidth(1);
  doc.roundedRect(14, yPos, pageWidth - 28, 22, 3, 3, 'S');

  doc.setFontSize(11);
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL COSTOS INICIALES:', pageWidth / 2 - 30, yPos + 13, { align: 'center' });

  doc.setFontSize(14);
  doc.text(formatCurrencyPDF(totalOneTimeCosts), pageWidth / 2 + 30, yPos + 13, { align: 'center' });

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
    startY: yPos + 20,
    head: [['Mes', 'Fecha', 'Saldo Inicial', 'Capital', 'Interés', 'Seguros', 'Pago Total', 'Saldo Final']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: primaryColor,
      fontSize: 7,
      fontStyle: 'bold',
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 6,
      cellPadding: 1.5,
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
    margin: { left: 14, right: 14 },
  });

  // Footer en cada página
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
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
