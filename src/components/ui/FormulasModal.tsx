'use client';

import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Divider,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Close as CloseIcon,
  ExpandMore as ExpandMoreIcon,
  Calculate as CalculateIcon,
  AttachMoney as MoneyIcon,
  TrendingUp as TrendingIcon,
  Info as InfoIcon,
} from '@mui/icons-material';

interface FormulasModalProps {
  open: boolean;
  onClose: () => void;
}

export function FormulasModal({ open, onClose }: FormulasModalProps) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalculateIcon sx={{ color: '#442cd4' }} />
            <Typography variant="h6" fontWeight={700} sx={{ color: '#442cd4' }}>
              Fórmulas y Datos Interesantes
            </Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        {/* Fórmulas Principales */}
        <Accordion defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CalculateIcon sx={{ color: '#ff914d', fontSize: 20 }} />
              <Typography variant="subtitle1" fontWeight={600}>
                Fórmulas Principales
              </Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Pago Mensual */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#442cd4', mb: 1 }}>
                  Pago Mensual (Sistema Francés)
                </Typography>
                <Box sx={{ p: 2, backgroundColor: '#f8f9fa', borderRadius: 2, fontFamily: 'monospace', fontSize: '0.875rem' }}>
                  <Typography component="div" sx={{ mb: 1 }}>
                    <strong>Pago Mensual = [C × i] / [1 - (1 + i)^(-n)]</strong>
                  </Typography>
                  <Typography variant="caption" component="div" sx={{ mt: 1 }}>
                    Donde:<br />
                    • C = Capital (Monto a Financiar)<br />
                    • i = Tasa de interés mensual (Tasa Anual / 12 / 100)<br />
                    • n = Número de pagos (Años × 12)
                  </Typography>
                  <Typography variant="caption" component="div" sx={{ mt: 1, color: '#2e7d32' }}>
                    📌 Ejemplo: Capital $2,000,000, Tasa 10.5% anual, 20 años<br />
                    i = 10.5 / 12 / 100 = 0.00875<br />
                    n = 20 × 12 = 240 meses<br />
                    Pago = [$2,000,000 × 0.00875] / [1 - (1.00875)^(-240)] = <strong>$20,016 MXN</strong>
                  </Typography>
                </Box>
              </Box>

              {/* Costo Total */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#442cd4', mb: 1 }}>
                  Costo Total del Crédito
                </Typography>
                <Box sx={{ p: 2, backgroundColor: '#f8f9fa', borderRadius: 2, fontFamily: 'monospace', fontSize: '0.875rem' }}>
                  <Typography component="div" sx={{ mb: 1 }}>
                    <strong>Costo Total = (Pago Mensual × n) + Gastos Iniciales</strong>
                  </Typography>
                  <Typography variant="caption" component="div" sx={{ mt: 1 }}>
                    Gastos Iniciales incluyen:<br />
                    • Comisión por Apertura (0.5% - 3% del crédito)<br />
                    • Avalúo ($5,000 - $8,000 MXN, <strong>VARIABLE</strong>)<br />
                    • Gastos Notariales (4% - 6% del valor, <strong>VARIABLE</strong>)<br />
                    • Investigación crediticia ($1,500 - $3,000 MXN)
                  </Typography>
                </Box>
              </Box>

              {/* Monto a Financiar */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#442cd4', mb: 1 }}>
                  Monto a Financiar
                </Typography>
                <Box sx={{ p: 2, backgroundColor: '#f8f9fa', borderRadius: 2, fontFamily: 'monospace', fontSize: '0.875rem' }}>
                  <Typography component="div" sx={{ mb: 1 }}>
                    <strong>Monto = Valor Vivienda × (1 - % Enganche / 100)</strong>
                  </Typography>
                  <Typography variant="caption" component="div" sx={{ mt: 1, color: '#2e7d32' }}>
                    📌 Ejemplo: Vivienda $3,000,000, Enganche 20%<br />
                    Monto = $3,000,000 × (1 - 20/100) = $3,000,000 × 0.80 = <strong>$2,400,000 MXN</strong>
                  </Typography>
                </Box>
              </Box>

              {/* Seguros */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#442cd4', mb: 1 }}>
                  Seguros Mensuales (<strong>COSTO VARIABLE</strong>)
                </Typography>
                <Box sx={{ p: 2, backgroundColor: '#f8f9fa', borderRadius: 2, fontFamily: 'monospace', fontSize: '0.875rem' }}>
                  <Typography component="div" sx={{ mb: 1 }}>
                    <strong>Seguro Mensual = Saldo Insoluto × (Tasa Anual / 12)</strong>
                  </Typography>
                  <Typography variant="caption" component="div" sx={{ mt: 1 }}>
                    Tipos de seguros:<br />
                    • Seguro de Vida: ~0.045% anual (varía según edad/salud)<br />
                    • Seguro de Daños: ~0.027% anual (varía según ubicación/tipo)<br />
                    • <strong>Total aproximado: 0.072% anual</strong>
                  </Typography>
                  <Typography variant="caption" component="div" sx={{ mt: 1, color: '#2e7d32' }}>
                    📌 Ejemplo: Saldo $2,000,000<br />
                    Seguro = $2,000,000 × (0.072% / 12) = <strong>$120 MXN/mes</strong><br />
                    ⚠️ Este costo DISMINUYE cada mes conforme pagas el crédito
                  </Typography>
                </Box>
              </Box>
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Tipos de Gastos */}
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <MoneyIcon sx={{ color: '#ff914d', fontSize: 20 }} />
              <Typography variant="subtitle1" fontWeight={600}>
                Tipos de Gastos en un Crédito Hipotecario
              </Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Gastos Únicos */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#442cd4', mb: 1 }}>
                  💰 Gastos Únicos (Al inicio)
                </Typography>
                <Box component="ul" sx={{ pl: 3, m: 0 }}>
                  <li><strong>Comisión por Apertura:</strong> 0.5% - 3% del crédito (varía por banco)</li>
                  <li><strong>Avalúo:</strong> $5,000 - $8,000 MXN (costo variable según institución)</li>
                  <li><strong>Gastos Notariales:</strong> 4% - 6% del valor de la vivienda (VARIABLE, incluye escrituración)</li>
                  <li><strong>Investigación Crediticia:</strong> $1,500 - $3,000 MXN</li>
                  <li><strong>Inscripción en Registro Público:</strong> ~$3,000 - $5,000 MXN</li>
                </Box>
              </Box>

              {/* Gastos Mensuales */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#442cd4', mb: 1 }}>
                  💳 Gastos Mensuales
                </Typography>
                <Box component="ul" sx={{ pl: 3, m: 0 }}>
                  <li><strong>Pago Mensual:</strong> Capital + Intereses (fijo en tasa fija, variable en tasa variable)</li>
                  <li><strong>Seguros:</strong> Vida + Daños (varía según saldo, edad, ubicación)</li>
                  <li><strong>Mantenimiento de Cuenta:</strong> $0 - $200 MXN (depende del banco)</li>
                </Box>
              </Box>

              {/* Gastos Opcionales */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#442cd4', mb: 1 }}>
                  📋 Gastos Opcionales/Eventuales
                </Typography>
                <Box component="ul" sx={{ pl: 3, m: 0 }}>
                  <li><strong>Prepagos Parciales:</strong> Algunos bancos no cobran, otros hasta 2% del monto prepagado</li>
                  <li><strong>Liquidación Anticipada:</strong> 0% - 3% del saldo (varía por institución)</li>
                  <li><strong>Reestructuración:</strong> $2,000 - $5,000 MXN si modificas plazo o tasa</li>
                </Box>
              </Box>
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Consejos */}
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TrendingIcon sx={{ color: '#ff914d', fontSize: 20 }} />
              <Typography variant="subtitle1" fontWeight={600}>
                Consejos para tu Crédito Hipotecario
              </Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#2e7d32', mb: 1 }}>
                  ✅ Antes de solicitar el crédito:
                </Typography>
                <Box component="ul" sx={{ pl: 3, m: 0 }}>
                  <li>Revisa tu historial crediticio en el Buró de Crédito (score mínimo recomendado: 650+)</li>
                  <li>Ahorra al menos 20% del valor como enganche para mejores tasas</li>
                  <li>Asegúrate que el pago mensual no exceda el 35% de tus ingresos brutos</li>
                  <li>Compara al menos 5 opciones diferentes de bancos e instituciones</li>
                  <li>Considera gastos adicionales: predial, mantenimiento, servicios (~$3,000-$5,000/mes)</li>
                </Box>
              </Box>

              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#2e7d32', mb: 1 }}>
                  💡 Durante el crédito:
                </Typography>
                <Box component="ul" sx={{ pl: 3, m: 0 }}>
                  <li>Realiza pagos adicionales a capital cuando sea posible (reduce intereses totales)</li>
                  <li>En tasas variables, considera reestructurar si la tasa sube mucho</li>
                  <li>Mantén un fondo de emergencia equivalente a 6 meses de pago</li>
                  <li>Paga siempre a tiempo para evitar comisiones por mora (pueden ser del 5% mensual)</li>
                  <li>Revisa anualmente si hay mejores tasas en el mercado para reestructurar</li>
                </Box>
              </Box>

              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#d32f2f', mb: 1 }}>
                  ⚠️ Evita:
                </Typography>
                <Box component="ul" sx={{ pl: 3, m: 0 }}>
                  <li>Endeudarte por más del 35% de tus ingresos (riesgo de impago)</li>
                  <li>Elegir solo por el pago mensual más bajo (verifica CAT y costo total)</li>
                  <li>Firmar sin leer el contrato completo (revisa cláusulas de penalización)</li>
                  <li>Ignorar los gastos notariales y seguros al calcular tu presupuesto</li>
                  <li>Comprometer tu liquidez: siempre deja un colchón de ahorro</li>
                </Box>
              </Box>
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Datos Interesantes */}
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <InfoIcon sx={{ color: '#ff914d', fontSize: 20 }} />
              <Typography variant="subtitle1" fontWeight={600}>
                Datos Interesantes
              </Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Typography variant="body2">
                📊 <strong>El CAT es tu mejor aliado:</strong> El Costo Anual Total (CAT) incluye TODO: tasa, comisiones, seguros. Usa el CAT para comparar, no solo la tasa de interés.
              </Typography>
              <Divider />
              <Typography variant="body2">
                💰 <strong>Prepagos inteligentes:</strong> Si haces un prepago de $10,000 al mes 12, puedes ahorrar hasta $30,000 en intereses totales (en un crédito de $2M a 20 años).
              </Typography>
              <Divider />
              <Typography variant="body2">
                📈 <strong>Tasa vs Plazo:</strong> Reducir la tasa en 0.5% puede ahorrarte más que reducir el plazo en 2 años. Compara ambas opciones.
              </Typography>
              <Divider />
              <Typography variant="body2">
                🏦 <strong>INFONAVIT y Bancos:</strong> Puedes combinar tu crédito INFONAVIT con uno bancario (Cofinavit) para mejores montos y tasas.
              </Typography>
              <Divider />
              <Typography variant="body2">
                ⏰ <strong>Tiempo de aprobación:</strong> Un crédito hipotecario puede tardar 30-60 días en aprobarse. Inicia el proceso con anticipación.
              </Typography>
              <Divider />
              <Typography variant="body2">
                📝 <strong>Reestructuración:</strong> Después de 12 meses de pagos puntuales, muchos bancos ofrecen reestructurar a mejores tasas sin costo.
              </Typography>
            </Box>
          </AccordionDetails>
        </Accordion>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            backgroundColor: '#442cd4',
            textTransform: 'none',
            fontWeight: 600,
            px: 4,
            '&:hover': {
              backgroundColor: '#3821b0',
            },
          }}
        >
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
