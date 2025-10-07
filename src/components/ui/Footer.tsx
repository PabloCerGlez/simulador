'use client';

import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Link,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Lock as LockIcon,
  HelpOutline as HelpIcon,
} from '@mui/icons-material';
import { FormulasModal } from './FormulasModal';

export function Footer() {
  const [openFormulas, setOpenFormulas] = useState(false);

  return (
    <>
      <Box
        sx={{
          backgroundColor: 'white',
          mt: 8,
          py: 4,
        }}
      >
        <Container maxWidth="lg">
          {/* Card Informativa con Fondo Gris */}
          <Box sx={{
            backgroundColor: '#f5f5f5',
            borderRadius: 2,
            px: 3,
            py: 3,
            mb: 4,
            textAlign: 'center',
          }}>
            <Link
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setOpenFormulas(true);
              }}
              sx={{
                color: '#442cd4',
                textDecoration: 'none',
                fontSize: '0.95rem',
                fontWeight: 600,
                '&:hover': { textDecoration: 'underline' },
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
              }}
            >
              📚 Ver Fórmulas de Cálculo
            </Link>
            <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
              Consulta las fórmulas utilizadas para calcular tu tabla de amortización y pago mensual
            </Typography>
          </Box>

          {/* FAQ - Preguntas Frecuentes */}
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 3 }}>
              <HelpIcon sx={{ color: '#ff914d', fontSize: 24 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#616161' }}>
                Preguntas Frecuentes
              </Typography>
            </Box>

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Accordion
                  sx={{
                    backgroundColor: 'white',
                    boxShadow: 'none',
                    border: '1px solid #e0e0e0',
                    '&:before': { display: 'none' },
                    borderRadius: '8px !important',
                    mb: 1,
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon sx={{ color: '#442cd4' }} />}
                    sx={{
                      '&:hover': { backgroundColor: '#fafafa' },
                    }}
                  >
                    <Typography variant="body2" fontWeight={600} sx={{ color: '#424242' }}>
                      ¿Qué es el CAT?
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                      El CAT (Costo Anual Total) incluye tasa de interés, comisiones y seguros. Es el mejor indicador para comparar créditos.
                    </Typography>
                  </AccordionDetails>
                </Accordion>

                <Accordion
                  sx={{
                    backgroundColor: 'white',
                    boxShadow: 'none',
                    border: '1px solid #e0e0e0',
                    '&:before': { display: 'none' },
                    borderRadius: '8px !important',
                    mb: 1,
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon sx={{ color: '#442cd4' }} />}
                    sx={{
                      '&:hover': { backgroundColor: '#fafafa' },
                    }}
                  >
                    <Typography variant="body2" fontWeight={600} sx={{ color: '#424242' }}>
                      ¿Cuánto debo dar de enganche?
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                      Se recomienda mínimo 20% del valor de la vivienda. Un enganche mayor te da mejores tasas y reduce intereses.
                    </Typography>
                  </AccordionDetails>
                </Accordion>

                <Accordion
                  sx={{
                    backgroundColor: 'white',
                    boxShadow: 'none',
                    border: '1px solid #e0e0e0',
                    '&:before': { display: 'none' },
                    borderRadius: '8px !important',
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon sx={{ color: '#442cd4' }} />}
                    sx={{
                      '&:hover': { backgroundColor: '#fafafa' },
                    }}
                  >
                    <Typography variant="body2" fontWeight={600} sx={{ color: '#424242' }}>
                      ¿Tasa fija o variable?
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                      <strong>Fija:</strong> Pago estable. <strong>Variable:</strong> Puede cambiar con el mercado. Si tu presupuesto es ajustado, elige fija.
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              </Grid>

              <Grid item xs={12} md={6}>
                <Accordion
                  sx={{
                    backgroundColor: 'white',
                    boxShadow: 'none',
                    border: '1px solid #e0e0e0',
                    '&:before': { display: 'none' },
                    borderRadius: '8px !important',
                    mb: 1,
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon sx={{ color: '#442cd4' }} />}
                    sx={{
                      '&:hover': { backgroundColor: '#fafafa' },
                    }}
                  >
                    <Typography variant="body2" fontWeight={600} sx={{ color: '#424242' }}>
                      ¿Puedo hacer pagos anticipados?
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                      Sí, sin penalización según la ley mexicana. Los prepagos reducen significativamente los intereses totales.
                    </Typography>
                  </AccordionDetails>
                </Accordion>

                <Accordion
                  sx={{
                    backgroundColor: 'white',
                    boxShadow: 'none',
                    border: '1px solid #e0e0e0',
                    '&:before': { display: 'none' },
                    borderRadius: '8px !important',
                    mb: 1,
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon sx={{ color: '#442cd4' }} />}
                    sx={{
                      '&:hover': { backgroundColor: '#fafafa' },
                    }}
                  >
                    <Typography variant="body2" fontWeight={600} sx={{ color: '#424242' }}>
                      ¿Cuánto cuestan los gastos notariales?
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                      Aproximadamente 4-6% del valor de la vivienda (VARIABLE). Incluyen escrituración e inscripción en el Registro Público.
                    </Typography>
                  </AccordionDetails>
                </Accordion>

                <Accordion
                  sx={{
                    backgroundColor: 'white',
                    boxShadow: 'none',
                    border: '1px solid #e0e0e0',
                    '&:before': { display: 'none' },
                    borderRadius: '8px !important',
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon sx={{ color: '#442cd4' }} />}
                    sx={{
                      '&:hover': { backgroundColor: '#fafafa' },
                    }}
                  >
                    <Typography variant="body2" fontWeight={600} sx={{ color: '#424242' }}>
                      ¿Puedo combinar INFONAVIT con banco?
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                      Sí, mediante Cofinavit. Esto te permite acceder a montos mayores y mejores tasas de interés.
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              </Grid>
            </Grid>
          </Box>

        </Container>
      </Box>

      {/* Modal de Fórmulas */}
      <FormulasModal open={openFormulas} onClose={() => setOpenFormulas(false)} />
    </>
  );
}
