import React, { useState } from 'react';
import { styled, useTheme } from '@mui/material/styles';
import {
  Box,
  Drawer,
  CssBaseline,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  AppBar
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  LocalHospital as BloodBankIcon,
  PersonAdd as PersonAddIcon,
  People as PeopleIcon,
  Bloodtype as BloodtypeIcon,
  Assessment as AnalyticsIcon,
  QrCode as BarcodeIcon,
  History as HistoryIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const drawerWidth = 240;

const Main = styled('main', { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    flexGrow: 1,
    padding: theme.spacing(3),
    transition: theme.transitions.create('margin', {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    marginLeft: `-${drawerWidth}px`,
    ...(open && {
      transition: theme.transitions.create('margin', {
        easing: theme.transitions.easing.easeOut,
        duration: theme.transitions.duration.enteringScreen,
      }),
      marginLeft: 0,
    }),
  }),
);

const AppBarStyled = styled(AppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
  transition: theme.transitions.create(['margin', 'width'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    width: `calc(100% - ${drawerWidth}px)`,
    marginLeft: `${drawerWidth}px`,
    transition: theme.transitions.create(['margin', 'width'], {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
  justifyContent: 'flex-end',
}));

const menuItems = [
  // Main Navigation
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  { 
    text: 'Blood Bank', 
    icon: <BloodBankIcon />, 
    path: '/inventory',
    children: [
      { text: 'Inventory', icon: <BloodtypeIcon />, path: '/inventory' },
      { text: 'Add Donor', icon: <PersonAddIcon />, path: '/add-donor' },
      { text: 'Donors', icon: <PeopleIcon />, path: '/donors' },
      { text: 'Blood Requests', icon: <BloodtypeIcon />, path: '/requests' },
    ]
  },
  // Reports
  { text: 'Analytics', icon: <AnalyticsIcon />, path: '/analytics' },
  // System
  { text: 'Barcodes', icon: <BarcodeIcon />, path: '/barcodes' },
  { text: 'Audit Log', icon: <HistoryIcon />, path: '/audit-log' },
];

const Layout = ({ children }) => {
  const theme = useTheme();
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const handleDrawerOpen = () => {
    setOpen(true);
  };

  const handleDrawerClose = () => {
    setOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBarStyled position="fixed" open={open}>
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            onClick={handleDrawerOpen}
            edge="start"
            sx={{ mr: 2, ...(open && { display: 'none' }) }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div">
            Blood Bank Management System
          </Typography>
        </Toolbar>
      </AppBarStyled>
      <Drawer
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            backgroundColor: '#f5f9ff',
            borderRight: '1px solid #e0e0e0',
          },
        }}
        variant="persistent"
        anchor="left"
        open={open}
      >
        <DrawerHeader>
          <IconButton onClick={handleDrawerClose}>
            {theme.direction === 'ltr' ? <ChevronLeftIcon /> : <ChevronRightIcon />}
          </IconButton>
        </DrawerHeader>
        <Divider />
        <List>
          {menuItems.map((item, index) => (
            <React.Fragment key={item.text}>
              {index === 2 && <Divider sx={{ my: 1 }} />} {/* Add divider before Reports */}
              {index === 4 && <Divider sx={{ my: 1 }} />} {/* Add divider before System */}
              
              <ListItem disablePadding>
                <ListItemButton
                  selected={isActive(item.path)}
                  onClick={() => navigate(item.path)}
                  sx={{
                    '&.Mui-selected': {
                      backgroundColor: '#e3f2fd',
                      '&:hover': {
                        backgroundColor: '#bbdefb',
                      },
                    },
                    '&:hover': {
                      backgroundColor: '#e3f2fd',
                    },
                  }}
                >
                  <ListItemIcon sx={{ color: isActive(item.path) ? '#1976d2' : 'inherit' }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.text} 
                    primaryTypographyProps={{
                      fontWeight: isActive(item.path) ? '600' : '400',
                      color: isActive(item.path) ? '#1976d2' : 'rgba(0, 0, 0, 0.87)'
                    }}
                  />
                </ListItemButton>
              </ListItem>
              
              {/* Always show child items for Blood Bank */}
              {item.children && (item.text === 'Blood Bank' || isActive(item.path)) && (
                <List component="div" disablePadding>
                  {item.children.map((child) => (
                    <ListItemButton
                      key={child.text}
                      sx={{
                        pl: 4,
                        '&.Mui-selected': {
                          backgroundColor: '#e3f2fd',
                          '&:hover': {
                            backgroundColor: '#bbdefb',
                          },
                        },
                      }}
                      selected={isActive(child.path)}
                      onClick={() => navigate(child.path)}
                    >
                      <ListItemIcon sx={{ color: isActive(child.path) ? '#1976d2' : 'rgba(0, 0, 0, 0.6)' }}>
                        {child.icon}
                      </ListItemIcon>
                      <ListItemText 
                        primary={child.text} 
                        primaryTypographyProps={{
                          fontSize: '0.875rem',
                          color: isActive(child.path) ? '#1976d2' : 'rgba(0, 0, 0, 0.87)'
                        }}
                      />
                    </ListItemButton>
                  ))}
                </List>
              )}
            </React.Fragment>
          ))}
        </List>
      </Drawer>
      <Main open={open}>
        <DrawerHeader />
        {children}
      </Main>
    </Box>
  );
};

export default Layout;
