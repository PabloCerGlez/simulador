'use client';

import React, { useEffect, useState } from 'react';
import { Snackbar, Alert, Box, CircularProgress } from '@mui/material';
import { Sync as SyncIcon } from '@mui/icons-material';

interface UpdateNotificationProps {
  show: boolean;
  onClose?: () => void;
}

export function UpdateNotification({ show, onClose }: UpdateNotificationProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (show) {
      setOpen(true);
      const timer = setTimeout(() => {
        setOpen(false);
        onClose?.();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  return (
    <Snackbar
      open={open}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      sx={{
        '& .MuiSnackbarContent-root': {
          minWidth: '280px',
        },
      }}
    >
      <Alert
        icon={
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              animation: 'spin 1s linear infinite',
              '@keyframes spin': {
                '0%': { transform: 'rotate(0deg)' },
                '100%': { transform: 'rotate(360deg)' },
              },
            }}
          >
            <SyncIcon />
          </Box>
        }
        severity="info"
        sx={{
          width: '100%',
          backgroundColor: '#442cd4',
          color: 'white',
          fontWeight: 600,
          boxShadow: '0 4px 12px rgba(68, 44, 212, 0.4)',
          '& .MuiAlert-icon': {
            color: 'white',
          },
        }}
      >
        Actualizando información bancaria...
      </Alert>
    </Snackbar>
  );
}
