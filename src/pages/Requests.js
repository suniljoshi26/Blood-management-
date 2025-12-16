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
  Button,
  Chip,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  CircularProgress,
  Grid,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Bloodtype as BloodtypeIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocalHospital as HospitalIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const requestStatus = {
  PENDING: { label: 'Pending', color: 'warning' },
  APPROVED: { label: 'Approved', color: 'success' },
  REJECTED: { label: 'Rejected', color: 'error' },
  COMPLETED: { label: 'Completed', color: 'info' },
};

const Requests = () => {
  const [requests, setRequests] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [formData, setFormData] = useState({
    patientName: '',
    bloodType: '',
    units: 1,
    hospital: '',
    doctorName: '',
    urgency: 'normal',
    status: 'PENDING',
    notes: '',
  });

  // Mock data - replace with API call in a real application
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock data
        const mockRequests = Array.from({ length: 15 }, (_, i) => ({
          id: `REQ-${1000 + i}`,
          patientName: `Patient ${i + 1}`,
          bloodType: bloodTypes[Math.floor(Math.random() * bloodTypes.length)],
          units: Math.floor(Math.random() * 4) + 1,
          hospital: `Hospital ${String.fromCharCode(65 + (i % 5))}`,
          doctorName: `Dr. ${['Smith', 'Johnson', 'Williams', 'Brown', 'Jones'][i % 5]}`,
          urgency: ['low', 'normal', 'high', 'critical'][Math.floor(Math.random() * 4)],
          status: Object.keys(requestStatus)[Math.floor(Math.random() * 4)],
          requestDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
          requiredDate: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
          notes: i % 3 === 0 ? 'Emergency case' : 'Routine surgery',
        }));
        
        setRequests(mockRequests);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching requests:', error);
        setIsLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setPage(0);
  };

  const handleOpenDialog = (request = null) => {
    if (request) {
      setSelectedRequest(request);
      setFormData({
        patientName: request.patientName,
        bloodType: request.bloodType,
        units: request.units,
        hospital: request.hospital,
        doctorName: request.doctorName,
        urgency: request.urgency,
        status: request.status,
        notes: request.notes,
      });
    } else {
      setSelectedRequest(null);
      setFormData({
        patientName: '',
        bloodType: '',
        units: 1,
        hospital: '',
        doctorName: '',
        urgency: 'normal',
        status: 'PENDING',
        notes: '',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // In a real app, you would send this data to your backend
    console.log('Form submitted:', formData);
    
    // Simulate API call
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (selectedRequest) {
      // Update existing request
      setRequests(prev => prev.map(req => 
        req.id === selectedRequest.id ? { ...req, ...formData } : req
      ));
    } else {
      // Add new request
      const newRequest = {
        id: `REQ-${1000 + requests.length}`,
        ...formData,
        requestDate: new Date().toISOString(),
      };
      setRequests(prev => [newRequest, ...prev]);
    }
    
    setOpenDialog(false);
    setIsLoading(false);
  };

  const handleStatusChange = async (id, newStatus) => {
    // In a real app, you would update the status via API
    setRequests(prev =>
      prev.map(req =>
        req.id === id ? { ...req, status: newStatus } : req
      )
    );
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this request?')) {
      // In a real app, you would delete via API
      setRequests(prev => prev.filter(req => req.id !== id));
    }
  };

  const filteredRequests = requests.filter(request =>
    request.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.hospital.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.bloodType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'low': return 'info';
      case 'normal': return 'primary';
      case 'high': return 'warning';
      case 'critical': return 'error';
      default: return 'default';
    }
  };

  if (isLoading && requests.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Blood Requests</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          New Request
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search requests..."
          value={searchTerm}
          onChange={handleSearch}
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
              <TableCell>Request ID</TableCell>
              <TableCell>Patient</TableCell>
              <TableCell>Blood Type</TableCell>
              <TableCell align="center">Units</TableCell>
              <TableCell>Hospital</TableCell>
              <TableCell>Urgency</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Requested On</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRequests
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((request) => (
                <TableRow key={request.id} hover>
                  <TableCell>{request.id}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <PersonIcon sx={{ mr: 1, color: 'action.active' }} />
                      {request.patientName}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      icon={<BloodtypeIcon />}
                      label={request.bloodType}
                      variant="outlined"
                      color="error"
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">{request.units}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <HospitalIcon sx={{ mr: 1, color: 'action.active' }} />
                      {request.hospital}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={request.urgency.charAt(0).toUpperCase() + request.urgency.slice(1)}
                      color={getUrgencyColor(request.urgency)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={requestStatus[request.status].label}
                      color={requestStatus[request.status].color}
                      variant="outlined"
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {format(new Date(request.requestDate), 'MMM dd, yyyy')}
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Edit">
                      <IconButton
                        size="small"
                        onClick={() => handleOpenDialog(request)}
                        color="primary"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(request.id)}
                        color="error"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            {filteredRequests.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <BloodtypeIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                    <Typography color="text.secondary">
                      No blood requests found
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={<AddIcon />}
                      onClick={() => handleOpenDialog()}
                      sx={{ mt: 2 }}
                    >
                      Create New Request
                    </Button>
                  </Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredRequests.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      {/* Request Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {selectedRequest ? 'Edit Blood Request' : 'New Blood Request'}
          </DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Patient Name"
                  name="patientName"
                  value={formData.patientName}
                  onChange={handleFormChange}
                  required
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth margin="normal" required>
                  <InputLabel>Blood Type</InputLabel>
                  <Select
                    name="bloodType"
                    value={formData.bloodType}
                    onChange={handleFormChange}
                    label="Blood Type"
                  >
                    {bloodTypes.map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Units Required"
                  name="units"
                  type="number"
                  value={formData.units}
                  onChange={handleFormChange}
                  required
                  margin="normal"
                  inputProps={{ min: 1, max: 10 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth margin="normal" required>
                  <InputLabel>Urgency</InputLabel>
                  <Select
                    name="urgency"
                    value={formData.urgency}
                    onChange={handleFormChange}
                    label="Urgency"
                  >
                    <MenuItem value="low">Low</MenuItem>
                    <MenuItem value="normal">Normal</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                    <MenuItem value="critical">Critical</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Hospital/Clinic"
                  name="hospital"
                  value={formData.hospital}
                  onChange={handleFormChange}
                  required
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Doctor's Name"
                  name="doctorName"
                  value={formData.doctorName}
                  onChange={handleFormChange}
                  margin="normal"
                />
              </Grid>
              {selectedRequest && (
                <Grid item xs={12}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Status</InputLabel>
                    <Select
                      name="status"
                      value={formData.status}
                      onChange={handleFormChange}
                      label="Status"
                    >
                      {Object.entries(requestStatus).map(([key, value]) => (
                        <MenuItem key={key} value={key}>
                          {value.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              )}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleFormChange}
                  multiline
                  rows={3}
                  margin="normal"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained" color="primary">
              {selectedRequest ? 'Update' : 'Create'} Request
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Requests;
