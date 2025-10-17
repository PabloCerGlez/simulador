/**
 * SearchForm Component
 *
 * Modern card-style form for landing page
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
  Container,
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
  const [privacyExpanded, setPrivacyExpanded] = useState(false);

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
      setValue('municipality', '');
    } else {
      setMunicipios([]);
    }
  }, [selectedState, estadosMunicipios, setValue]);

  return (
    <Box
      id="simulador"
      sx={{
        py: { xs: 6, md: 10 },
        backgroundColor: 'white',
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', mb: 5 }}>
          <Typography
            variant="h2"
            sx={{
              fontWeight: 800,
              fontSize: { xs: '1.75rem', sm: '2.25rem', md: '2.5rem' },
              color: '#0f172a',
              mb: 1.5,
            }}
          >
            Encuentra tu crédito ideal
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: '#64748b',
              fontSize: { xs: '0.95rem', sm: '1rem' },
              maxWidth: '600px',
              mx: 'auto',
            }}
          >
            Compara opciones de los principales bancos en segundos
          </Typography>
        </Box>

        {/* Main Form - Sin bordes con campos centrados */}
        <Box
          sx={{
            maxWidth: '900px',
            mx: 'auto',
            px: { xs: 2, sm: 3 },
          }}
        >
          {loadError && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {loadError}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            {/* Property Information */}
            <Box sx={{ mb: 5 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  mb: 4,
                  color: '#442cd4',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  fontSize: { xs: '1.1rem', sm: '1.3rem' },
                }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #442cd4 0%, #6b46f0 100%)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    boxShadow: '0 4px 12px rgba(68, 44, 212, 0.3)',
                  }}
                >
                  1
                </Box>
                Información de la Vivienda
              </Typography>
              <Grid container spacing={4} justifyContent="center">
                <Grid item xs={12} md={8}>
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
                <Grid item xs={12} md={8}>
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
            <Box sx={{ mb: 5 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  mb: 4,
                  color: '#442cd4',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  fontSize: { xs: '1.1rem', sm: '1.3rem' },
                }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #442cd4 0%, #6b46f0 100%)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    boxShadow: '0 4px 12px rgba(68, 44, 212, 0.3)',
                  }}
                >
                  2
                </Box>
                Condiciones del Crédito
              </Typography>
              <Grid container spacing={4} justifyContent="center">
                <Grid item xs={12} md={8}>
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
                <Grid item xs={12} md={8}>
                  <Controller
                    name="netIncome"
                    control={control}
                    render={({ field }) => (
                      <Box sx={{ width: '100%' }}>
                        <CustomSlider
                          label="Ingresos Brutos Mensuales"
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
            <Box sx={{ mb: 4 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  mb: 4,
                  color: '#442cd4',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  fontSize: { xs: '1.1rem', sm: '1.3rem' },
                }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #442cd4 0%, #6b46f0 100%)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    boxShadow: '0 4px 12px rgba(68, 44, 212, 0.3)',
                  }}
                >
                  3
                </Box>
                Información de Contacto
              </Typography>
              <Grid container spacing={4} justifyContent="center">
                <Grid item xs={12} md={8}>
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
                              backgroundColor: '#f8fafc',
                              borderRadius: 2,
                              transition: 'all 0.3s ease',
                              '& input': {
                                padding: '18px 14px',
                                fontSize: '1.05rem',
                              },
                              '& fieldset': {
                                borderColor: '#e2e8f0',
                                borderWidth: '2px',
                              },
                              '&:hover': {
                                backgroundColor: '#f1f5f9',
                                '& fieldset': {
                                  borderColor: '#442cd4',
                                },
                              },
                              '&.Mui-focused': {
                                backgroundColor: 'white',
                                boxShadow: '0 0 0 4px rgba(68, 44, 212, 0.1)',
                                '& fieldset': {
                                  borderColor: '#442cd4',
                                  borderWidth: 2,
                                },
                              },
                            },
                            '& .MuiInputLabel-root': {
                              fontSize: '1.05rem',
                              '&.Mui-focused': {
                                color: '#442cd4',
                                fontWeight: 600,
                              },
                            },
                          }}
                        />
                      </Box>
                    )}
                  />
                </Grid>
                <Grid item xs={12} md={8}>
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
                              backgroundColor: '#f8fafc',
                              borderRadius: 2,
                              transition: 'all 0.3s ease',
                              '& input': {
                                padding: '18px 14px',
                                fontSize: '1.05rem',
                              },
                              '& fieldset': {
                                borderColor: '#e2e8f0',
                                borderWidth: '2px',
                              },
                              '&:hover': {
                                backgroundColor: '#f1f5f9',
                                '& fieldset': {
                                  borderColor: '#442cd4',
                                },
                              },
                              '&.Mui-focused': {
                                backgroundColor: 'white',
                                boxShadow: '0 0 0 4px rgba(68, 44, 212, 0.1)',
                                '& fieldset': {
                                  borderColor: '#442cd4',
                                  borderWidth: 2,
                                },
                              },
                            },
                            '& .MuiInputLabel-root': {
                              fontSize: '1.05rem',
                              '&.Mui-focused': {
                                color: '#442cd4',
                                fontWeight: 600,
                              },
                            },
                          }}
                        />
                      </Box>
                    )}
                  />
                </Grid>
                <Grid item xs={12} md={8}>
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
                              backgroundColor: '#f8fafc',
                              borderRadius: 2,
                              transition: 'all 0.3s ease',
                              '& .MuiSelect-select': {
                                padding: '18px 14px',
                                fontSize: '1.05rem',
                              },
                              '& fieldset': {
                                borderColor: '#e2e8f0',
                                borderWidth: '2px',
                              },
                              '&:hover': {
                                backgroundColor: '#f1f5f9',
                                '& fieldset': {
                                  borderColor: '#442cd4',
                                },
                              },
                              '&.Mui-focused': {
                                backgroundColor: 'white',
                                boxShadow: '0 0 0 4px rgba(68, 44, 212, 0.1)',
                                '& fieldset': {
                                  borderColor: '#442cd4',
                                  borderWidth: 2,
                                },
                              },
                            },
                            '& .MuiInputLabel-root': {
                              fontSize: '1.05rem',
                              '&.Mui-focused': {
                                color: '#442cd4',
                                fontWeight: 600,
                              },
                            },
                          }}
                        >
                          <MenuItem value="">
                            <em style={{ color: '#64748b', fontStyle: 'normal' }}>Selecciona tu estado</em>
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
                  <Grid item xs={12} md={8}>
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
                                backgroundColor: '#f8fafc',
                                borderRadius: 2,
                                transition: 'all 0.3s ease',
                                '& .MuiSelect-select': {
                                  padding: '18px 14px',
                                  fontSize: '1.05rem',
                                },
                                '& fieldset': {
                                  borderColor: '#e2e8f0',
                                  borderWidth: '2px',
                                },
                                '&:hover': {
                                  backgroundColor: '#f1f5f9',
                                  '& fieldset': {
                                    borderColor: '#442cd4',
                                  },
                                },
                                '&.Mui-focused': {
                                  backgroundColor: 'white',
                                  boxShadow: '0 0 0 4px rgba(68, 44, 212, 0.1)',
                                  '& fieldset': {
                                    borderColor: '#442cd4',
                                    borderWidth: 2,
                                  },
                                },
                              },
                              '& .MuiInputLabel-root': {
                                fontSize: '1.05rem',
                                '&.Mui-focused': {
                                  color: '#442cd4',
                                  fontWeight: 600,
                                },
                              },
                            }}
                          >
                            <MenuItem value="">
                              <em style={{ color: '#64748b', fontStyle: 'normal' }}>Selecciona tu municipio</em>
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
                backgroundColor: 'rgba(68, 44, 212, 0.04)',
                p: 3,
                borderRadius: 3,
                border: '2px solid rgba(68, 44, 212, 0.1)',
                mb: 5,
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: 'rgba(68, 44, 212, 0.06)',
                  borderColor: 'rgba(68, 44, 212, 0.2)',
                },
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
                      <Typography variant="body2" sx={{ color: '#333', fontSize: '0.95rem' }}>
                        Acepto los Términos y Condiciones, el Aviso de Privacidad y autorizo el uso de mi información para fines de marketing y comunicación de productos relacionados.{' '}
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
                          Descargo de responsabilidad
                        </Typography>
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
            <Box sx={{ textAlign: 'center' }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isLoading}
                startIcon={!isLoading && <SearchIcon />}
                sx={{
                  py: 3,
                  px: 8,
                  background: 'linear-gradient(135deg, #ff914d 0%, #ff7a2e 100%)',
                  color: 'white',
                  fontSize: { xs: '1.1rem', sm: '1.25rem' },
                  fontWeight: 700,
                  textTransform: 'none',
                  borderRadius: '16px',
                  boxShadow: '0 12px 32px rgba(255, 145, 77, 0.4)',
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: '-100%',
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
                    transition: 'left 0.5s ease',
                  },
                  '&:hover': {
                    background: 'linear-gradient(135deg, #ff7a2e 0%, #ea6a0f 100%)',
                    boxShadow: '0 16px 40px rgba(255, 145, 77, 0.5)',
                    transform: 'translateY(-3px)',
                    '&::before': {
                      left: '100%',
                    },
                  },
                  '&:active': {
                    transform: 'translateY(-1px)',
                  },
                  '&:disabled': {
                    background: '#ffb380',
                    color: 'white',
                    boxShadow: 'none',
                  },
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                {isLoading ? 'Calculando...' : 'Comparar Opciones'}
              </Button>
            </Box>

            {/* Trust Indicators */}
            <Box
              sx={{
                mt: 5,
                pt: 4,
                borderTop: '2px solid rgba(68, 44, 212, 0.1)',
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-around',
                alignItems: 'center',
                gap: 3,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 3,
                  py: 1.5,
                  borderRadius: 3,
                  backgroundColor: 'rgba(34, 197, 94, 0.08)',
                  transition: 'transform 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <Box component="span" sx={{ fontSize: '1.5rem' }}>🔒</Box>
                <Typography variant="body2" sx={{ color: '#065f46', fontWeight: 600 }}>
                  100% seguro y confidencial
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 3,
                  py: 1.5,
                  borderRadius: 3,
                  backgroundColor: 'rgba(255, 145, 77, 0.08)',
                  transition: 'transform 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <Box component="span" sx={{ fontSize: '1.5rem' }}>⚡</Box>
                <Typography variant="body2" sx={{ color: '#c2410c', fontWeight: 600 }}>
                  Resultados en segundos
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 3,
                  py: 1.5,
                  borderRadius: 3,
                  backgroundColor: 'rgba(68, 44, 212, 0.08)',
                  transition: 'transform 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <Box component="span" sx={{ fontSize: '1.5rem' }}>💰</Box>
                <Typography variant="body2" sx={{ color: '#442cd4', fontWeight: 600 }}>
                  Sin costo alguno
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Container>

      {/* Descargo de responsabilidad Modal */}
      <Dialog
        open={termsModalOpen}
        onClose={() => setTermsModalOpen(false)}
        maxWidth="md"
        fullWidth
        scroll="paper"
      >
        <DialogTitle sx={{ backgroundColor: '#442cd4', color: 'white', position: 'relative', pr: 6 }}>
          Descargo de responsabilidad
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
          <Typography variant="body1" sx={{ color: '#0f172a', fontWeight: 600, mb: 3, fontSize: '1rem' }}>
            "¿Cómo interpretar esto?"
          </Typography>

          {/* Sobre la información */}
          <Typography variant="subtitle1" sx={{ color: '#0f172a', fontWeight: 700, mb: 1.5 }}>
            Sobre la información
          </Typography>
          <Typography variant="body2" sx={{ color: '#475569', mb: 3, lineHeight: 1.7 }}>
            Esta herramienta muestra tasas, comisiones, seguros y CAT de productos bancarios que OIKY recopila y actualiza periódicamente de la información oficial que publican los bancos. Aunque buscamos precisión, la oferta de cada banco puede cambiar sin previo aviso y puede depender de la ciudad/estado.
          </Typography>

          {/* Carácter informativo */}
          <Typography variant="subtitle1" sx={{ color: '#0f172a', fontWeight: 700, mb: 1.5 }}>
            Carácter informativo
          </Typography>
          <Typography variant="body2" sx={{ color: '#475569', mb: 3, lineHeight: 1.7 }}>
            Los resultados son estimaciones basadas en los datos que proporcionas y en supuestos de cálculo razonables (pagos mensuales, redondeo a dos decimales, seguros y comisiones estimadas). El CAT se muestra como referencia comparativa entre opciones y no sustituye una cotización formal.
          </Typography>

          {/* No es oferta ni aprobación */}
          <Typography variant="subtitle1" sx={{ color: '#0f172a', fontWeight: 700, mb: 1.5 }}>
            No es oferta ni aprobación
          </Typography>
          <Typography variant="body2" sx={{ color: '#475569', mb: 3, lineHeight: 1.7 }}>
            El simulador no constituye una oferta, consejo financiero ni aprobación de crédito. La aprobación, los montos y las condiciones finales dependen de tu perfil (ingresos, historial crediticio, aforo, etc.) y de las políticas vigentes de cada banco. La decisión final corresponde exclusivamente a cada institución financiera.
          </Typography>

          {/* Si deseas continuar */}
          <Typography variant="subtitle1" sx={{ color: '#0f172a', fontWeight: 700, mb: 1.5 }}>
            Si deseas continuar
          </Typography>
          <Typography variant="body2" sx={{ color: '#475569', mb: 3, lineHeight: 1.7 }}>
            Solicita una pre-calificación/pre-aprobación con el banco de tu preferencia o contacta a un asesor hipotecario profesional (ya sea de tu elección o un asesor verificado en OIKY).
          </Typography>

          {/* Notas adicionales */}
          <Typography variant="subtitle1" sx={{ color: '#0f172a', fontWeight: 700, mb: 1.5 }}>
            Notas adicionales
          </Typography>
          <Box component="ul" sx={{ color: '#475569', mb: 3, pl: 3, '& li': { mb: 1.5, lineHeight: 1.7 } }}>
            <li>
              <Typography variant="body2" component="span">
                Es posible que algunos productos no estén disponibles en todas las ubicaciones.
              </Typography>
            </li>
            <li>
              <Typography variant="body2" component="span">
                El monto de los gastos notariales es solo un promedio del 6% para obtener un estimado. En México los gastos notariales van del 5% al 9% aproximadamente según el Estado y Municipio en que te encuentres.
              </Typography>
            </li>
            <li>
              <Typography variant="body2" component="span">
                Los importes de seguros y comisiones pueden variar según la propiedad y el perfil del solicitante.
              </Typography>
            </li>
            <li>
              <Typography variant="body2" component="span">
                OIKY no otorga créditos; esta herramienta es gratuita para los usuarios.
              </Typography>
            </li>
            <li>
              <Typography variant="body2" component="span">
                Consulta nuestro{' '}
                <Typography
                  component="span"
                  onClick={() => setPrivacyExpanded(!privacyExpanded)}
                  sx={{
                    color: '#442cd4',
                    fontWeight: 600,
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    '&:hover': {
                      color: '#3622a0',
                    },
                  }}
                >
                  Aviso de Privacidad
                </Typography>
              </Typography>
            </li>
          </Box>

          {/* Aviso de Privacidad - Sección desplegable */}
          {privacyExpanded && (
            <Box
              sx={{
                backgroundColor: '#f8fafc',
                p: 3,
                borderRadius: 2,
                border: '2px solid #e2e8f0',
                mt: 2,
                mb: 3,
                animation: 'fadeIn 0.3s ease-in',
                '@keyframes fadeIn': {
                  from: { opacity: 0, transform: 'translateY(-10px)' },
                  to: { opacity: 1, transform: 'translateY(0)' },
                },
              }}
            >
              <Typography variant="h6" sx={{ color: '#442cd4', fontWeight: 700, mb: 2 }}>
                Aviso de Privacidad
              </Typography>
              <Typography variant="body2" sx={{ color: '#475569', mb: 1.5, lineHeight: 1.7 }}>
                La información mostrada (tasas, comisiones, seguros y CAT) proviene de productos bancarios y se actualiza periódicamente; puede variar sin previo aviso y según la ubicación.
              </Typography>
              <Typography variant="body2" sx={{ color: '#475569', mb: 1.5, lineHeight: 1.7 }}>
                Los cálculos son estimaciones con fines informativos, basadas en los datos que ingreses (precio, enganche, plazo, etc.) y en supuestos estándar (p. ej., pagos mensuales y redondeo a dos decimales).
              </Typography>
              <Typography variant="body2" sx={{ color: '#475569', mb: 1.5, lineHeight: 1.7 }}>
                <strong>Esto no constituye una oferta, recomendación financiera ni aprobación de crédito.</strong> La aprobación y las condiciones finales (monto, tasa, seguros, comisiones, CAT) dependen de tu situación personal y de las políticas del banco.
              </Typography>
              <Typography variant="body2" sx={{ color: '#475569', mb: 1.5, lineHeight: 1.7 }}>
                En caso de discrepancias, prevalecen los términos del banco. Para una evaluación formal, solicita una pre-calificación/pre-aprobación directamente con la institución o a través de un asesor hipotecario profesional.
              </Typography>
              <Typography variant="body2" sx={{ color: '#475569', lineHeight: 1.7 }}>
                OIKY no es una institución financiera y no otorga créditos; esta herramienta es gratuita para nuestros usuarios.
              </Typography>
            </Box>
          )}

          <Typography variant="body2" sx={{ color: '#64748b', fontStyle: 'italic', mt: 3, textAlign: 'center' }}>
            Última actualización de productos: {new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}
          </Typography>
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
            Entendido
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
