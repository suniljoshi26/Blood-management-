import React, { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, Button, Card, CardContent, CardHeader, Divider, Chip } from '@mui/material';
import {
  People as PeopleIcon,
  LocalHospital as HospitalIcon,
  Bloodtype as BloodtypeIcon,
  Warning as WarningIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  ShowChart as ShowChartIcon,
  Timeline as TimelineIcon,
  DonutLarge as DonutLargeIcon
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Mock data - in a real app, this would come from an API
  const fetchDashboardData = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const mockData = {
        totalDonors: 1254,
        bloodUnits: 156,
        pendingRequests: 12,
        hospitalsServed: 24,
        recentDonations: [
          { id: 1, donor: 'John Doe', bloodType: 'A+', date: '2023-06-15', units: 1 },
          { id: 2, donor: 'Jane Smith', bloodType: 'B-', date: '2023-06-14', units: 1 },
          { id: 3, donor: 'Robert Johnson', bloodType: 'O+', date: '2023-06-13', units: 1 },
        ],
        inventory: [
          { name: 'A+', value: 25 },
          { name: 'A-', value: 15 },
          { name: 'B+', value: 30 },
          { name: 'B-', value: 10 },
          { name: 'AB+', value: 20 },
          { name: 'AB-', value: 5 },
          { name: 'O+', value: 40 },
          { name: 'O-', value: 15 },
        ],
        monthlyDonations: [
          { name: 'Jan', donations: 45 },
          { name: 'Feb', donations: 52 },
          { name: 'Mar', donations: 48 },
          { name: 'Apr', donations: 61 },
          { name: 'May', donations: 55 },
          { name: 'Jun', donations: 68 },
        ]
      };
      
      setStats({
        ...mockData,
        stats: [
          { 
            title: 'Total Donors', 
            value: mockData.totalDonors.toLocaleString(), 
            icon: <PeopleIcon fontSize="large" />,
            color: '#1976d2'
          },
          { 
            title: 'Blood Units Available', 
            value: mockData.bloodUnits.toLocaleString(), 
            icon: <BloodtypeIcon fontSize="large" />,
            color: '#d32f2f'
          },
          { 
            title: 'Pending Requests', 
            value: mockData.pendingRequests.toString(), 
            icon: <WarningIcon fontSize="large" />,
            color: '#ed6c02'
          },
          { 
            title: 'Hospitals Served', 
            value: mockData.hospitalsServed.toString(), 
            icon: <HospitalIcon fontSize="large" />,
            color: '#2e7d32'
          },
        ]
      });
      setLoading(false);
    }, 800);
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7300'];

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <Typography>Loading dashboard data...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Dashboard</Typography>
        <Button 
          variant="outlined" 
          startIcon={<RefreshIcon />}
          onClick={fetchDashboardData}
        >
          Refresh
        </Button>
      </Box>
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card 
              sx={{ 
                height: '100%',
                transition: 'transform 0.3s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: 3,
                },
              }}
            >
              <CardContent sx={{ textAlign: 'center' }}>
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    backgroundColor: stat.color + '20',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2,
                    color: stat.color,
                  }}
                >
                  {stat.icon}
                </Box>
                <Typography variant="h4" component="div" gutterBottom color="primary">
                  {stat.value}
                </Typography>
                <Typography variant="subtitle1" color="textSecondary">
                  {stat.title}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardHeader 
              title="Monthly Donations" 
              avatar={<ShowChartIcon color="primary" />}
              action={
                <Button size="small" color="primary">
                  View All
                </Button>
              }
            />
            <Divider />
            <CardContent sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthlyDonations}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="donations" fill="#8884d8" name="Donations" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardHeader 
              title="Blood Type Distribution" 
              avatar={<DonutLargeIcon color="primary" />}
            />
            <Divider />
            <CardContent sx={{ height: 300, display: 'flex', flexDirection: 'column' }}>
              <Box flexGrow={1}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.inventory}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {stats.inventory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} units`, 'Quantity']} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12}>
          <Card>
            <CardHeader 
              title="Recent Donations" 
              avatar={<TimelineIcon color="primary" />}
              action={
                <Button 
                  variant="contained" 
                  color="primary" 
                  size="small" 
                  startIcon={<AddIcon />}
                >
                  Add Donation
                </Button>
              }
            />
            <Divider />
            <CardContent>
              {stats.recentDonations.length > 0 ? (
                <Box>
                  {stats.recentDonations.map((donation) => (
                    <Box key={donation.id} py={2} borderBottom="1px solid #eee">
                      <Grid container alignItems="center">
                        <Grid item xs={4}>
                          <Typography variant="subtitle1">{donation.donor}</Typography>
                        </Grid>
                        <Grid item xs={2}>
                          <Chip 
                            label={donation.bloodType} 
                            size="small" 
                            color="primary" 
                            variant="outlined"
                          />
                        </Grid>
                        <Grid item xs={3}>
                          <Typography variant="body2" color="textSecondary">
                            {new Date(donation.date).toLocaleDateString()}
                          </Typography>
                        </Grid>
                        <Grid item xs={3} textAlign="right">
                          <Typography variant="subtitle2">
                            {donation.units} unit{donation.units > 1 ? 's' : ''}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography color="textSecondary" align="center" py={3}>
                  No recent donations found
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      </Box>
  );
};

export default Dashboard;
