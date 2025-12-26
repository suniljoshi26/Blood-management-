import React, { useState, useEffect, useCallback } from 'react';
import { STORAGE_KEYS } from '../utils/storage';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Tooltip,
  Chip,
  TextField,
  InputAdornment,
  Button,
  CircularProgress,
  Alert,
  Snackbar
} from '@mui/material';
import { 
  Edit as EditIcon, 
  Delete as DeleteIcon, 
  Search as SearchIcon,
  Add as AddIcon,
  Person as PersonIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { donorsStorage, auditLogsStorage } from '../utils/storage';

const Donors = () => {
  const [donors, setDonors] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const showSnackbar = useCallback((message, severity = 'success') => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  }, []);

  const loadDonors = useCallback(() => {
    try {
      setLoading(true);
      const allDonors = donorsStorage.getAll();
      console.log('Loaded donors:', allDonors);
      setDonors(allDonors || []);
      setError(null);
    } catch (error) {
      console.error('Error loading donors:', error);
      setError('Failed to load donors');
      showSnackbar('Failed to load donors', 'error');
    } finally {
      setLoading(false);
    }
  }, [showSnackbar]);

  useEffect(() => {
    loadDonors();
    
    // Listen for storage events to update the UI when data changes in other tabs
    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEYS.DONORS) {
        loadDonors();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [loadDonors]);

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const handleDeleteDonor = (id) => {
    if (window.confirm('Are you sure you want to delete this donor?')) {
      try {
        donorsStorage.delete(id);
        auditLogsStorage.logAction('DELETE_DONOR', `Deleted donor with ID: ${id}`);
        showSnackbar('Donor deleted successfully');
        loadDonors();
      } catch (error) {
        console.error('Error deleting donor:', error);
        showSnackbar('Failed to delete donor', 'error');
      }
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    loadDonors();
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const filteredDonors = donors.filter(donor =>
    donor.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donor.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donor.bloodType?.toLowerCase().includes(searchTerm.toUpperCase())
  );

  const paginatedDonors = filteredDonors.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const emptyRows = Math.max(0, (1 + page) * rowsPerPage - filteredDonors.length);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center">
          <Typography variant="h4" sx={{ mr: 2 }}>Blood Donors</Typography>
          <Tooltip title="Refresh donors">
            <IconButton onClick={handleRefresh} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          component={Link}
          to="/add-donor"
        >
          Add Donor
        </Button>
      </Box>
      
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Paper sx={{ mb: 3, p: 2 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search donors..."
          value={searchTerm}
          onChange={(e) => {
            setPage(0);
            setSearchTerm(e.target.value);
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Blood Type</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell>Last Donation</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedDonors.length > 0 ? (
              paginatedDonors.map((donor) => (
                <TableRow key={donor.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <PersonIcon sx={{ mr: 1, color: 'action.active' }} />
                      {donor.name}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={donor.bloodType}
                      color="error"
                      variant="outlined"
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <div>{donor.email}</div>
                    <div>{donor.phone}</div>
                  </TableCell>
                  <TableCell>{donor.lastDonationDate || 'N/A'}</TableCell>
                  <TableCell>
                    <Chip
                      label={donor.isAvailable ? 'Available' : 'Not Available'}
                      color={donor.isAvailable ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box>
                      <IconButton
                        color="primary"
                        component={Link}
                        to={`/edit-donor/${donor.id}`}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleDeleteDonor(donor.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <Typography variant="body1" color="textSecondary">
                    {searchTerm ? 'No matching donors found' : 'No donors available'}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
            {emptyRows > 0 && (
              <TableRow style={{ height: 53 * emptyRows }}>
                <TableCell colSpan={6} />
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredDonors.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </Box>
  );
};

export default Donors;
