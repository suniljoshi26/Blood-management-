import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, CircularProgress, Button } from '@mui/material';
import { Refresh as RefreshIcon } from '@mui/icons-material';
import { inventoryStorage } from '../utils/storage';
import BarcodeManager from '../components/BarcodeManager';

const Barcodes = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadInventory = () => {
    try {
      const items = inventoryStorage.getAll();
      setInventory(items);
      setError(null);
    } catch (err) {
      console.error('Error loading inventory:', err);
      setError('Failed to load inventory data');
      setInventory([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
    
    // Listen for storage events to sync data between tabs
    const handleStorageChange = (e) => {
      if (e.key === 'bloodBankInventory') {
        loadInventory();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    loadInventory();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Typography color="error" variant="h6">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Button
        variant="outlined"
        startIcon={loading ? <CircularProgress size={20} /> : <RefreshIcon />}
        onClick={handleRefresh}
        disabled={loading}
        sx={{ mb: 2 }}
      >
        {loading ? 'Refreshing...' : 'Refresh Data'}
      </Button>
      <Typography variant="h4" gutterBottom>
        Barcode Management
      </Typography>
      <Box>
        <BarcodeManager inventory={inventory} />
      </Box>
    </Box>
  );
};

export default Barcodes;
