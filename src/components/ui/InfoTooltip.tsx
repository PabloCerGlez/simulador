'use client';

import React from 'react';
import { Box, Tooltip, TooltipProps, styled, tooltipClasses } from '@mui/material';

interface InfoTooltipProps {
  title: string;
  size?: 'small' | 'medium';
}

const CustomTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: '#442cd4',
    color: '#ffffff',
    maxWidth: 400,
    fontSize: '0.875rem',
    padding: '12px 16px',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(68, 44, 212, 0.3)',
    lineHeight: 1.5,
  },
  [`& .${tooltipClasses.arrow}`]: {
    color: '#442cd4',
  },
}));

export function InfoTooltip({ title, size = 'small' }: InfoTooltipProps) {
  const iconSize = size === 'small' ? 14 : 16;
  const fontSize = size === 'small' ? '0.65rem' : '0.75rem';

  return (
    <CustomTooltip title={title} arrow placement="top">
      <Box
        component="span"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: iconSize,
          height: iconSize,
          borderRadius: '50%',
          backgroundColor: '#ff914d',
          color: 'white',
          fontSize,
          fontWeight: 700,
          lineHeight: 1,
          cursor: 'help',
          transition: 'all 0.2s ease',
          '&:hover': {
            backgroundColor: '#ff7a2e',
            transform: 'scale(1.1)',
          },
        }}
      >
        ?
      </Box>
    </CustomTooltip>
  );
}
