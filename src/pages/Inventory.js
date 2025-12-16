import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocalHospital as HospitalIcon,
} from '@mui/icons-material';

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const Inventory = () => {
  const [inventory, setInventory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Mock data - replace with API call in a real application
  useEffect(() => {
    const fetchInventory = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock data
        const mockInventory = bloodTypes.map(type => ({
          bloodType: type,
          quantity: Math.floor(Math.random() * 50) + 10, // Random quantity between 10-60
          criticalLevel: 10,
          location: 'Main Blood Bank',
          lastUpdated: new Date().toISOString().split('T')[0]
        }));
        
        setInventory(mockInventory);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching inventory:', error);
        setIsLoading(false);
      }
    };

    fetchInventory();
  }, []);

  const getStatusColor = (quantity, criticalLevel) => {
    if (quantity === 0) return 'error';
    if (quantity <= criticalLevel) return 'warning';
    return 'success';
  };

  const getStatusText = (quantity, criticalLevel) => {
    if (quantity === 0) return 'Out of Stock';
    if (quantity <= criticalLevel) return 'Low Stock';
    return 'In Stock';
  };

  const filteredInventory = inventory.filter(item =>
    item.bloodType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRefresh = () => {
    setIsLoading(true);
    // In a real app, you would refetch the inventory data
    setTimeout(() => setIsLoading(false), 1000);
  };

  if (isLoading) {
    return <LinearProgress />;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Blood Inventory</Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            sx={{ mr: 1 }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
          >
            Add Blood Unit
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search by blood type..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {filteredInventory.slice(0, 4).map((item) => (
          <Grid item xs={12} sm={6} md={3} key={item.bloodType}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                borderLeft: `4px solid ${
                  getStatusColor(item.quantity, item.criticalLevel) === 'error'
                    ? '#f44336'
                    : getStatusColor(item.quantity, item.criticalLevel) === 'warning'
                    ? '#ff9800'
                    : '#4caf50'
                }`,
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="h6" component="div">
                    {item.bloodType}
                  </Typography>
                  <Typography
                    variant="body2"
                    color={getStatusColor(item.quantity, item.criticalLevel)}
                  >
                    {getStatusText(item.quantity, item.criticalLevel)}
                  </Typography>
                </Box>
                <Typography variant="h4" component="div" sx={{ mb: 1 }}>
                  {item.quantity} <small style={{ fontSize: '1rem' }}>units</small>
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ width: '100%', mr: 1 }}>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min((item.quantity / 50) * 100, 100)}
                      color={getStatusColor(item.quantity, item.criticalLevel)}
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {Math.round((item.quantity / 50) * 100)}%
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                  Updated: {item.lastUpdated}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        <TableContainer sx={{ maxHeight: 440 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Blood Type</TableCell>
                <TableCell align="right">Quantity (units)</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Last Updated</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredInventory.map((item) => (
                <TableRow hover key={item.bloodType}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <HospitalIcon
                        sx={{
                          color:
                            getStatusColor(item.quantity, item.criticalLevel) ===
                            'error'
                              ? '#f44336'
                              : getStatusColor(item.quantity, item.criticalLevel) ===
                                'warning'
                              ? '#ff9800'
                              : '#4caf50',
                          mr: 1,
                        }}
                      />
                      {item.bloodType}
                    </Box>
                  </TableCell>
                  <TableCell align="right">{item.quantity}</TableCell>
                  <TableCell>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        bgcolor:
                          getStatusColor(item.quantity, item.criticalLevel) ===
                          'error'
                            ? 'rgba(244, 67, 54, 0.1)'
                            : getStatusColor(item.quantity, item.criticalLevel) ===
                              'warning'
                            ? 'rgba(255, 152, 0, 0.1)'
                            : 'rgba(76, 175, 80, 0.1)',
                        color:
                          getStatusColor(item.quantity, item.criticalLevel) ===
                          'error'
                            ? '#d32f2f'
                            : getStatusColor(item.quantity, item.criticalLevel) ===
                              'warning'
                            ? '#ed6c02'
                            : '#2e7d32',
                      }}
                    >
                      {getStatusText(item.quantity, item.criticalLevel)}
                    </Box>
                  </TableCell>
                  <TableCell>{item.location}</TableCell>
                  <TableCell>{item.lastUpdated}</TableCell>
                  <TableCell align="center">
                    <Tooltip title="Edit">
                      <IconButton size="small" sx={{ mr: 1 }}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" color="error">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default Inventory;
