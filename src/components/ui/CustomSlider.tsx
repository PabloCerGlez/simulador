/**
 * Custom Slider Component
 *
 * A reusable slider component built on top of Material-UI's Slider
 * with custom styling and value display.
 */

'use client';

import React from 'react';
import { Box, Slider, Typography, SliderProps } from '@mui/material';
import { formatCurrency, formatNumber } from '@/lib/calculations';

interface CustomSliderProps extends Omit<SliderProps, 'onChange'> {
  /** Label displayed above the slider */
  label: string;

  /** Current value */
  value: number;

  /** Callback when value changes */
  onChange: (value: number) => void;

  /** Whether to format the value as currency */
  isCurrency?: boolean;

  /** Optional suffix for the value (e.g., "meses") */
  suffix?: string;
}

/**
 * CustomSlider Component
 *
 * Provides an interactive slider with value display
 * Supports both currency and numeric formatting
 */
export function CustomSlider({
  label,
  value,
  onChange,
  isCurrency = false,
  suffix = '',
  min = 0,
  max = 100,
  step = 1,
  ...sliderProps
}: CustomSliderProps) {
  const handleChange = (_event: Event, newValue: number | number[]) => {
    onChange(Array.isArray(newValue) ? newValue[0] : newValue);
  };

  const formatValue = (val: number): string => {
    if (isCurrency) {
      return formatCurrency(val);
    }
    return `${formatNumber(val)}${suffix ? ` ${suffix}` : ''}`;
  };

  return (
    <Box sx={{ width: '100%' }}>
      {label && (
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 600,
            color: 'text.primary',
            mb: 0.5,
          }}
        >
          {label}
        </Typography>
      )}

      <Slider
        value={value}
        onChange={handleChange}
        min={min}
        max={max}
        step={step}
        sx={{
          color: '#442cd4',
          height: 12,
          mb: 1,
          '& .MuiSlider-track': {
            border: 'none',
            backgroundColor: '#442cd4',
            height: 12,
          },
          '& .MuiSlider-thumb': {
            height: 32,
            width: 32,
            backgroundColor: '#fff',
            border: '4px solid #442cd4',
            '&:focus, &:hover, &.Mui-active, &.Mui-focusVisible': {
              boxShadow: '0 0 0 8px rgba(68, 44, 212, 0.16)',
            },
            '&:before': {
              display: 'none',
            },
          },
          '& .MuiSlider-rail': {
            opacity: 0.3,
            backgroundColor: '#bfbfbf',
            height: 12,
          },
        }}
        {...sliderProps}
      />

      <Typography
        variant="body1"
        sx={{
          fontWeight: 700,
          color: '#442cd4',
          textAlign: 'center',
        }}
      >
        {formatValue(value)}
      </Typography>
    </Box>
  );
}
