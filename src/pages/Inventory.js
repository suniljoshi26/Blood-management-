import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { inventoryStorage, auditLogsStorage } from '../utils/storage';
import {
  Box,
  Typography,
  Paper,
  Grid,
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
  Checkbox,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  Alert,
  TablePagination,
  TableSortLabel,
  Tabs,
  Tab,
  Chip,
  CircularProgress
} from '@mui/material';
import {
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  LocalHospital as HospitalIcon,
  Assessment as AnalyticsIcon,
  QrCode as QrCodeIcon,
  History as HistoryIcon,
} from '@mui/icons-material';
import BulkOperations from '../components/BulkOperations';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import BarcodeManager from '../components/BarcodeManager';
import AuditLog2 from '../components/AuditLog2';

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const Inventory = () => {
  const [inventory, setInventory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [selected, setSelected] = useState([]);
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('bloodType');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [formData, setFormData] = useState({
    bloodType: '',
    quantity: '',
    status: 'in_stock',
    location: 'Main Blood Bank',
    criticalLevel: 10
  });

  useEffect(() => {
    if (currentItem) {
      setFormData({
        bloodType: currentItem.bloodType || '',
        quantity: currentItem.quantity || '',
        status: currentItem.status || 'in_stock',
        location: currentItem.location || 'Main Blood Bank',
        criticalLevel: currentItem.criticalLevel || 10
      });
    }
  }, [currentItem]);

  const loadInventory = () => {
    try {
      const items = inventoryStorage.getAll();
      setInventory(items);
      setError(null);
    } catch (error) {
      console.error('Error loading inventory:', error);
      setError('Failed to load inventory');
      showSnackbar('Error loading inventory', 'error');
    } finally {
      setIsLoading(false);
    }
  };
  console.log(error)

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

  const fetchInventory = useCallback(async () => {
    try {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check if we already have data in localStorage
      const savedInventory = localStorage.getItem('bloodBankInventory');
      if (savedInventory) {
        setInventory(JSON.parse(savedInventory));
        setIsLoading(false);
        return;
      }
      
      // Only generate mock data if no data exists in localStorage
      const mockInventory = bloodTypes.map(type => ({
        id: `BT-${type}-${Math.floor(1000 + Math.random() * 9000)}`,
        bloodType: type,
        quantity: Math.floor(Math.random() * 50) + 10,
        criticalLevel: 10,
        location: 'Main Blood Bank',
        status: ['in_stock', 'low_stock', 'out_of_stock'][Math.floor(Math.random() * 3)],
        lastUpdated: new Date().toISOString()
      }));
      
      setInventory(mockInventory);
      localStorage.setItem('bloodBankInventory', JSON.stringify(mockInventory));
    } catch (error) {
      console.error('Error fetching inventory:', error);
      showSnackbar('Error loading inventory', 'error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const getStatusColor = (quantity, criticalLevel) => {
    if (quantity === 0) return 'error';
    if (quantity <= criticalLevel) return 'warning';
    return 'success';
  };

  const getStatusText = (status) => {
    const statusMap = {
      'in_stock': 'In Stock',
      'low_stock': 'Low Stock',
      'out_of_stock': 'Out of Stock'
    };
    return statusMap[status] || status;
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setCurrentItem(null);
    setFormData({
      bloodType: '',
      quantity: '',
      status: 'in_stock',
      location: 'Main Blood Bank',
      criticalLevel: 10
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault(); // Prevent default form submission
    
    if (!formData.bloodType || !formData.quantity) {
      showSnackbar('Please fill in all required fields', 'error');
      return;
    }

    try {
      setIsLoading(true);
      
      if (currentItem) {
        // Update existing item
        const updatedItem = inventoryStorage.update(currentItem.id, {
          bloodType: formData.bloodType,
          quantity: Number(formData.quantity),
          status: formData.status,
          location: formData.location,
          criticalLevel: Number(formData.criticalLevel)
        });
        
        if (updatedItem) {
          auditLogsStorage.logAction('UPDATE_INVENTORY', 
            `Updated ${formData.bloodType} (${updatedItem.id})`);
          showSnackbar('Blood unit updated successfully', 'success');
        }
      } else {
        // Add new item
        const newItem = inventoryStorage.add({
          bloodType: formData.bloodType,
          quantity: Number(formData.quantity),
          status: formData.status,
          location: formData.location,
          criticalLevel: Number(formData.criticalLevel)
        });
        
        auditLogsStorage.logAction('ADD_INVENTORY', 
          `Added ${newItem.bloodType} (${newItem.id})`);
        showSnackbar('Blood unit added successfully', 'success');
      }
      
      // Reload inventory to reflect changes
      loadInventory();
      handleDialogClose();
    } catch (error) {
      console.error('Error saving blood unit:', error);
      showSnackbar('Failed to save blood unit', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    setIsLoading(true);
    loadInventory();
  };

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelected = inventory.map((n) => n.id);
      setSelected(newSelected);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event, id) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1),
      );
    }

    setSelected(newSelected);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleBulkAction = async (action, data) => {
    try {
      setIsLoading(true);
      
      switch (action) {
        case 'delete':
          data.items.forEach(id => inventoryStorage.delete(id));
          auditLogsStorage.logAction('BULK_DELETE_INVENTORY', 
            `Deleted ${data.items.length} items`);
          showSnackbar(`${data.items.length} items deleted successfully`);
          break;
          
        case 'updateStatus':
          data.items.forEach(id => {
            inventoryStorage.update(id, { status: data.status });
          });
          auditLogsStorage.logAction('BULK_UPDATE_INVENTORY', 
            `Updated status for ${data.items.length} items to ${data.status}`);
          showSnackbar(`Status updated for ${data.items.length} items`);
          break;
          
        default:
          break;
      }
      
      // Reload inventory to reflect changes
      loadInventory();
      setSelected([]);
    } catch (error) {
      console.error('Error performing bulk action:', error);
      showSnackbar('Failed to perform bulk action', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredInventory = inventory.filter(item =>
    item.bloodType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedInventory = useMemo(() => {
    return [...filteredInventory].sort((a, b) => {
      if (orderBy === 'bloodType') {
        return order === 'asc' 
          ? a.bloodType.localeCompare(b.bloodType)
          : b.bloodType.localeCompare(a.bloodType);
      } else if (orderBy === 'quantity') {
        return order === 'asc' 
          ? a.quantity - b.quantity
          : b.quantity - a.quantity;
      } else if (orderBy === 'lastUpdated') {
        return order === 'asc'
          ? new Date(a.lastUpdated) - new Date(b.lastUpdated)
          : new Date(b.lastUpdated) - new Date(a.lastUpdated);
      }
      return 0;
    });
  }, [filteredInventory, order, orderBy]);

  const paginatedInventory = useMemo(() => {
    return sortedInventory.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage
    );
  }, [sortedInventory, page, rowsPerPage]);

  const isSelected = (id) => selected.indexOf(id) !== -1;

  if (isLoading) {
    return <LinearProgress />;
  }

  const TabPanel = (props) => {
    const { children, value, index, ...other } = props;
    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`inventory-tabpanel-${index}`}
        aria-labelledby={`inventory-tab-${index}`}
        {...other}
      >
        {value === index && (
          <Box sx={{ p: 3 }}>
            {children}
          </Box>
        )}
      </div>
    );
  };

  const a11yProps = (index) => ({
    id: `inventory-tab-${index}`,
    'aria-controls': `inventory-tabpanel-${index}`,
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Blood Bank Management</Typography>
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
            onClick={() => {
              setCurrentItem(null);
              setFormData({
                bloodType: '',
                quantity: '',
                status: 'in_stock',
                location: 'Main Blood Bank',
                criticalLevel: 10
              });
              setDialogOpen(true);
            }}
          >
            Add Blood Unit
          </Button>
        </Box>
      </Box>

      <Box sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={activeTab} 
            onChange={(e, newValue) => setActiveTab(newValue)}
            aria-label="inventory tabs"
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label="Inventory" icon={<HospitalIcon />} {...a11yProps(0)} />
            <Tab label="Analytics" icon={<AnalyticsIcon />} {...a11yProps(1)} />
            <Tab label="Barcodes" icon={<QrCodeIcon />} {...a11yProps(2)} />
            <Tab label="Audit Log" icon={<HistoryIcon />} {...a11yProps(3)} />
          </Tabs>
        </Box>

        {/* Inventory Tab */}
        <TabPanel value={activeTab} index={0}>
          <Box sx={{ mb: 3 }}>
            <Paper sx={{ p: 2, mb: 2 }}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Search inventory..."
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

            {selected.length > 0 && (
              <BulkOperations 
                selectedItems={selected}
                onBulkAction={handleBulkAction}
              />
            )}

            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
              <TableContainer>
                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell padding="checkbox">
                        <Checkbox
                          color="primary"
                          indeterminate={selected.length > 0 && selected.length < inventory.length}
                          checked={inventory.length > 0 && selected.length === inventory.length}
                          onChange={handleSelectAllClick}
                        />
                      </TableCell>
                      <TableCell>
                        <TableSortLabel
                          active={orderBy === 'bloodType'}
                          direction={orderBy === 'bloodType' ? order : 'asc'}
                          onClick={() => handleRequestSort('bloodType')}
                        >
                          Blood Type
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={orderBy === 'quantity'}
                          direction={orderBy === 'quantity' ? order : 'asc'}
                          onClick={() => handleRequestSort('quantity')}
                        >
                          Quantity (units)
                        </TableSortLabel>
                      </TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell>
                        <TableSortLabel
                          active={orderBy === 'lastUpdated'}
                          direction={orderBy === 'lastUpdated' ? order : 'desc'}
                          onClick={() => handleRequestSort('lastUpdated')}
                        >
                          Last Updated
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedInventory.map((item) => {
                      const isItemSelected = isSelected(item.id);
                      return (
                        <TableRow 
                          hover 
                          key={item.id}
                          selected={isItemSelected}
                          onClick={(event) => handleClick(event, item.id)}
                        >
                          <TableCell padding="checkbox">
                            <Checkbox
                              color="primary"
                              checked={isItemSelected}
                              onClick={(event) => handleClick(event, item.id)}
                            />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Box sx={{ 
                                width: 16, 
                                height: 16, 
                                bgcolor: getStatusColor(item.quantity, item.criticalLevel) === 'error' ? '#f44336' : 
                                         getStatusColor(item.quantity, item.criticalLevel) === 'warning' ? '#ff9800' : '#4caf50',
                                borderRadius: '50%',
                                mr: 1
                              }} />
                              {item.bloodType}
                            </Box>
                          </TableCell>
                          <TableCell align="right">{item.quantity}</TableCell>
                          <TableCell>
                            <Chip 
                              label={getStatusText(item.status)}
                              size="small"
                              color={item.status === 'in_stock' ? 'success' : item.status === 'low_stock' ? 'warning' : 'error'}
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>{item.location}</TableCell>
                          <TableCell>
                            {new Date(item.lastUpdated).toLocaleDateString()}
                            <Typography variant="caption" display="block">
                              {new Date(item.lastUpdated).toLocaleTimeString()}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <Tooltip title="Edit">
                              <IconButton 
                                size="small" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCurrentItem(item);
                                  setDialogOpen(true);
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton 
                                size="small" 
                                color="error"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (window.confirm(`Delete ${item.bloodType}?`)) {
                                    handleBulkAction('delete', { items: [item.id] });
                                  }
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={filteredInventory.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            </Paper>
          </Box>
        </TabPanel>

        {/* Analytics Tab */}
        <TabPanel value={activeTab} index={1}>
          <AnalyticsDashboard inventory={inventory} />
        </TabPanel>

        {/* Barcodes Tab */}
        <TabPanel value={activeTab} index={2}>
          <BarcodeManager inventory={inventory} />
        </TabPanel>

        {/* Audit Log Tab */}
        <TabPanel value={activeTab} index={3}>
          <AuditLog2 />
        </TabPanel>
      </Box>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleDialogClose} maxWidth="sm" fullWidth>
        <form onSubmit={handleSave}>
          <DialogTitle>{currentItem ? 'Edit Blood Unit' : 'Add New Blood Unit'}</DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControl fullWidth margin="normal" required>
                    <InputLabel>Blood Type</InputLabel>
                    <Select
                      name="bloodType"
                      value={formData.bloodType}
                      label="Blood Type"
                      onChange={handleInputChange}
                      required
                    >
                      {bloodTypes.map(type => (
                        <MenuItem key={type} value={type}>{type}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="quantity"
                    margin="normal"
                    label="Quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    required
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Status</InputLabel>
                    <Select
                      name="status"
                      value={formData.status}
                      label="Status"
                      onChange={handleInputChange}
                    >
                      <MenuItem value="in_stock">In Stock</MenuItem>
                      <MenuItem value="low_stock">Low Stock</MenuItem>
                      <MenuItem value="out_of_stock">Out of Stock</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="location"
                    margin="normal"
                    label="Location"
                    value={formData.location}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="criticalLevel"
                    margin="normal"
                    label="Critical Level"
                    type="number"
                    value={formData.criticalLevel}
                    onChange={handleInputChange}
                    required
                    inputProps={{ min: 1 }}
                  />
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button 
              onClick={handleDialogClose}
              color="inherit"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              variant="contained" 
              color="primary"
              disabled={isLoading}
              startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : null}
            >
              {currentItem ? 'Update' : 'Add'} Blood Unit
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar 
        open={snackbar.open} 
        autoHideDuration={6000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Inventory;