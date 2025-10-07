/**
 * SearchForm Component
 *
 * Modern banner with vertical 50/50 split
 * Colors: Indigo #442cd4 (titles), Orange #ff914d (buttons)
 */

'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  TextField,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Typography,
  Grid,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { Search as SearchIcon } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CustomSlider } from '@/components/ui/CustomSlider';
import { searchFormSchema, SearchFormData } from '@/types/mortgage';
import {
  PROPERTY_VALUE_LIMITS,
  DOWN_PAYMENT_LIMITS,
  TERM_LIMITS,
  INCOME_LIMITS,
} from '@/lib/constants';

interface SearchFormProps {
  onSubmit: (data: SearchFormData) => void;
  isLoading?: boolean;
}

export function SearchForm({ onSubmit, isLoading = false }: SearchFormProps) {
  const [estadosMunicipios, setEstadosMunicipios] = useState<{ [key: string]: string[] }>({});
  const [municipios, setMunicipios] = useState<string[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [termsModalOpen, setTermsModalOpen] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SearchFormData>({
    resolver: zodResolver(searchFormSchema),
    defaultValues: {
      propertyValue: PROPERTY_VALUE_LIMITS.DEFAULT,
      downPayment: DOWN_PAYMENT_LIMITS.DEFAULT,
      term: TERM_LIMITS.DEFAULT,
      netIncome: INCOME_LIMITS.DEFAULT,
      state: '',
      municipality: '',
      email: '',
      whatsapp: '',
      acceptTermsAndPromotions: false,
    },
  });

  const selectedState = watch('state');

  // Load states and municipalities from local JSON
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/estados-municipios.json');
        if (!response.ok) throw new Error('Failed to load estados-municipios');
        const data = await response.json();
        setEstadosMunicipios(data);
      } catch (error) {
        console.error('Error loading estados-municipios:', error);
        setLoadError('Error al cargar los estados y municipios.');
      }
    };

    fetchData();
  }, []);

  // Update municipalities when state changes
  useEffect(() => {
    if (selectedState && estadosMunicipios[selectedState]) {
      setMunicipios(estadosMunicipios[selectedState]);
      // Reset municipality when state changes
      setValue('municipality', '');
    } else {
      setMunicipios([]);
    }
  }, [selectedState, estadosMunicipios, setValue]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        backgroundColor: '#f5f5f5', // Light gray background
      }}
    >
      {/* LEFT SIDE - Form */}
      <Box
        sx={{
          width: { xs: '100%', md: '50%' },
          minHeight: { xs: 'auto', md: '100vh' },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          py: { xs: 5, sm: 6, md: 8 },
          px: { xs: 3, sm: 4, md: 6, lg: 8 },
        }}
      >
        <Box sx={{ maxWidth: '800px', mx: 'auto', width: '100%' }}>
          {/* Header */}
          <Box sx={{ mb: 4 }}>
            <Typography
              variant="h3"
              sx={{
                fontWeight: 700,
                mb: 2,
                fontSize: { xs: '1.75rem', sm: '2rem', md: '2.5rem' },
                color: '#442cd4',
                lineHeight: 1.2,
              }}
            >
              Encuentra tu Crédito Hipotecario Ideal
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontSize: { xs: '0.95rem', sm: '1rem', md: '1.1rem' },
                color: '#666',
                fontWeight: 400,
              }}
            >
              Compara las mejores opciones del mercado en minutos
            </Typography>
          </Box>

          {loadError && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {loadError}
            </Alert>
          )}

          {/* Form */}
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            {/* Property Information */}
            <Box sx={{ mb: 4 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  mb: 2.5,
                  color: '#333',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  fontSize: { xs: '0.95rem', sm: '1rem' },
                }}
              >
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: '#442cd4',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                  }}
                >
                  1
                </Box>
                Información de la Vivienda
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="propertyValue"
                    control={control}
                    render={({ field }) => (
                      <Box sx={{ width: '100%' }}>
                        <CustomSlider
                          label="Valor de la Vivienda"
                          value={field.value}
                          onChange={field.onChange}
                          min={PROPERTY_VALUE_LIMITS.MIN}
                          max={PROPERTY_VALUE_LIMITS.MAX}
                          step={PROPERTY_VALUE_LIMITS.STEP}
                          isCurrency
                        />
                        {errors.propertyValue && (
                          <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                            {errors.propertyValue.message}
                          </Typography>
                        )}
                      </Box>
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="downPayment"
                    control={control}
                    render={({ field }) => (
                      <Box sx={{ width: '100%' }}>
                        <CustomSlider
                          label="Enganche"
                          value={field.value}
                          onChange={field.onChange}
                          min={DOWN_PAYMENT_LIMITS.MIN}
                          max={DOWN_PAYMENT_LIMITS.MAX}
                          step={DOWN_PAYMENT_LIMITS.STEP}
                          suffix="%"
                        />
                        {errors.downPayment && (
                          <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                            {errors.downPayment.message}
                          </Typography>
                        )}
                      </Box>
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Loan Terms */}
            <Box sx={{ mb: 4 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  mb: 2.5,
                  color: '#333',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  fontSize: { xs: '0.95rem', sm: '1rem' },
                }}
              >
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: '#442cd4',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                  }}
                >
                  2
                </Box>
                Condiciones del Crédito
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="term"
                    control={control}
                    render={({ field }) => (
                      <Box sx={{ width: '100%' }}>
                        <CustomSlider
                          label="Plazo del Crédito"
                          value={field.value}
                          onChange={field.onChange}
                          min={TERM_LIMITS.MIN}
                          max={TERM_LIMITS.MAX}
                          step={TERM_LIMITS.STEP}
                          suffix="años"
                        />
                        {errors.term && (
                          <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                            {errors.term.message}
                          </Typography>
                        )}
                      </Box>
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="netIncome"
                    control={control}
                    render={({ field }) => (
                      <Box sx={{ width: '100%' }}>
                        <CustomSlider
                          label="Ingresos Netos Mensuales"
                          value={field.value}
                          onChange={field.onChange}
                          min={INCOME_LIMITS.MIN}
                          max={INCOME_LIMITS.MAX}
                          step={INCOME_LIMITS.STEP}
                          isCurrency
                        />
                        {errors.netIncome && (
                          <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                            {errors.netIncome.message}
                          </Typography>
                        )}
                      </Box>
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Contact Information */}
            <Box sx={{ mb: 3 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  mb: 2.5,
                  color: '#333',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  fontSize: { xs: '0.95rem', sm: '1rem' },
                }}
              >
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: '#442cd4',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                  }}
                >
                  3
                </Box>
                Información de Contacto
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="email"
                    control={control}
                    render={({ field }) => (
                      <Box sx={{ width: '100%' }}>
                        <TextField
                          {...field}
                          type="email"
                          label="Correo Electrónico"
                          placeholder="tucorreo@ejemplo.com"
                          fullWidth
                          required
                          error={!!errors.email}
                          helperText={errors.email?.message}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              backgroundColor: '#f8f9fa',
                              '&:hover fieldset': {
                                borderColor: '#442cd4',
                              },
                              '&.Mui-focused fieldset': {
                                borderColor: '#442cd4',
                                borderWidth: 2,
                              },
                            },
                            '& .MuiInputLabel-root.Mui-focused': {
                              color: '#442cd4',
                            },
                          }}
                        />
                      </Box>
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="whatsapp"
                    control={control}
                    render={({ field }) => (
                      <Box sx={{ width: '100%' }}>
                        <TextField
                          {...field}
                          type="tel"
                          label="WhatsApp (Opcional)"
                          placeholder="5512345678"
                          fullWidth
                          error={!!errors.whatsapp}
                          helperText={errors.whatsapp?.message || 'Ej: 5512345678'}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              backgroundColor: '#f8f9fa',
                              '&:hover fieldset': {
                                borderColor: '#442cd4',
                              },
                              '&.Mui-focused fieldset': {
                                borderColor: '#442cd4',
                                borderWidth: 2,
                              },
                            },
                            '& .MuiInputLabel-root.Mui-focused': {
                              color: '#442cd4',
                            },
                          }}
                        />
                      </Box>
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="state"
                    control={control}
                    render={({ field }) => (
                      <Box sx={{ width: '100%' }}>
                        <TextField
                          {...field}
                          select
                          label="Estado"
                          fullWidth
                          required
                          error={!!errors.state}
                          helperText={errors.state?.message}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              backgroundColor: '#f8f9fa',
                              '&:hover fieldset': {
                                borderColor: '#442cd4',
                              },
                              '&.Mui-focused fieldset': {
                                borderColor: '#442cd4',
                                borderWidth: 2,
                              },
                            },
                            '& .MuiInputLabel-root.Mui-focused': {
                              color: '#442cd4',
                            },
                          }}
                        >
                          <MenuItem value="">
                            <em>Selecciona tu estado</em>
                          </MenuItem>
                          {Object.keys(estadosMunicipios).sort().map((estado) => (
                            <MenuItem key={estado} value={estado}>
                              {estado}
                            </MenuItem>
                          ))}
                        </TextField>
                      </Box>
                    )}
                  />
                </Grid>
                {selectedState && (
                  <Grid item xs={12}>
                    <Controller
                      name="municipality"
                      control={control}
                      render={({ field }) => (
                        <Box sx={{ width: '100%' }}>
                          <TextField
                            {...field}
                            select
                            label="Municipio"
                            fullWidth
                            required
                            disabled={municipios.length === 0}
                            error={!!errors.municipality}
                            helperText={errors.municipality?.message}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                backgroundColor: '#f8f9fa',
                                '&:hover fieldset': {
                                  borderColor: '#442cd4',
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: '#442cd4',
                                  borderWidth: 2,
                                },
                              },
                              '& .MuiInputLabel-root.Mui-focused': {
                                color: '#442cd4',
                              },
                            }}
                          >
                            <MenuItem value="">
                              <em>Selecciona tu municipio</em>
                            </MenuItem>
                            {municipios.map((municipio) => (
                              <MenuItem key={municipio} value={municipio}>
                                {municipio}
                              </MenuItem>
                            ))}
                          </TextField>
                        </Box>
                      )}
                    />
                  </Grid>
                )}
              </Grid>
            </Box>

            {/* Terms and Conditions */}
            <Box
              sx={{
                backgroundColor: '#f8f9fa',
                p: 2.5,
                borderRadius: 2,
                border: '1px solid #e0e0e0',
                mb: 3,
              }}
            >
              <Controller
                name="acceptTermsAndPromotions"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value}
                        onChange={field.onChange}
                        required
                        sx={{
                          color: errors.acceptTermsAndPromotions ? 'error.main' : '#442cd4',
                          '&.Mui-checked': {
                            color: '#442cd4',
                          },
                        }}
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{ color: '#333', fontSize: '0.9rem' }}>
                        Acepto los{' '}
                        <Typography
                          component="span"
                          variant="body2"
                          onClick={(e) => {
                            e.preventDefault();
                            setTermsModalOpen(true);
                          }}
                          sx={{
                            fontWeight: 600,
                            color: '#442cd4',
                            textDecoration: 'underline',
                            cursor: 'pointer',
                          }}
                        >
                          Términos y Condiciones
                        </Typography>
                        {' '}y el descargo de responsabilidad*
                      </Typography>
                    }
                  />
                )}
              />
              {errors.acceptTermsAndPromotions && (
                <Typography variant="caption" color="error" display="block" sx={{ ml: 4, mt: 1 }}>
                  {errors.acceptTermsAndPromotions.message}
                </Typography>
              )}
            </Box>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={isLoading}
              startIcon={!isLoading && <SearchIcon />}
              sx={{
                py: 2,
                backgroundColor: '#ff914d',
                color: 'white',
                fontSize: { xs: '1rem', sm: '1.15rem' },
                fontWeight: 600,
                textTransform: 'none',
                borderRadius: 2,
                boxShadow: '0 6px 20px rgba(255, 145, 77, 0.35)',
                '&:hover': {
                  backgroundColor: '#ff7a2e',
                  boxShadow: '0 8px 24px rgba(255, 145, 77, 0.45)',
                  transform: 'translateY(-2px)',
                },
                '&:disabled': {
                  backgroundColor: '#ffb380',
                  color: 'white',
                },
                transition: 'all 0.3s ease',
              }}
            >
              {isLoading ? 'Buscando opciones...' : 'Comparar Opciones'}
            </Button>

            {/* Trust Indicators */}
            <Box
              sx={{
                mt: 3,
                pt: 2.5,
                borderTop: '1px solid #e0e0e0',
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-around',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5, fontSize: '0.8rem' }}>
                <Box component="span" sx={{ fontSize: '1rem' }}>🔒</Box>
                100% seguro
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5, fontSize: '0.8rem' }}>
                <Box component="span" sx={{ fontSize: '1rem' }}>⚡</Box>
                Rápido
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5, fontSize: '0.8rem' }}>
                <Box component="span" sx={{ fontSize: '1rem' }}>💰</Box>
                Sin costo
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* RIGHT SIDE - Cards */}
      <Box
        sx={{
          width: { xs: '100%', md: '50%' },
          minHeight: { xs: 'auto', md: '100vh' },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          py: { xs: 5, md: 8 },
          px: { xs: 3, md: 6 },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            maxWidth: '500px',
            width: '100%',
          }}
        >
        </Box>
      </Box>

      {/* Terms and Conditions Modal */}
      <Dialog
        open={termsModalOpen}
        onClose={() => setTermsModalOpen(false)}
        maxWidth="md"
        fullWidth
        scroll="paper"
      >
        <DialogTitle sx={{ backgroundColor: '#442cd4', color: 'white', position: 'relative', pr: 6 }}>
          Términos y Condiciones
          <IconButton
            onClick={() => setTermsModalOpen(false)}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: 'white',
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3 }}>
          {/* Disclaimer */}
          <Box sx={{ backgroundColor: '#fff3cd', p: 2.5, borderRadius: 2, border: '1px solid #ffc107', mb: 3 }}>
            <Typography variant="h6" sx={{ color: '#856404', fontWeight: 700, mb: 1.5 }}>
              ⚠️ Descargo de responsabilidad
            </Typography>
            <Typography variant="body2" sx={{ color: '#856404', mb: 1.5, lineHeight: 1.6 }}>
              La información mostrada (tasas, comisiones, seguros y CAT) proviene de productos bancarios y se actualiza periódicamente; puede variar sin previo aviso y según la ubicación.
            </Typography>
            <Typography variant="body2" sx={{ color: '#856404', mb: 1.5, lineHeight: 1.6 }}>
              Los cálculos son estimaciones con fines informativos, basadas en los datos que ingreses (precio, enganche, plazo, etc.) y en supuestos estándar (p. ej., pagos mensuales y redondeo a dos decimales).
            </Typography>
            <Typography variant="body2" sx={{ color: '#856404', mb: 1.5, lineHeight: 1.6 }}>
              <strong>Esto no constituye una oferta, recomendación financiera ni aprobación de crédito.</strong> La aprobación y las condiciones finales (monto, tasa, seguros, comisiones, CAT) dependen de tu situación personal y de las políticas del banco.
            </Typography>
            <Typography variant="body2" sx={{ color: '#856404', mb: 1.5, lineHeight: 1.6 }}>
              En caso de discrepancias, prevalecen los términos del banco. Para una evaluación formal, solicita una pre-calificación/pre-aprobación directamente con la institución o a través de un asesor hipotecario profesional.
            </Typography>
            <Typography variant="body2" sx={{ color: '#856404', lineHeight: 1.6 }}>
              OIKY no es una institución financiera y no otorga créditos; esta herramienta es gratuita para nuestros usuarios.
            </Typography>
          </Box>

          {/* Privacy Notice */}
          <Box sx={{ backgroundColor: '#e3f2fd', p: 2.5, borderRadius: 2, border: '1px solid #2196f3', mb: 3 }}>
            <Typography variant="h6" sx={{ color: '#0d47a1', fontWeight: 700, mb: 1 }}>
              🔒 Aviso de Privacidad Integral y Política de Cookies
            </Typography>
            <Typography variant="caption" sx={{ color: '#0d47a1', display: 'block', mb: 2 }}>
              Versión: 1.0 | Última actualización: 01/10/2025
            </Typography>

            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#0d47a1', mb: 1 }}>
              1) Identidad y contacto del Responsable
            </Typography>
            <Typography variant="body2" sx={{ color: '#1565c0', mb: 2, fontSize: '0.9rem', lineHeight: 1.6 }}>
              <strong>Responsable:</strong> OIKY TECHNOLOGIES, S.A. DE C.V. ("OIKY", "nosotros").<br />
              <strong>Domicilio:</strong> Ciudad de México, México.<br />
              <strong>Contacto del área de privacidad:</strong> privacidad@oiky.mx<br />
              Este Aviso se emite conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP) y su Reglamento.
            </Typography>

            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#0d47a1', mb: 1 }}>
              2) Alcance y aceptación
            </Typography>
            <Typography variant="body2" sx={{ color: '#1565c0', mb: 2, fontSize: '0.9rem', lineHeight: 1.6 }}>
              Al usar OIKY.mx, nuestros chatbots y/o aplicaciones, usted acepta este Aviso y nuestra gestión de cookies y tecnologías similares. Las finalidades secundarias (p. ej., marketing) requieren su consentimiento y puede oponerse desde el inicio o en cualquier momento (ver sección 8 y 9).
            </Typography>

            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#0d47a1', mb: 1 }}>
              3) Datos personales que recabamos
            </Typography>
            <Typography variant="body2" sx={{ color: '#1565c0', mb: 0.5, fontSize: '0.9rem', fontWeight: 600 }}>
              3.1 Categorías
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 1.5, color: '#1565c0' }}>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                <strong>Identificación y contacto:</strong> nombre, correo, teléfono (incl. WhatsApp), ciudad/colonia.
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                <strong>Cuenta y uso:</strong> usuario, contraseñas cifradas, actividad en el portal, preferencias.
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                <strong>Perfil e intereses inmobiliarios:</strong> compra/renta, presupuesto, recámaras, fechas objetivo, zonas de interés.
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                <strong>Datos de inmueble (propietarios/agentes):</strong> tipo, ubicación general, superficies, características, precio, multimedia.
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                <strong>Profesionales del sector:</strong> cédula/afiliación (si aplica), zonas de cobertura, biografía, especialidades.
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                <strong>Patrimoniales/financieros:</strong> RFC y datos de facturación; información de pagos (a través de pasarela); para asesoría hipotecaria, banco y monto preaprobado (si lo proporciona).
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                <strong>Tecnológicos y analíticos:</strong> IP, identificadores de dispositivo, cookies/SDK, UTM, páginas visitadas, eventos del sitio/chatbot.
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                <strong>Geolocalización aproximada</strong> (si usted lo autoriza en el dispositivo).
              </Typography>
            </Box>

            <Typography variant="body2" sx={{ color: '#1565c0', mb: 0.5, fontSize: '0.9rem', fontWeight: 600 }}>
              3.2 Medios de obtención
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 1.5, color: '#1565c0' }}>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                Directamente por usted (formularios, chat, WhatsApp, OIKY Academy/True Agent).
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                Automatizados (cookies/SDK/analytics).
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                Terceros autorizados (pasarelas de pago, agendadores, integraciones).
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                Fuentes de acceso público o redes profesionales, cuando proceda y bajo interés legítimo.
              </Typography>
            </Box>

            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#0d47a1', mb: 1 }}>
              4) Finalidades del tratamiento
            </Typography>
            <Typography variant="body2" sx={{ color: '#1565c0', mb: 0.5, fontSize: '0.9rem', fontWeight: 600 }}>
              4.1 Primarias (necesarias para el servicio)
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 1.5, color: '#1565c0' }}>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                <strong>Compradores/Arrendatarios:</strong> crear cuenta, procesar búsquedas y coincidencias; con su consentimiento, compartir datos con True Agents/asesores hipotecarios que usted elija; agendar visitas; soporte.
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                <strong>Vendedores/Propietarios:</strong> alta de cuenta; publicación y verificación básica de inmuebles; opción de vínculo con True Agent para valoración/gestión; soporte.
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                <strong>Agentes/Asesores/Profesionales:</strong> alta/verificación de perfil; ruteo y entrega de leads; facturación y control de créditos; panel y métricas; prevención de abuso.
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                <strong>Escuelas/Instituciones (Directorio):</strong> alta de ficha; contacto con usuarios interesados; métricas básicas.
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                <strong>Público en general:</strong> atención a solicitudes; seguridad del sitio; prevención de fraude.
              </Typography>
            </Box>

            <Typography variant="body2" sx={{ color: '#1565c0', mb: 0.5, fontSize: '0.9rem', fontWeight: 600 }}>
              4.2 Secundarias (opcionales)
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 1.5, color: '#1565c0' }}>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                Envío de comunicaciones comerciales y de nurture (blog, guías, reportes, promociones).
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                Encuestas de satisfacción, reseñas/NPS y mejora de producto.
              </Typography>
              <Typography component="li" sx={{ fontSize: '0.9rem', mb: 0.5 }}>
                Segmentación y analítica para mejorar experiencia, con seudonimización cuando sea posible.
              </Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setTermsModalOpen(false)}
            variant="contained"
            sx={{
              backgroundColor: '#442cd4',
              '&:hover': {
                backgroundColor: '#3622a0',
              },
            }}
          >
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
