'use client';

import React, { useEffect, useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Button,
  Grid,
  IconButton,
  Link,
  Card,
  CardContent,
  Avatar,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Search as SearchIcon,
  TrendingUp as TrendingUpIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  Home as HomeIcon,
  AttachMoney as MoneyIcon,
  People as PeopleIcon,
  Verified as VerifiedIcon,
  Assessment as AssessmentIcon,
  AccountBalance as BankIcon,
  Handshake as HandshakeIcon,
  Star as StarIcon,
  EmojiEvents as TrophyIcon,
  KeyboardArrowDown as ArrowDownIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ExpandMore as ExpandMoreIcon,
  HelpOutline as HelpIcon,
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';

export default function QuienesSomosPage() {
  const router = useRouter();
  const [scrollY, setScrollY] = useState(0);
  const [isVisible, setIsVisible] = useState<{ [key: string]: boolean }>({});
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);

      // Intersection Observer for scroll animations
      const sections = document.querySelectorAll('.animate-on-scroll');
      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        const isInView = rect.top < window.innerHeight * 0.8 && rect.bottom > 0;
        if (isInView && !isVisible[section.id]) {
          setIsVisible((prev) => ({ ...prev, [section.id]: true }));
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isVisible]);

  // Auto-rotate testimonials
  useEffect(() => {
    const testimonials = [
      {
        name: 'María González',
        role: 'Compradora en CDMX',
        avatar: 'https://i.pravatar.cc/150?img=1',
        rating: 5,
        comment: 'OIKY me ayudó a encontrar el departamento perfecto en Polanco y a conseguir un crédito con una tasa excelente. El proceso fue muchísimo más simple de lo que imaginaba. ¡100% recomendado!',
      },
      {
        name: 'Carlos Ramírez',
        role: 'Comprador en Monterrey',
        avatar: 'https://i.pravatar.cc/150?img=12',
        rating: 5,
        comment: 'La comparación de créditos en tiempo real me ahorró semanas de investigación. Pude ver todas las opciones en un solo lugar y elegir la que mejor se adaptaba a mi presupuesto. Excelente servicio.',
      },
      {
        name: 'Ana Martínez',
        role: 'Compradora en Guadalajara',
        avatar: 'https://i.pravatar.cc/150?img=5',
        rating: 5,
        comment: 'Como primeriza en compra de vivienda, OIKY me guió paso a paso. Los asesores fueron super profesionales y la plataforma es muy intuitiva. Ya estoy viviendo en la casa de mis sueños.',
      },
    ];

    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'white' }}>
      {/* Sticky Header with Blur Effect */}
      <Box
        component="nav"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          backgroundColor: scrollY > 50 ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
          boxShadow: scrollY > 50 ? '0 4px 30px rgba(0, 0, 0, 0.08)' : '0 2px 20px rgba(0, 0, 0, 0.03)',
          transition: 'all 0.3s ease',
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
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <IconButton
                onClick={() => router.push('/')}
                sx={{
                  color: '#442cd4',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(68, 44, 212, 0.08)',
                    transform: 'scale(1.1)',
                  },
                }}
              >
                <ArrowBackIcon />
              </IconButton>
              <Box
                component="img"
                src="/imgs/logotipo.png"
                alt="OIKY Logo"
                sx={{
                  height: 100,
                  width: 'auto',
                  objectFit: 'contain',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  },
                }}
              />
            </Box>
            <Button
              onClick={() => router.push('/')}
              variant="contained"
              sx={{
                px: 3,
                py: 1,
                background: 'linear-gradient(135deg, #442cd4 0%, #6b46f0 100%)',
                color: 'white',
                fontWeight: 700,
                textTransform: 'none',
                borderRadius: 2,
                boxShadow: '0 4px 12px rgba(68, 44, 212, 0.3)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, #3622a0 0%, #5a38c9 100%)',
                  boxShadow: '0 6px 16px rgba(68, 44, 212, 0.4)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Ir al Simulador
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Hero Section with Parallax Effect */}
      <Box
        sx={{
          position: 'relative',
          minHeight: { xs: '500px', md: '650px' },
          backgroundImage: 'url(https://images.unsplash.com/photo-1582407947304-fd86f028f716?q=80&w=2400&auto=format&fit=crop)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: { xs: 'scroll', md: 'fixed' },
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
            background: 'linear-gradient(135deg, rgba(68, 44, 212, 0.85) 0%, rgba(107, 70, 240, 0.75) 100%)',
            zIndex: 1,
          },
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '2.5rem', md: '4rem' },
              fontWeight: 900,
              lineHeight: 1.2,
              mb: 2,
              color: 'white',
              textShadow: '0 4px 20px rgba(0,0,0,0.3)',
              animation: 'fadeInUp 1s ease-out',
              '@keyframes fadeInUp': {
                from: { opacity: 0, transform: 'translateY(30px)' },
                to: { opacity: 1, transform: 'translateY(0)' },
              },
            }}
          >
            Bienvenido a OIKY
          </Typography>
          <Typography
            variant="h5"
            sx={{
              fontSize: { xs: '1.1rem', md: '1.5rem' },
              color: 'rgba(255, 255, 255, 0.95)',
              maxWidth: '900px',
              mx: 'auto',
              lineHeight: 1.8,
              textShadow: '0 2px 8px rgba(0,0,0,0.3)',
              mb: 3,
              animation: 'fadeInUp 1s ease-out 0.2s both',
            }}
          >
            Tu aliado número uno en bienes raíces e hipotecas en México. Encontramos la casa de tus sueños y el mejor crédito para hacerla realidad.
          </Typography>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: 2,
              flexWrap: 'wrap',
              animation: 'fadeInUp 1s ease-out 0.4s both',
            }}
          >
            <Button
              onClick={() => router.push('/')}
              variant="contained"
              size="large"
              sx={{
                py: 2,
                px: 4,
                backgroundColor: '#ff914d',
                borderRadius: 25,
                textTransform: 'none',
                fontWeight: 700,
                fontSize: '1.1rem',
                boxShadow: '0 6px 24px rgba(255, 145, 77, 0.5)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: '#ea6a0f',
                  boxShadow: '0 8px 30px rgba(255, 145, 77, 0.6)',
                  transform: 'translateY(-3px) scale(1.05)',
                },
              }}
              endIcon={<SearchIcon />}
            >
              Simular Crédito
            </Button>
            <Button
              onClick={() => {
                const element = document.getElementById('mission-section');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
              variant="outlined"
              size="large"
              sx={{
                py: 2,
                px: 4,
                color: 'white',
                borderColor: 'rgba(255, 255, 255, 0.5)',
                borderRadius: 25,
                textTransform: 'none',
                fontWeight: 700,
                fontSize: '1.1rem',
                transition: 'all 0.3s ease',
                '&:hover': {
                  borderColor: 'white',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  transform: 'translateY(-3px)',
                },
              }}
              endIcon={<ArrowDownIcon />}
            >
              Conocer Más
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Stats Section */}
      <Box
        sx={{
          py: 8,
          background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
          color: 'white',
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} justifyContent="center">
            {[
              { value: '25+', label: 'Bancos Comparados', icon: <BankIcon sx={{ fontSize: 40 }} />, available: true },
              { value: '1000+', label: 'Simulaciones Realizadas', icon: <AssessmentIcon sx={{ fontSize: 40 }} />, available: true },
              { value: '100%', label: 'Gratis y Sin Compromiso', icon: <VerifiedIcon sx={{ fontSize: 40 }} />, available: true },
              { value: 'Portal', label: 'Propiedades (Próximamente)', icon: <HomeIcon sx={{ fontSize: 40 }} />, available: false },
            ].map((stat, index) => (
              <Grid item xs={6} md={3} key={index}>
                <Box
                  sx={{
                    textAlign: 'center',
                    animation: `fadeInUp 0.8s ease-out ${index * 0.1}s both`,
                    transition: 'transform 0.3s ease',
                    p: 2,
                    position: 'relative',
                    '&:hover': {
                      transform: 'scale(1.05)',
                    },
                  }}
                >
                  <Box
                    sx={{
                      color: stat.available ? '#ff914d' : '#64748b',
                      mb: 2,
                      transition: 'all 0.3s ease',
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Box
                    sx={{
                      minHeight: { xs: '60px', md: '70px' },
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 1,
                    }}
                  >
                    <Typography
                      variant="h3"
                      sx={{
                        fontWeight: 900,
                        fontSize: { xs: '1.75rem', md: '2.5rem' },
                        background: stat.available
                          ? 'linear-gradient(135deg, #ff914d 0%, #ffb280 100%)'
                          : 'linear-gradient(135deg, #64748b 0%, #94a3b8 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        opacity: stat.available ? 1 : 0.7,
                      }}
                    >
                      {stat.value}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      color: stat.available ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.5)',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      minHeight: '40px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      px: 1,
                    }}
                  >
                    {stat.label}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Mission Section */}
      <Box
        id="mission-section"
        className="animate-on-scroll"
        sx={{
          py: { xs: 8, md: 10 },
          backgroundColor: 'white',
          opacity: isVisible['mission-section'] ? 1 : 0,
          transform: isVisible['mission-section'] ? 'translateY(0)' : 'translateY(40px)',
          transition: 'all 0.8s ease-out',
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  position: 'relative',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: -20,
                    left: -20,
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(135deg, #442cd4 0%, #6b46f0 100%)',
                    borderRadius: 4,
                    opacity: 0.1,
                    zIndex: 0,
                  },
                }}
              >
                <Box
                  component="img"
                  src="https://images.unsplash.com/photo-1582407947304-fd86f028f716?q=80&w=1200&auto=format&fit=crop"
                  alt="Nuestra Misión"
                  sx={{
                    width: '100%',
                    borderRadius: 4,
                    boxShadow: '0 30px 80px rgba(68, 44, 212, 0.2)',
                    position: 'relative',
                    zIndex: 1,
                    transition: 'transform 0.5s ease',
                    '&:hover': {
                      transform: 'scale(1.03) rotate(1deg)',
                    },
                  }}
                />
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  display: 'inline-block',
                  px: 3,
                  py: 1,
                  backgroundColor: 'rgba(68, 44, 212, 0.1)',
                  borderRadius: 20,
                  mb: 2,
                }}
              >
                <Typography
                  sx={{
                    color: '#442cd4',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                  }}
                >
                  Nuestra Misión
                </Typography>
              </Box>
              <Typography
                variant="h3"
                sx={{
                  fontSize: { xs: '2rem', md: '2.75rem' },
                  fontWeight: 900,
                  color: '#0f172a',
                  mb: 2,
                  lineHeight: 1.2,
                }}
              >
                Democratizar el acceso a la vivienda en México
              </Typography>
              <Typography
                sx={{
                  fontSize: '1.15rem',
                  color: '#475569',
                  lineHeight: 1.9,
                  mb: 2,
                }}
              >
                En <strong style={{ color: '#442cd4', fontWeight: 700 }}>OIKY</strong>, creemos que todos los mexicanos merecen tener acceso a información clara, transparente y confiable sobre créditos hipotecarios. Nuestra misión es transformar el proceso de compra de vivienda en una experiencia sencilla, educativa y empoderada.
              </Typography>
              <Typography
                sx={{
                  fontSize: '1.15rem',
                  color: '#475569',
                  lineHeight: 1.9,
                  mb: 2,
                }}
              >
                No somos solo una plataforma de comparación de créditos. Somos tu aliado estratégico que te acompaña desde la búsqueda de la propiedad perfecta hasta el cierre del mejor crédito hipotecario del mercado.
              </Typography>
              <Typography
                sx={{
                  fontSize: '1.15rem',
                  color: '#475569',
                  lineHeight: 1.9,
                }}
              >
                Combinamos tecnología de punta con un enfoque humano para brindarte las herramientas necesarias para tomar la decisión más importante de tu vida con total confianza.
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Vision Section */}
      <Box
        id="vision-section"
        className="animate-on-scroll"
        sx={{
          py: { xs: 8, md: 10 },
          backgroundColor: '#f8fafc',
          opacity: isVisible['vision-section'] ? 1 : 0,
          transform: isVisible['vision-section'] ? 'translateY(0)' : 'translateY(40px)',
          transition: 'all 0.8s ease-out',
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6} order={{ xs: 2, md: 1 }}>
              <Box
                sx={{
                  display: 'inline-block',
                  px: 3,
                  py: 1,
                  backgroundColor: 'rgba(255, 145, 77, 0.1)',
                  borderRadius: 20,
                  mb: 2,
                }}
              >
                <Typography
                  sx={{
                    color: '#ff914d',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                  }}
                >
                  Nuestra Visión
                </Typography>
              </Box>
              <Typography
                variant="h3"
                sx={{
                  fontSize: { xs: '2rem', md: '2.75rem' },
                  fontWeight: 900,
                  color: '#0f172a',
                  mb: 2,
                  lineHeight: 1.2,
                }}
              >
                Ser la plataforma #1 de bienes raíces en México
              </Typography>
              <Typography
                sx={{
                  fontSize: '1.15rem',
                  color: '#475569',
                  lineHeight: 1.9,
                  mb: 2,
                }}
              >
                Visualizamos un México donde cualquier persona, sin importar su origen o situación económica, pueda acceder a información confiable sobre propiedades y créditos hipotecarios, tomando decisiones informadas que transformen su vida.
              </Typography>
              <Typography
                sx={{
                  fontSize: '1.15rem',
                  color: '#475569',
                  lineHeight: 1.9,
                  mb: 2,
                }}
              >
                Queremos eliminar las barreras de información, los procesos complicados y la falta de transparencia que históricamente han dificultado el acceso a la vivienda en nuestro país.
              </Typography>
              <Typography
                sx={{
                  fontSize: '1.15rem',
                  color: '#475569',
                  lineHeight: 1.9,
                }}
              >
                Para 2030, aspiramos a haber ayudado a más de 1 millón de familias mexicanas a encontrar su hogar ideal y el mejor crédito hipotecario disponible.
              </Typography>
            </Grid>
            <Grid item xs={12} md={6} order={{ xs: 1, md: 2 }}>
              <Box
                sx={{
                  position: 'relative',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    bottom: -20,
                    right: -20,
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(135deg, #ff914d 0%, #ffb280 100%)',
                    borderRadius: 4,
                    opacity: 0.1,
                    zIndex: 0,
                  },
                }}
              >
                <Box
                  component="img"
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop"
                  alt="Nuestra Visión"
                  sx={{
                    width: '100%',
                    borderRadius: 4,
                    boxShadow: '0 30px 80px rgba(255, 145, 77, 0.2)',
                    position: 'relative',
                    zIndex: 1,
                    transition: 'transform 0.5s ease',
                    '&:hover': {
                      transform: 'scale(1.03) rotate(-1deg)',
                    },
                  }}
                />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Values Section */}
      <Box
        id="values-section"
        className="animate-on-scroll"
        sx={{
          py: { xs: 8, md: 10 },
          backgroundColor: 'white',
          opacity: isVisible['values-section'] ? 1 : 0,
          transform: isVisible['values-section'] ? 'translateY(0)' : 'translateY(40px)',
          transition: 'all 0.8s ease-out',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Box
              sx={{
                display: 'inline-block',
                px: 3,
                py: 1,
                backgroundColor: 'rgba(68, 44, 212, 0.1)',
                borderRadius: 20,
                mb: 2,
              }}
            >
              <Typography
                sx={{
                  color: '#442cd4',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                }}
              >
                Nuestros Valores
              </Typography>
            </Box>
            <Typography
              variant="h3"
              sx={{
                fontSize: { xs: '2rem', md: '2.75rem' },
                fontWeight: 900,
                color: '#0f172a',
                mb: 3,
              }}
            >
              ¿Por qué elegir OIKY?
            </Typography>
            <Typography
              sx={{
                fontSize: '1.1rem',
                color: '#64748b',
                maxWidth: '800px',
                mx: 'auto',
                lineHeight: 1.7,
              }}
            >
              Estos son los pilares que guían cada decisión que tomamos y cada funcionalidad que desarrollamos
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {[
              {
                icon: <SearchIcon sx={{ fontSize: 48 }} />,
                title: 'Búsqueda Inteligente',
                description: 'Nuestro algoritmo avanzado encuentra propiedades que se ajustan perfectamente a tu presupuesto, ubicación preferida y estilo de vida. Filtra por zona, precio, amenidades y mucho más.',
                color: '#442cd4',
                image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=600&auto=format&fit=crop',
              },
              {
                icon: <TrendingUpIcon sx={{ fontSize: 48 }} />,
                title: 'Comparación en Tiempo Real',
                description: 'Comparamos más de 25 opciones de crédito hipotecario de los principales bancos y entidades financieras de México. Siempre actualizado con las tasas más recientes del mercado.',
                color: '#ff914d',
                image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=600&auto=format&fit=crop',
              },
              {
                icon: <SecurityIcon sx={{ fontSize: 48 }} />,
                title: 'Transparencia Total',
                description: 'Sin letra pequeña ni sorpresas. Mostramos todos los costos, tasas de interés, comisiones, seguros y condiciones de cada crédito de forma clara y detallada para que tomes decisiones informadas.',
                color: '#22c55e',
                image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=600&auto=format&fit=crop',
              },
              {
                icon: <SpeedIcon sx={{ fontSize: 48 }} />,
                title: 'Proceso Rápido y Sencillo',
                description: 'Simulaciones instantáneas en menos de 30 segundos. Conexión directa con asesores verificados y expertos en financiamiento para agilizar tu proceso de aprobación y cierre.',
                color: '#8b5cf6',
                image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=600&auto=format&fit=crop',
              },
              {
                icon: <VerifiedIcon sx={{ fontSize: 48 }} />,
                title: 'Información Verificada',
                description: 'Trabajamos directamente con instituciones financieras autorizadas por la CNBV. Toda nuestra información es verificada y actualizada constantemente para garantizar precisión.',
                color: '#0ea5e9',
                image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=600&auto=format&fit=crop',
              },
              {
                icon: <HandshakeIcon sx={{ fontSize: 48 }} />,
                title: 'Compromiso con el Cliente',
                description: 'Tu éxito es nuestro éxito. Nuestro equipo de expertos está disponible para asesorarte sin costo y sin compromiso en cada etapa del proceso de compra de tu vivienda.',
                color: '#f59e0b',
                image: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=600&auto=format&fit=crop',
              },
            ].map((value, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    borderRadius: 3,
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    overflow: 'hidden',
                    animation: `fadeInUp 0.6s ease-out ${index * 0.1}s both`,
                    '&:hover': {
                      transform: 'translateY(-12px) scale(1.02)',
                      boxShadow: `0 20px 50px ${value.color}30`,
                    },
                  }}
                >
                  <Box
                    sx={{
                      position: 'relative',
                      height: 180,
                      backgroundImage: `url(${value.image})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: `linear-gradient(135deg, ${value.color}CC 0%, ${value.color}99 100%)`,
                      },
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 20,
                        left: 20,
                        width: 70,
                        height: 70,
                        borderRadius: 3,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'white',
                        color: value.color,
                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
                      }}
                    >
                      {value.icon}
                    </Box>
                  </Box>
                  <CardContent sx={{ p: 3 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 800,
                        color: '#0f172a',
                        mb: 1.5,
                        fontSize: '1.2rem',
                      }}
                    >
                      {value.title}
                    </Typography>
                    <Typography
                      sx={{
                        color: '#64748b',
                        lineHeight: 1.8,
                        fontSize: '0.95rem',
                      }}
                    >
                      {value.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* What we do Section */}
      <Box
        id="services-section"
        className="animate-on-scroll"
        sx={{
          py: { xs: 8, md: 10 },
          background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)',
          opacity: isVisible['services-section'] ? 1 : 0,
          transform: isVisible['services-section'] ? 'translateY(0)' : 'translateY(40px)',
          transition: 'all 0.8s ease-out',
        }}
      >
        <Container maxWidth="lg">
          {/* Header Image */}
          <Box
            sx={{
              mb: 5,
              borderRadius: 4,
              overflow: 'hidden',
              position: 'relative',
              height: { xs: 200, md: 300 },
            }}
          >
            <Box
              component="img"
              src="https://images.unsplash.com/photo-1582407947304-fd86f028f716?q=80&w=2000&auto=format&fit=crop"
              alt="Nuestros Servicios"
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(135deg, rgba(255, 145, 77, 0.85) 0%, rgba(68, 44, 212, 0.85) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Box sx={{ textAlign: 'center' }}>
                <Typography
                  sx={{
                    color: 'white',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    mb: 2,
                  }}
                >
                  Nuestros Servicios
                </Typography>
                <Typography
                  variant="h3"
                  sx={{
                    fontSize: { xs: '2rem', md: '2.75rem' },
                    fontWeight: 900,
                    color: 'white',
                    mb: 2,
                  }}
                >
                  Todo lo que necesitas en un solo lugar
                </Typography>
                <Typography
                  sx={{
                    fontSize: '1.15rem',
                    color: 'rgba(255, 255, 255, 0.95)',
                    maxWidth: '700px',
                    mx: 'auto',
                    lineHeight: 1.8,
                  }}
                >
                  OIKY integra todos los servicios que necesitas para encontrar y financiar tu hogar ideal
                </Typography>
              </Box>
            </Box>
          </Box>

          <Grid container spacing={4}>
            {[
              {
                icon: <HomeIcon sx={{ fontSize: 60 }} />,
                title: 'Portal de Propiedades (Próximamente)',
                description: 'Próximamente tendrás acceso a miles de listados actualizados de casas, departamentos, terrenos y desarrollos en toda la República Mexicana. Nuestro catálogo se actualizará diariamente con las mejores opciones del mercado.',
                features: ['Búsqueda avanzada con filtros personalizados', 'Tours virtuales en 3D', 'Historial de precios y análisis de mercado', 'Alertas automáticas de nuevas propiedades'],
                color: '#442cd4',
                image: 'https://images.unsplash.com/photo-1560184897-ae75f418493e?q=80&w=1200&auto=format&fit=crop',
              },
              {
                icon: <AssessmentIcon sx={{ fontSize: 60 }} />,
                title: 'Simulador Hipotecario Avanzado',
                description: 'Nuestra herramienta estrella te permite calcular tu mensualidad, comparar opciones de crédito y encontrar el mejor banco para tu perfil en segundos. Todo completamente gratis y sin compromiso.',
                features: ['Comparación de 25+ instituciones financieras', 'Cálculo de tabla de amortización completa', 'Análisis de capacidad de pago', 'Estimación de gastos notariales y avalúo'],
                color: '#ff914d',
                image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop',
              },
              {
                icon: <PeopleIcon sx={{ fontSize: 60 }} />,
                title: 'Asesoría Personalizada',
                description: 'Conectamos con asesores inmobiliarios y financieros certificados y verificados que te guían en todo el proceso de compra, desde la búsqueda hasta el cierre del crédito.',
                features: ['Asesores con experiencia comprobada', 'Asesoría sin costo para usuarios OIKY', 'Seguimiento del proceso paso a paso', 'Negociación con vendedores y bancos'],
                color: '#22c55e',
                image: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=1200&auto=format&fit=crop',
              },
            ].map((service, index) => (
              <Grid item xs={12} key={index}>
                <Card
                  sx={{
                    overflow: 'hidden',
                    borderRadius: 4,
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)',
                    transition: 'all 0.4s ease',
                    animation: `fadeInUp 0.6s ease-out ${index * 0.2}s both`,
                    '&:hover': {
                      boxShadow: `0 20px 60px ${service.color}30`,
                      transform: 'translateY(-8px)',
                    },
                  }}
                >
                  {/* Image at top */}
                  <Box
                    sx={{
                      position: 'relative',
                      width: '100%',
                      height: { xs: 250, md: 350 },
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={service.image}
                      alt={service.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: `linear-gradient(135deg, ${service.color}AA 0%, ${service.color}DD 100%)`,
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 30,
                        left: 30,
                        width: 90,
                        height: 90,
                        borderRadius: 3,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'white',
                        color: service.color,
                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
                      }}
                    >
                      {service.icon}
                    </Box>
                  </Box>

                  {/* Content below */}
                  <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 900,
                        color: '#0f172a',
                        mb: 2,
                        fontSize: { xs: '1.5rem', md: '1.75rem' },
                      }}
                    >
                      {service.title}
                    </Typography>
                    <Typography
                      sx={{
                        color: '#475569',
                        fontSize: '1.05rem',
                        lineHeight: 1.7,
                        mb: 2,
                      }}
                    >
                      {service.description}
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      {service.features.map((feature, fIndex) => (
                        <Box key={fIndex} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Box
                            sx={{
                              minWidth: 8,
                              height: 8,
                              borderRadius: '50%',
                              backgroundColor: service.color,
                            }}
                          />
                          <Typography
                            sx={{
                              color: '#64748b',
                              fontSize: '0.95rem',
                              lineHeight: 1.6,
                            }}
                          >
                            {feature}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Testimonials Section - Slider */}
      <Box
        id="testimonials-section"
        className="animate-on-scroll"
        sx={{
          py: { xs: 8, md: 10 },
          backgroundColor: '#f8fafc',
          opacity: isVisible['testimonials-section'] ? 1 : 0,
          transform: isVisible['testimonials-section'] ? 'translateY(0)' : 'translateY(40px)',
          transition: 'all 0.8s ease-out',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Box
              sx={{
                display: 'inline-block',
                px: 3,
                py: 1,
                backgroundColor: 'rgba(68, 44, 212, 0.1)',
                borderRadius: 20,
                mb: 2,
              }}
            >
              <Typography
                sx={{
                  color: '#442cd4',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                }}
              >
                Testimonios
              </Typography>
            </Box>
            <Typography
              variant="h3"
              sx={{
                fontSize: { xs: '2rem', md: '2.75rem' },
                fontWeight: 900,
                color: '#0f172a',
                mb: 3,
              }}
            >
              Lo que dicen nuestros usuarios
            </Typography>
            <Typography
              sx={{
                fontSize: '1.1rem',
                color: '#64748b',
                maxWidth: '800px',
                mx: 'auto',
                lineHeight: 1.7,
              }}
            >
              Miles de familias mexicanas ya encontraron su hogar ideal con OIKY
            </Typography>
          </Box>

          {/* Testimonial Slider */}
          <Box sx={{ position: 'relative', maxWidth: '900px', mx: 'auto' }}>
            {[
              {
                name: 'María González',
                role: 'Compradora en CDMX',
                avatar: 'https://i.pravatar.cc/150?img=1',
                rating: 5,
                comment: 'OIKY me ayudó a encontrar el departamento perfecto en Polanco y a conseguir un crédito con una tasa excelente. El proceso fue muchísimo más simple de lo que imaginaba. ¡100% recomendado!',
              },
              {
                name: 'Carlos Ramírez',
                role: 'Comprador en Monterrey',
                avatar: 'https://i.pravatar.cc/150?img=12',
                rating: 5,
                comment: 'La comparación de créditos en tiempo real me ahorró semanas de investigación. Pude ver todas las opciones en un solo lugar y elegir la que mejor se adaptaba a mi presupuesto. Excelente servicio.',
              },
              {
                name: 'Ana Martínez',
                role: 'Compradora en Guadalajara',
                avatar: 'https://i.pravatar.cc/150?img=5',
                rating: 5,
                comment: 'Como primeriza en compra de vivienda, OIKY me guió paso a paso. Los asesores fueron super profesionales y la plataforma es muy intuitiva. Ya estoy viviendo en la casa de mis sueños.',
              },
            ].map((testimonial, index) => (
              <Box
                key={index}
                sx={{
                  display: currentTestimonial === index ? 'block' : 'none',
                  animation: currentTestimonial === index ? 'fadeIn 0.8s ease-in-out' : 'none',
                  '@keyframes fadeIn': {
                    from: { opacity: 0, transform: 'scale(0.95)' },
                    to: { opacity: 1, transform: 'scale(1)' },
                  },
                }}
              >
                <Card
                  sx={{
                    p: { xs: 4, md: 6 },
                    borderRadius: 4,
                    boxShadow: '0 20px 60px rgba(68, 44, 212, 0.15)',
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                    border: '2px solid rgba(68, 44, 212, 0.1)',
                  }}
                >
                  <Box sx={{ textAlign: 'center', mb: 4 }}>
                    <Avatar
                      src={testimonial.avatar}
                      sx={{
                        width: 100,
                        height: 100,
                        mx: 'auto',
                        mb: 3,
                        border: '4px solid #442cd4',
                        boxShadow: '0 8px 24px rgba(68, 44, 212, 0.3)',
                      }}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <StarIcon key={i} sx={{ color: '#fbbf24', fontSize: 28 }} />
                      ))}
                    </Box>
                  </Box>
                  <Typography
                    sx={{
                      color: '#475569',
                      fontSize: { xs: '1.1rem', md: '1.25rem' },
                      lineHeight: 1.7,
                      mb: 3,
                      fontStyle: 'italic',
                      textAlign: 'center',
                      fontWeight: 500,
                    }}
                  >
                    "{testimonial.comment}"
                  </Typography>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography
                      sx={{
                        fontWeight: 800,
                        color: '#0f172a',
                        fontSize: '1.2rem',
                        mb: 0.5,
                      }}
                    >
                      {testimonial.name}
                    </Typography>
                    <Typography
                      sx={{
                        color: '#64748b',
                        fontSize: '1rem',
                      }}
                    >
                      {testimonial.role}
                    </Typography>
                  </Box>
                </Card>
              </Box>
            ))}

            {/* Navigation Buttons */}
            <IconButton
              onClick={() =>
                setCurrentTestimonial((prev) =>
                  prev === 0 ? 2 : prev - 1
                )
              }
              sx={{
                position: 'absolute',
                left: { xs: -10, md: -60 },
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'white',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  backgroundColor: '#442cd4',
                  color: 'white',
                  transform: 'translateY(-50%) scale(1.1)',
                },
                transition: 'all 0.3s ease',
                zIndex: 10,
              }}
            >
              <ChevronLeftIcon />
            </IconButton>
            <IconButton
              onClick={() =>
                setCurrentTestimonial((prev) =>
                  prev === 2 ? 0 : prev + 1
                )
              }
              sx={{
                position: 'absolute',
                right: { xs: -10, md: -60 },
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'white',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  backgroundColor: '#442cd4',
                  color: 'white',
                  transform: 'translateY(-50%) scale(1.1)',
                },
                transition: 'all 0.3s ease',
                zIndex: 10,
              }}
            >
              <ChevronRightIcon />
            </IconButton>

            {/* Dots Indicator */}
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5, mt: 4 }}>
              {[0, 1, 2].map((index) => (
                <Box
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  sx={{
                    width: currentTestimonial === index ? 40 : 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: currentTestimonial === index ? '#442cd4' : '#cbd5e1',
                    cursor: 'pointer',
                    transition: 'all 0.4s ease',
                    '&:hover': {
                      backgroundColor: currentTestimonial === index ? '#3622a0' : '#94a3b8',
                    },
                  }}
                />
              ))}
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Newsletter Section */}
      <Box
        id="newsletter-section"
        className="animate-on-scroll"
        sx={{
          py: { xs: 8, md: 10 },
          background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)',
          opacity: isVisible['newsletter-section'] ? 1 : 0,
          transform: isVisible['newsletter-section'] ? 'translateY(0)' : 'translateY(40px)',
          transition: 'all 0.8s ease-out',
        }}
      >
        <Container maxWidth="md">
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box
              sx={{
                display: 'inline-block',
                px: 3,
                py: 1,
                backgroundColor: 'rgba(68, 44, 212, 0.1)',
                borderRadius: 20,
                mb: 2,
              }}
            >
              <Typography
                sx={{
                  color: '#442cd4',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                }}
              >
                Mantente Informado
              </Typography>
            </Box>
            <Typography
              variant="h3"
              sx={{
                fontSize: { xs: '2rem', md: '2.75rem' },
                fontWeight: 900,
                color: '#0f172a',
                mb: 2,
              }}
            >
              Suscríbete a nuestro newsletter
            </Typography>
            <Typography
              sx={{
                fontSize: '1.1rem',
                color: '#475569',
                maxWidth: '700px',
                mx: 'auto',
                lineHeight: 1.7,
                mb: 4,
              }}
            >
              Recibe novedades sobre créditos hipotecarios, mejores tasas del mercado y el lanzamiento de nuestra plataforma de propiedades. ¡No te pierdas nada!
            </Typography>
          </Box>

          <Card
            sx={{
              p: { xs: 3, md: 5 },
              borderRadius: 4,
              boxShadow: '0 20px 60px rgba(68, 44, 212, 0.15)',
              background: 'linear-gradient(135deg, #ffffff 0%, #fefefe 100%)',
              border: '1px solid rgba(68, 44, 212, 0.1)',
            }}
          >
            <Box
              component="form"
              onSubmit={async (e: React.FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const email = formData.get('email') as string;

                if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                  alert('Por favor ingresa un correo electrónico válido');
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
                    alert('¡Gracias por suscribirte! Te mantendremos informado.');
                    (e.target as HTMLFormElement).reset();
                  } else {
                    alert(data.error || 'Error al registrar tu suscripción. Intenta de nuevo.');
                  }
                } catch (error) {
                  console.error('Error:', error);
                  alert('Error de conexión. Por favor intenta más tarde.');
                }
              }}
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: 2,
                alignItems: 'stretch',
              }}
            >
              <Box
                component="input"
                type="email"
                name="email"
                placeholder="tucorreo@ejemplo.com"
                required
                sx={{
                  flex: 1,
                  px: 3,
                  py: 2,
                  fontSize: '1rem',
                  border: '2px solid #e2e8f0',
                  borderRadius: 2,
                  outline: 'none',
                  transition: 'all 0.3s ease',
                  fontFamily: 'inherit',
                  '&:focus': {
                    borderColor: '#442cd4',
                    boxShadow: '0 0 0 3px rgba(68, 44, 212, 0.1)',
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
                  px: 4,
                  py: 2,
                  background: 'linear-gradient(135deg, #442cd4 0%, #6b46f0 100%)',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: '1rem',
                  textTransform: 'none',
                  borderRadius: 2,
                  boxShadow: '0 4px 12px rgba(68, 44, 212, 0.3)',
                  transition: 'all 0.3s ease',
                  whiteSpace: 'nowrap',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #3622a0 0%, #5a38c9 100%)',
                    boxShadow: '0 6px 16px rgba(68, 44, 212, 0.4)',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                Suscribirme
              </Button>
            </Box>
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                textAlign: 'center',
                color: '#64748b',
                fontSize: '0.85rem',
                mt: 2,
              }}
            >
              No compartimos tu información. Puedes cancelar tu suscripción en cualquier momento.
            </Typography>
          </Card>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box
        sx={{
          position: 'relative',
          py: { xs: 8, md: 10 },
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'url(https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=2400&auto=format&fit=crop)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: { xs: 'scroll', md: 'fixed' },
            zIndex: 0,
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(135deg, rgba(68, 44, 212, 0.92) 0%, rgba(107, 70, 240, 0.88) 100%)',
            zIndex: 1,
          },
        }}
      >
        <Container maxWidth="md" sx={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
          <Box sx={{ mb: 4 }}>
            <TrophyIcon sx={{ fontSize: 80, color: '#fbbf24', mb: 2 }} />
          </Box>
          <Typography
            variant="h3"
            sx={{
              fontSize: { xs: '2rem', md: '3rem' },
              fontWeight: 900,
              mb: 2,
              color: 'white',
              lineHeight: 1.2,
            }}
          >
            ¿Listo para encontrar tu hogar ideal?
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: '1.1rem', md: '1.3rem' },
              mb: 3,
              color: 'rgba(255, 255, 255, 0.95)',
              lineHeight: 1.8,
              maxWidth: '700px',
              mx: 'auto',
            }}
          >
            Usa nuestro simulador hipotecario gratuito y descubre en segundos cuánto puedes financiar y cuál es el mejor banco para ti. Sin costo, sin compromiso.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              onClick={() => router.push('/')}
              variant="contained"
              size="large"
              sx={{
                py: 2.5,
                px: 5,
                backgroundColor: '#ff914d',
                borderRadius: 30,
                textTransform: 'none',
                fontWeight: 800,
                fontSize: '1.2rem',
                boxShadow: '0 8px 30px rgba(255, 145, 77, 0.5)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: '#ea6a0f',
                  boxShadow: '0 12px 40px rgba(255, 145, 77, 0.6)',
                  transform: 'translateY(-4px) scale(1.05)',
                },
              }}
              endIcon={<SearchIcon sx={{ fontSize: 28 }} />}
            >
              Simular Crédito Ahora
            </Button>
          </Box>
          <Box sx={{ mt: 4, display: 'flex', gap: 4, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <VerifiedIcon sx={{ color: '#22c55e', fontSize: 24 }} />
              <Typography sx={{ color: 'white', fontSize: '0.9rem', fontWeight: 600 }}>
                100% Gratis
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SpeedIcon sx={{ color: '#22c55e', fontSize: 24 }} />
              <Typography sx={{ color: 'white', fontSize: '0.9rem', fontWeight: 600 }}>
                Resultados en 30 segundos
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SecurityIcon sx={{ color: '#22c55e', fontSize: 24 }} />
              <Typography sx={{ color: 'white', fontSize: '0.9rem', fontWeight: 600 }}>
                Sin compromiso
              </Typography>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          background: 'linear-gradient(180deg, #0f172a 0%, #020617 100%)',
          color: 'white',
          py: 6,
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
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <Box
                component="img"
                src="/imgs/logotipo.png"
                alt="OIKY Logo"
                sx={{
                  height: 100,
                  width: 'auto',
                  objectFit: 'contain',
                  transition: 'transform 0.3s ease',
                  '&:hover': {
                    transform: 'scale(1.1)',
                  },
                }}
              />
              <Box>
                <Typography variant="caption" sx={{ color: '#94a3b8', fontSize: '0.85rem', display: 'block', mb: 0.5 }}>
                  © {new Date().getFullYear()} OIKY. Todos los derechos reservados
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.75rem' }}>
                  Tu aliado en bienes raíces e hipotecas
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link
                onClick={() => router.push('/')}
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    color: '#442cd4',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                Inicio
              </Link>
              <Link
                onClick={() => router.push('/')}
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    color: '#442cd4',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                Simulador
              </Link>
              <Link
                onClick={() => router.push('/quienes-somos')}
                sx={{
                  color: '#442cd4',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                Quiénes somos
              </Link>
            </Box>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
