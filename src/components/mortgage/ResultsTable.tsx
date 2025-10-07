/**
 * ResultsTable Component
 *
 * Displays mortgage credit search results in a sortable, filterable table
 * Features animations, sorting capabilities, and action buttons
 */

'use client';

import React, { useState, useMemo } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  IconButton,
  Typography,
  Chip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Fade,
  Tooltip,
} from '@mui/material';
import {
  ArrowUpward as ArrowUpIcon,
  ArrowDownward as ArrowDownIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { formatCurrency, parseTimeToHours } from '@/lib/calculations';
import type { CreditResult, SortField, SortOrder } from '@/types/mortgage';

interface ResultsTableProps {
  /** Array of credit results to display */
  results: CreditResult[];

  /** Callback when user selects a credit option */
  onSelectCredit: (credit: CreditResult) => void;

  /** Email address for confirmation */
  userEmail: string;
}

/**
 * ResultsTable Component
 *
 * Provides an interactive table with sorting, animations, and selection functionality
 */
export function ResultsTable({ results, onSelectCredit, userEmail }: ResultsTableProps) {
  const [sortField, setSortField] = useState<SortField>('totalPayment');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // Sort results based on current field and order
  const sortedResults = useMemo(() => {
    return [...results].sort((a, b) => {
      let aValue: number;
      let bValue: number;

      switch (sortField) {
        case 'totalPayment':
          aValue = a.totalPayment;
          bValue = b.totalPayment;
          break;
        case 'interestAndFees':
          aValue = a.interestAndFees;
          bValue = b.interestAndFees;
          break;
        case 'catWithoutVat':
          aValue = a.catWithoutVat;
          bValue = b.catWithoutVat;
          break;
        case 'disbursementTime':
          aValue = parseTimeToHours(a.disbursementTime);
          bValue = parseTimeToHours(b.disbursementTime);
          break;
        default:
          return 0;
      }

      const comparison = aValue - bValue;
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [results, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (field === sortField) {
      // Toggle order if clicking the same field
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new field with ascending order
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleSelect = (credit: CreditResult) => {
    onSelectCredit(credit);
  };

  if (results.length === 0) {
    return (
      <Paper
        elevation={2}
        sx={{
          p: 8,
          textAlign: 'center',
          borderRadius: 3,
        }}
      >
        <Typography variant="h6" color="text.secondary">
          No results found for your search criteria
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Try adjusting your filters
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      {/* Results Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Available Options
          </Typography>
          <Chip
            label={`${results.length} ${results.length === 1 ? 'result' : 'results'} found`}
            color="primary"
            size="small"
          />
        </Box>

        {/* Sort Controls */}
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Sort by</InputLabel>
            <Select
              value={sortField}
              label="Sort by"
              onChange={(e) => setSortField(e.target.value as SortField)}
            >
              <MenuItem value="totalPayment">Total Payment</MenuItem>
              <MenuItem value="interestAndFees">Interest & Fees</MenuItem>
              <MenuItem value="catWithoutVat">CAT without VAT</MenuItem>
              <MenuItem value="disbursementTime">Disbursement Time</MenuItem>
            </Select>
          </FormControl>

          <Tooltip title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}>
            <IconButton
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              sx={{
                bgcolor: 'primary.main',
                color: 'white',
                '&:hover': { bgcolor: 'primary.dark' },
              }}
            >
              {sortOrder === 'asc' ? <ArrowUpIcon /> : <ArrowDownIcon />}
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Table */}
      <TableContainer
        component={Paper}
        elevation={2}
        sx={{ borderRadius: 3, overflow: 'hidden' }}
      >
        <Table>
          <TableHead>
            <TableRow
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              }}
            >
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Product</TableCell>
              <TableCell
                sx={{ color: 'white', fontWeight: 600, cursor: 'pointer' }}
                onClick={() => handleSort('totalPayment')}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  Total Payment
                  {sortField === 'totalPayment' && (
                    sortOrder === 'asc' ? <ArrowUpIcon fontSize="small" /> : <ArrowDownIcon fontSize="small" />
                  )}
                </Box>
              </TableCell>
              <TableCell
                sx={{ color: 'white', fontWeight: 600, cursor: 'pointer' }}
                onClick={() => handleSort('interestAndFees')}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  Interest + Fees
                  {sortField === 'interestAndFees' && (
                    sortOrder === 'asc' ? <ArrowUpIcon fontSize="small" /> : <ArrowDownIcon fontSize="small" />
                  )}
                </Box>
              </TableCell>
              <TableCell
                sx={{ color: 'white', fontWeight: 600, cursor: 'pointer' }}
                onClick={() => handleSort('disbursementTime')}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  Disbursement Time
                  {sortField === 'disbursementTime' && (
                    sortOrder === 'asc' ? <ArrowUpIcon fontSize="small" /> : <ArrowDownIcon fontSize="small" />
                  )}
                </Box>
              </TableCell>
              <TableCell
                sx={{ color: 'white', fontWeight: 600, cursor: 'pointer' }}
                onClick={() => handleSort('catWithoutVat')}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  CAT w/o VAT
                  {sortField === 'catWithoutVat' && (
                    sortOrder === 'asc' ? <ArrowUpIcon fontSize="small" /> : <ArrowDownIcon fontSize="small" />
                  )}
                </Box>
              </TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedResults.map((credit, index) => (
              <Fade key={credit.id} in timeout={300 + index * 50}>
                <TableRow
                  hover
                  sx={{
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'scale(1.01)',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    },
                  }}
                >
                  <TableCell>
                    <Box>
                      <Typography variant="body1" fontWeight={600}>
                        {credit.bank}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {credit.product}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body1" fontWeight={600}>
                      {formatCurrency(credit.totalPayment)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body1"
                      color={credit.interestAndFees > 0 ? 'warning.main' : 'success.main'}
                    >
                      {formatCurrency(credit.interestAndFees)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={credit.disbursementTime}
                      size="small"
                      color="info"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body1">
                      {credit.catWithoutVat.toFixed(2)}%
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<CheckCircleIcon />}
                      onClick={() => handleSelect(credit)}
                      sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        textTransform: 'none',
                        fontWeight: 600,
                        '&:hover': {
                          background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                        },
                      }}
                    >
                      I want it
                    </Button>
                  </TableCell>
                </TableRow>
              </Fade>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
