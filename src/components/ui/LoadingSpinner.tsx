/**
 * Loading Spinner Component
 *
 * Displays an animated loading spinner with optional message
 */

'use client';

import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

interface LoadingSpinnerProps {
  /** Optional loading message */
  message?: string;

  /** Size of the spinner */
  size?: number;
}

/**
 * LoadingSpinner Component
 *
 * Shows a centered loading indicator with customizable message
 */
export function LoadingSpinner({ message = 'Loading...', size = 60 }: LoadingSpinnerProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: 8,
        gap: 3,
      }}
    >
      <CircularProgress
        size={size}
        thickness={4}
        sx={{
          color: 'primary.main',
        }}
      />
      {message && (
        <Typography variant="body1" color="text.secondary">
          {message}
        </Typography>
      )}
    </Box>
  );
}
