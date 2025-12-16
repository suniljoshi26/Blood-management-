import React, { useState, useEffect } from 'react';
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
} from '@mui/material';
import { 
  Edit as EditIcon, 
  Delete as DeleteIcon, 
  Search as SearchIcon,
  Add as AddIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Donors = () => {
  const [donors, setDonors] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data - replace with API call in a real application
  useEffect(() => {
    // In a real app, you would fetch this from your backend
    const fetchDonors = async () => {
      try {
        // Replace with actual API call
        // const response = await axios.get('http://localhost:5000/api/donors');
        // setDonors(response.data);
        
        // Mock data for now
        const mockDonors = [
          {
            _id: '1',
            name: 'John Doe',
            bloodType: 'A+',
            email: 'john@example.com',
            phone: '+1234567890',
            lastDonationDate: '2023-05-15',
            isAvailable: true,
          },
          // Add more mock data as needed
        ];
        setDonors(mockDonors);
      } catch (error) {
        console.error('Error fetching donors:', error);
      }
    };

    fetchDonors();
  }, []);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this donor?')) {
      try {
        // Replace with actual API call
        // await axios.delete(`http://localhost:5000/api/donors/${id}`);
        setDonors(donors.filter(donor => donor._id !== id));
      } catch (error) {
        console.error('Error deleting donor:', error);
      }
    }
  };

  const filteredDonors = donors.filter((donor) =>
    donor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donor.bloodType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donor.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const emptyRows =
    page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredDonors.length) : 0;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Donors</Typography>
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

      <Paper sx={{ mb: 3, p: 2 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search donors..."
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
            {filteredDonors
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((donor) => (
                <TableRow key={donor._id} hover>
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
                  <TableCell>
                    {donor.lastDonationDate || 'N/A'}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={donor.isAvailable ? 'Available' : 'Not Available'}
                      color={donor.isAvailable ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton
                        component={Link}
                        to={`/edit-donor/${donor._id}`}
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        onClick={() => handleDelete(donor._id)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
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
