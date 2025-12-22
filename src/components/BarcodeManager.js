import { useState, useRef } from 'react';
import { 
  Box, 
  Button, 
  TextField, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions,
  Grid,
  Paper,
  Typography
} from '@mui/material';
import { Print, QrCode, Search } from '@mui/icons-material';
import Barcode from 'react-barcode';
import { QRCodeSVG } from 'qrcode.react';
import { useReactToPrint } from 'react-to-print';

const BarcodeManager = ({ inventory }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const printRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
  });

  const filteredItems = inventory.filter(item => 
    item.bloodType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box>
      <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
        <TextField
          size="small"
          placeholder="Search blood types..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <Search color="action" sx={{ mr: 1 }} />,
          }}
          sx={{ flexGrow: 1 }}
        />
        <Button 
          variant="contained" 
          startIcon={<Print />}
          onClick={handlePrint}
          disabled={!selectedItem}
        >
          Print
        </Button>
      </Box>

      <Grid container spacing={2}>
        {filteredItems.map(item => (
          <Grid item xs={12} sm={6} md={4} key={item.bloodType}>
            <Paper 
              sx={{ 
                p: 2, 
                cursor: 'pointer',
                border: selectedItem?.bloodType === item.bloodType ? '2px solid #1976d2' : '1px solid #e0e0e0',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
              onClick={() => setSelectedItem(item)}
            >
              <Typography variant="h6" gutterBottom>{item.bloodType}</Typography>
              <Box sx={{ mb: 2, textAlign: 'center' }}>
                <Barcode
                  value={item.bloodType}
                  format="CODE128"
                  width={2}
                  height={60}
                  fontSize={14}
                />
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <QRCodeSVG 
                  value={JSON.stringify({
                    bloodType: item.bloodType,
                    quantity: item.quantity,
                    lastUpdated: item.lastUpdated
                  })}
                  size={80}
                />
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  {item.quantity} units
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Hidden div for printing */}
      <div style={{ display: 'none' }}>
        <div ref={printRef}>
          {selectedItem && (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="h5" gutterBottom>
                Blood Type: {selectedItem.bloodType}
              </Typography>
              <Box sx={{ mb: 3 }}>
                <Barcode
                  value={selectedItem.bloodType}
                  format="CODE128"
                  width={2}
                  height={80}
                  fontSize={16}
                />
              </Box>
              <Box sx={{ mt: 3, mb: 3 }}>
                <QRCodeSVG 
                  value={JSON.stringify({
                    bloodType: selectedItem.bloodType,
                    quantity: selectedItem.quantity,
                    lastUpdated: selectedItem.lastUpdated
                  })}
                  size={120}
                />
              </Box>
              <Typography variant="body1">
                Quantity: {selectedItem.quantity} units
              </Typography>
              <Typography variant="body2" sx={{ mt: 2 }}>
                Scanned on: {new Date().toLocaleString()}
              </Typography>
            </Box>
          )}
        </div>
      </div>
    </Box>
  );
};

export default BarcodeManager;
