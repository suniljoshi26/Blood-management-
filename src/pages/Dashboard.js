import React from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import {
  People as PeopleIcon,
  LocalHospital as HospitalIcon,
  Bloodtype as BloodtypeIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';

const Dashboard = () => {
  // Mock data - in a real app, this would come from an API
  const stats = [
    { title: 'Total Donors', value: '1,254', icon: <PeopleIcon fontSize="large" /> },
    { title: 'Blood Units Available', value: '156', icon: <BloodtypeIcon fontSize="large" /> },
    { title: 'Pending Requests', value: '12', icon: <WarningIcon fontSize="large" /> },
    { title: 'Hospitals Served', value: '24', icon: <HospitalIcon fontSize="large" /> },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Paper
              elevation={2}
              sx={{
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                height: '100%',
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                },
              }}
            >
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  backgroundColor: 'primary.light',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 2,
                  color: 'white',
                }}
              >
                {stat.icon}
              </Box>
              <Typography variant="h5" component="div" gutterBottom>
                {stat.value}
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                {stat.title}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Donations
            </Typography>
            <Typography variant="body2" color="text.secondary">
              No recent donations. Check back later.
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Blood Inventory Status
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Inventory levels are good across all blood types.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
