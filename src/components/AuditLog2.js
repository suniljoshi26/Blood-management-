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
  TextField,
  InputAdornment,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Tooltip,
  CircularProgress,
  Button,
  Avatar
} from '@mui/material';
import { 
  Search as SearchIcon, 
  FilterList as FilterIcon, 
  Refresh as RefreshIcon 
} from '@mui/icons-material';
import React, { useState, useEffect } from 'react';
import { auditLogsStorage, STORAGE_KEYS } from '../utils/storage';

// Add some mock logs if storage is empty
const addMockLogs = () => {
  const logs = auditLogsStorage.getAll();
  if (logs.length === 0) {
    const mockLogs = [
      {
        action: 'UPDATE_INVENTORY',
        details: 'Updated blood type A+ quantity from 15 to 20',
        userId: 'admin',
        timestamp: new Date(Date.now() - 3600000).toISOString()
      },
      {
        action: 'ADD_INVENTORY',
        details: 'Added new blood type B- with quantity 10',
        userId: 'nurse',
        timestamp: new Date(Date.now() - 86400000).toISOString()
      },
      {
        action: 'DELETE_INVENTORY',
        details: 'Deleted expired blood type O+ (5 units)',
        userId: 'labtech',
        timestamp: new Date(Date.now() - 172800000).toISOString()
      },
    ];
    
    // Add mock logs to storage
    mockLogs.forEach(log => auditLogsStorage.add(log));
  }
};

const AuditLog2 = () => {
  const [logs, setLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Add mock logs if storage is empty
    addMockLogs();
    loadLogs();
    
    // Listen for storage events to sync data between tabs
    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEYS.AUDIT_LOGS) {
        loadLogs();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const loadLogs = () => {
    try {
      const allLogs = auditLogsStorage.getAll();
      setLogs(allLogs);
    } catch (error) {
      console.error('Error loading audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    loadLogs();
  };

  const addAuditLog = (logEntry) => {
    const newLog = {
      ...logEntry,
      id: Date.now(),
      timestamp: new Date().toISOString()
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const filteredLogs = logs.filter(log => {
    const searchLower = searchTerm.toLowerCase();
    return (
      (log.action?.toLowerCase().includes(searchLower) ||
       log.userId?.toLowerCase().includes(searchLower) ||
       log.details?.toLowerCase().includes(searchLower)) &&
      (filter === 'all' || log.action === filter)
    );
  });

  const getActionColor = (action) => {
    if (!action) return 'default';
    const actionType = action.split('_')[0].toUpperCase();
    switch(actionType) {
      case 'CREATE':
      case 'ADD':
        return 'success';
      case 'UPDATE':
      case 'EDIT':
        return 'info';
      case 'DELETE':
      case 'REMOVE':
        return 'error';
      default: 
        return 'default';
    }
  };
  
  const formatAction = (action) => {
    if (!action) return 'Unknown Action';
    return action.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  };

  if (loading) {
    return (
      <Box display="flex" flexDirection="column" alignItems="center" p={3}>
        <CircularProgress />
        <Typography variant="body2" color="textSecondary" style={{ marginTop: 8 }}>
          Loading audit logs...
        </Typography>
      </Box>
    );
  }

  if (logs.length === 0) {
    return (
      <Box p={3} textAlign="center">
        <Typography variant="subtitle1" color="textSecondary">
          No audit logs found
        </Typography>
        <Button 
          variant="outlined" 
          color="primary" 
          onClick={handleRefresh}
          startIcon={<RefreshIcon />}
          style={{ marginTop: 16 }}
        >
          Refresh
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Search logs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />,
          }}
          sx={{ flexGrow: 1, minWidth: 250 }}
        />
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip 
            label="All" 
            variant={filter === 'all' ? 'filled' : 'outlined'}
            onClick={() => setFilter('all')}
            color="primary"
          />
          <Chip 
            label="Create" 
            variant={filter === 'CREATE' ? 'filled' : 'outlined'}
            onClick={() => setFilter('CREATE')}
            color="success"
          />
          <Chip 
            label="Update" 
            variant={filter === 'UPDATE' ? 'filled' : 'outlined'}
            onClick={() => setFilter('UPDATE')}
            color="info"
          />
          <Chip 
            label="Delete" 
            variant={filter === 'DELETE' ? 'filled' : 'outlined'}
            onClick={() => setFilter('DELETE')}
            color="error"
          />
        </Box>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Action</TableCell>
              <TableCell>User</TableCell>
              <TableCell>Details</TableCell>
              <TableCell>Timestamp</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log) => (
                <TableRow key={log.id || log.timestamp} hover>
                  <TableCell>
                    <Chip 
                      label={formatAction(log.action)} 
                      size="small" 
                      color={getActionColor(log.action)}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar 
                        sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}
                      >
                        {log.userId ? log.userId.charAt(0).toUpperCase() : 'U'}
                      </Avatar>
                      <Typography variant="body2">
                        {log.userId || 'System'}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{log.details || 'No details available'}</TableCell>
                  <TableCell>
                    {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'N/A'}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                  <Typography color="textSecondary">
                    No audit logs found
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default AuditLog2;
