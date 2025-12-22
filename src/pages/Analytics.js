import React, { useState, useEffect, useCallback } from 'react';
import { 
  Box, 
  Typography, 
  CircularProgress, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  Chip,
  TextField,
  Grid,
  Card,
  CardContent
} from '@mui/material';
import { Search, Refresh as RefreshIcon } from '@mui/icons-material';
import { Alert, Button } from '@mui/material';
import { inventoryStorage } from '../utils/storage';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const Analytics = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadInventory = useCallback(() => {
    try {
      const inventoryData = inventoryStorage.getAll();
      setInventory(inventoryData || []);
      setError(null);
    } catch (err) {
      console.error('Error loading inventory:', err);
      setError('Failed to load inventory data from local storage');
      setInventory([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInventory();
    
    // Listen for storage changes
    const handleStorageChange = (e) => {
      if (e.key === 'bloodBankInventory') {
        loadInventory();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [loadInventory]);

  const chartData = {
    statusData: [
      { name: 'In Stock', value: inventory.filter(item => (item.quantity || 0) > 10).length },
      { name: 'Low Stock', value: inventory.filter(item => (item.quantity || 0) > 0 && (item.quantity || 0) <= 10).length },
      { name: 'Out of Stock', value: inventory.filter(item => (item.quantity || 0) === 0).length },
    ],
    bloodTypeData: inventory.map(item => ({
      name: item.bloodType,
      quantity: item.quantity || 0
    }))
  };

  const filteredInventory = inventory.filter(item => 
    item.bloodType?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (quantity) => {
    if (quantity === 0) return 'error';
    if (quantity <= 10) return 'warning';
    return 'success';
  };

  const getStatusText = (quantity) => {
    if (quantity === 0) return 'Out of Stock';
    if (quantity <= 10) return 'Low Stock';
    return 'In Stock';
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
      <Box p={3}>
        <Alert 
          severity="error" 
          action={
            <Button color="inherit" size="small" onClick={loadInventory}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Inventory Analytics</Typography>
        <Button 
          variant="outlined" 
          onClick={loadInventory} 
          startIcon={<RefreshIcon />}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </Box>
      
      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Total Blood Types</Typography>
              <Typography variant="h4">{inventory.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Total Units in Stock</Typography>
              <Typography variant="h4">
                {inventory.reduce((sum, item) => sum + (item.quantity || 0), 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Low Stock Items</Typography>
              <Typography variant="h4">
                {inventory.filter(item => (item.quantity || 0) <= 10 && (item.quantity || 0) > 0).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 300 }}>
            <Typography variant="subtitle1" gutterBottom>
              Inventory by Blood Type
            </Typography>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={chartData.bloodTypeData}>
                <XAxis dataKey="name" />
                <YAxis />
                <RechartsTooltip />
                <Legend />
                <Bar dataKey="quantity" fill="#8884d8" name="Units" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 300 }}>
            <Typography variant="subtitle1" gutterBottom>
              Stock Status
            </Typography>
            <ResponsiveContainer width="100%" height="90%">
              <PieChart>
                <Pie
                  data={chartData.statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {chartData.statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Inventory Table */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Inventory Details</Typography>
          <TextField
            size="small"
            placeholder="Search blood types..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <Search color="action" sx={{ mr: 1 }} />,
            }}
            sx={{ width: 300 }}
          />
        </Box>
        
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Blood Type</TableCell>
                <TableCell align="right">Quantity</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Last Updated</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredInventory.length > 0 ? (
                filteredInventory.map((item) => (
                  <TableRow key={item._id || item.bloodType}>
                    <TableCell>
                      <Typography variant="subtitle1">{item.bloodType}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body1">{item.quantity || 0} units</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={getStatusText(item.quantity || 0)} 
                        color={getStatusColor(item.quantity || 0)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {item.updatedAt 
                        ? new Date(item.updatedAt).toLocaleString() 
                        : 'N/A'}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                    <Typography color="textSecondary">
                      {searchTerm ? 'No matching blood types found' : 'No inventory data available'}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default Analytics;
