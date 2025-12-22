import React from 'react';
import { Box, Typography } from '@mui/material';
import AuditLog2 from '../components/AuditLog2';


const AuditLog = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Audit Log
      </Typography>
      <Box>
        <AuditLog2/>
        {/* Audit log content will go here */}
        {/* <Typography>Audit log content coming soon...</Typography> */}
      </Box>
    </Box>
  );
};

export default AuditLog;
