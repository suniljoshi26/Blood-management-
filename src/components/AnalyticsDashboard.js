import {
  Box,
  Typography,
  Paper,
  Grid,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Divider,
  useTheme,
  Button,
  IconButton
} from '@mui/material';
import { Refresh as RefreshIcon } from '@mui/icons-material';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import React, { useState, useEffect } from 'react';
import { inventoryStorage, donorsStorage, requestsStorage } from '../utils/storage';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const AnalyticsDashboard = () => {
  const [inventory, setInventory] = useState([]);
  const [donors, setDonors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [inventoryData, donorsData, requestsData] = await Promise.all([
        inventoryStorage.getAll(),
        donorsStorage.getAll(),
        requestsStorage.getAll()
      ]);
      
      setInventory(inventoryData || []);
      setDonors(donorsData || []);
      setRequests(requestsData || []);
      setError(null);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };
  
  const loadInventory = loadData;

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

  // Calculate statistics
  const totalInventory = inventory.reduce((sum, item) => sum + (parseInt(item.quantity) || 0), 0);
  const totalDonors = donors.length;
  const totalRequests = requests.length;
  const pendingRequests = requests.filter(req => req.status === 'pending').length;
  
  const chartData = {
    // Inventory by status
    statusData: [
      { 
        name: 'In Stock', 
        value: inventory.filter(item => item.quantity > 10).length,
        color: '#4CAF50'
      },
      { 
        name: 'Low Stock', 
        value: inventory.filter(item => item.quantity > 0 && item.quantity <= 10).length,
        color: '#FFC107'
      },
      { 
        name: 'Out of Stock', 
        value: inventory.filter(item => item.quantity === 0).length,
        color: '#F44336'
      },
    ],
    
    // Blood type distribution
    bloodTypeData: inventory.map(item => ({
      name: item.bloodType,
      quantity: parseInt(item.quantity) || 0
    })).sort((a, b) => b.quantity - a.quantity),
    
    // Donors by blood type
    donorBloodTypeData: Object.entries(
      donors.reduce((acc, donor) => {
        const bloodType = donor.bloodType || 'Unknown';
        acc[bloodType] = (acc[bloodType] || 0) + 1;
        return acc;
      }, {})
    ).map(([name, count]) => ({ name, count })),
    
    // Request status
    requestStatusData: [
      { name: 'Pending', value: pendingRequests, color: '#FFC107' },
      { name: 'Completed', value: totalRequests - pendingRequests, color: '#4CAF50' },
    ]
  };

  if (loading) {
    return (
      <Box display="flex" flexDirection="column" alignItems="center" p={3}>
        <CircularProgress />
        <Typography variant="body2" color="textSecondary" style={{ marginTop: 8 }}>
          Loading analytics data...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={3}>
        <Alert severity="error" action={
          <Button color="inherit" size="small" onClick={handleRefresh}>
            Retry
          </Button>
        }>
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5">Blood Bank Analytics</Typography>
        <Box>
          <Button 
            variant="outlined" 
            onClick={handleRefresh} 
            startIcon={<RefreshIcon />}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </Button>
        </Box>
      </Box>
      
      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Total Blood Units</Typography>
              <Typography variant="h4">{totalInventory}</Typography>
              <Typography variant="caption" color="textSecondary">across {inventory.length} blood types</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Registered Donors</Typography>
              <Typography variant="h4">{totalDonors}</Typography>
              <Typography variant="caption" color="textSecondary">
                {chartData.donorBloodTypeData.length} blood types
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Blood Requests</Typography>
              <Typography variant="h4">{totalRequests}</Typography>
              <Typography variant="caption" color="textSecondary">
                {pendingRequests} pending
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>Inventory Status</Typography>
              <Typography variant="h4">
                {inventory.length > 0 ? 
                  `${Math.round((chartData.statusData[0].value / inventory.length) * 100)}%` : '0%'}
              </Typography>
              <Typography variant="caption" color="textSecondary">in good condition</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      <Grid container spacing={3}>
        {/* Blood Type Distribution */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="subtitle1" gutterBottom>
              Blood Type Distribution (Inventory)
            </Typography>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart 
                data={chartData.bloodTypeData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip 
                  formatter={(value) => [`${value} units`, 'Quantity']}
                  labelFormatter={(label) => `Blood Type: ${label}`}
                />
                <Legend />
                <Bar 
                  dataKey="quantity" 
                  name="Units Available"
                  fill="#8884d8"
                  radius={[4, 4, 0, 0]}
                >
                  {chartData.bloodTypeData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        
        {/* Stock Status */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="subtitle1" gutterBottom>
              Inventory Status
            </Typography>
            <ResponsiveContainer width="100%" height="90%">
              <PieChart>
                <Pie
                  data={chartData.statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent, value }) => 
                    `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                  }
                >
                  {chartData.statusData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color || COLORS[index % COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value, name, props) => [
                    `${value} ${value === 1 ? 'item' : 'items'}`,
                    props.payload.name
                  ]} 
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
      
      <Grid container spacing={3}>
        {/* Donors by Blood Type */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="subtitle1" gutterBottom>
              Donors by Blood Type
            </Typography>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart 
                data={chartData.donorBloodTypeData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip 
                  formatter={(value) => [`${value} donors`, 'Count']}
                  labelFormatter={(label) => `Blood Type: ${label}`}
                />
                <Legend />
                <Bar 
                  dataKey="count" 
                  name="Number of Donors"
                  fill="#82ca9d"
                  radius={[4, 4, 0, 0]}
                >
                  {chartData.donorBloodTypeData.map((entry, index) => (
                    <Cell 
                      key={`donor-cell-${index}`} 
                      fill={COLORS[(index + 2) % COLORS.length]} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        
        {/* Request Status */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="subtitle1" gutterBottom>
              Blood Request Status
            </Typography>
            <ResponsiveContainer width="100%" height="90%">
              <PieChart>
                <Pie
                  data={chartData.requestStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent, value }) => 
                    `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                  }
                >
                  {chartData.requestStatusData.map((entry, index) => (
                    <Cell 
                      key={`request-cell-${index}`} 
                      fill={entry.color || COLORS[(index + 3) % COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value, name, props) => [
                    `${value} ${value === 1 ? 'request' : 'requests'}`,
                    props.payload.name
                  ]} 
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AnalyticsDashboard;
