import { useState } from 'react';
import { 
  Box, 
  Button, 
  Menu, 
  MenuItem, 
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import { Delete, Update, MoreVert } from '@mui/icons-material';

const BulkOperations = ({ selectedItems, onBulkAction }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionType, setActionType] = useState('');
  const [status, setStatus] = useState('');

  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleAction = (type) => {
    setActionType(type);
    if (type === 'delete') {
      setDialogOpen(true);
    } else {
      setDialogOpen(true);
    }
    handleMenuClose();
  };

  const handleConfirm = () => {
    onBulkAction(actionType, { 
      items: selectedItems, 
      status: actionType === 'updateStatus' ? status : null 
    });
    setDialogOpen(false);
  };

  return (
    <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between' }}>
      <Chip 
        label={`${selectedItems.length} selected`} 
        color="primary" 
        variant="outlined" 
      />
      
      <div>
        <Button
          variant="outlined"
          onClick={handleMenuOpen}
          endIcon={<MoreVert />}
          disabled={!selectedItems.length}
        >
          Actions
        </Button>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={() => handleAction('updateStatus')}>
            <Update sx={{ mr: 1 }} /> Update Status
          </MenuItem>
          <MenuItem onClick={() => handleAction('delete')}>
            <Delete color="error" sx={{ mr: 1 }} /> Delete
          </MenuItem>
        </Menu>
      </div>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>
          {actionType === 'delete' ? 'Confirm Deletion' : 'Update Status'}
        </DialogTitle>
        <DialogContent>
          {actionType === 'delete' ? (
            <p>Delete {selectedItems.length} selected items?</p>
          ) : (
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={status}
                label="Status"
                onChange={(e) => setStatus(e.target.value)}
              >
                <MenuItem value="in_stock">In Stock</MenuItem>
                <MenuItem value="low_stock">Low Stock</MenuItem>
                <MenuItem value="out_of_stock">Out of Stock</MenuItem>
              </Select>
            </FormControl>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleConfirm} 
            variant="contained" 
            color={actionType === 'delete' ? 'error' : 'primary'}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BulkOperations;
