import { useState } from 'react';
import {
    AppBar,
    Toolbar,
    Typography,
    Drawer,
    Box,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    IconButton,
    Divider,
    Chip,
    useMediaQuery,
    useTheme
} from '@mui/material';

import {
    Menu,
    Dashboard,
    People,
    AccountBalanceWallet,
    Calculate,
    Payments,
    Route as RouteIcon,
    History,
    Assessment,
    AdminPanelSettings,
    Logout
} from '@mui/icons-material';

import {
    Outlet,
    useNavigate,
    useLocation
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

const drawerWidth = 250;

const menuItems = [
    {
        label: 'Dashboard',
        path: '/dashboard',
        icon: Dashboard,
        roles: ['ADMIN', 'PRODUCCION', 'GESTOR']
    },
    {
        label: 'Clientes',
        path: '/clientes',
        icon: People,
        roles: ['ADMIN', 'PRODUCCION', 'GESTOR']
    },
    {
        label: 'Créditos',
        path: '/creditos',
        icon: AccountBalanceWallet,
        roles: ['ADMIN', 'PRODUCCION', 'GESTOR']
    },
    {
        label: 'Amortización',
        path: '/amortizacion',
        icon: Calculate,
        roles: ['ADMIN', 'PRODUCCION', 'GESTOR']
    },
    {
        label: 'Pagos',
        path: '/pagos',
        icon: Payments,
        roles: ['ADMIN', 'PRODUCCION', 'GESTOR']
    },
    {
        label: 'Rutas',
        path: '/rutas',
        icon: RouteIcon,
        roles: ['ADMIN', 'PRODUCCION', 'GESTOR']
    },
    {
        label: 'Historial',
        path: '/historial',
        icon: History,
        roles: ['ADMIN', 'PRODUCCION', 'GESTOR']
    },
    {
        label: 'Reportes',
        path: '/reportes',
        icon: Assessment,
        roles: ['ADMIN', 'PRODUCCION']
    },
    {
        label: 'Usuarios',
        path: '/usuarios',
        icon: AdminPanelSettings,
        roles: ['ADMIN']
    }
];

export default function MainLayout() {
    const { user, logout, hasRole } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const theme = useTheme();
    const isMobile = useMediaQuery(
        theme.breakpoints.down('md')
    );

    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = async () => {
        try {
            await logout();
        } finally {
            navigate('/login', { replace: true });
        }
    };

    const drawerContent = (
        <Box sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
        }}>
            <Toolbar>
                <Typography variant="h6" fontWeight={700}>
                    CH Financiamiento
                </Typography>
            </Toolbar>

            <Divider sx={{ borderColor: '#FFFFFF30' }} />

            <List sx={{ flexGrow: 1 }}>
                {menuItems
                    .filter(item => hasRole(...item.roles))
                    .map(item => (
                        <ListItemButton
                            key={item.path}
                            selected={location.pathname === item.path}
                            onClick={() => {
                                navigate(item.path);
                                setMobileOpen(false);
                            }}
                            sx={{
                                mx: 1,
                                my: 0.5,
                                borderRadius: 2,
                                '&.Mui-selected': {
                                    bgcolor: '#FFFFFF25'
                                },
                                '&.Mui-selected:hover': {
                                    bgcolor: '#FFFFFF35'
                                }
                            }}
                        >
                            <ListItemIcon sx={{ color: 'inherit' }}>
                                <item.icon />
                            </ListItemIcon>

                            <ListItemText primary={item.label} />
                        </ListItemButton>
                    ))}
            </List>

            <Divider sx={{ borderColor: '#FFFFFF30' }} />

            <ListItemButton onClick={handleLogout}>
                <ListItemIcon sx={{ color: 'inherit' }}>
                    <Logout />
                </ListItemIcon>

                <ListItemText primary="Cerrar sesión" />
            </ListItemButton>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>

            <AppBar
                position="fixed"
                sx={{
                    width: {
                        md: `calc(100% - ${drawerWidth}px)`
                    },
                    ml: {
                        md: `${drawerWidth}px`
                    }
                }}
            >
                <Toolbar>
                    {isMobile && (
                        <IconButton
                            color="inherit"
                            edge="start"
                            aria-label="Abrir menú"
                            onClick={() => setMobileOpen(true)}
                            sx={{ mr: 2 }}
                        >
                            <Menu />
                        </IconButton>
                    )}

                    <Typography
                        variant="h6"
                        sx={{ flexGrow: 1 }}
                    >
                        CH Financiamiento
                    </Typography>

                    <Chip
                        label={user?.role?.nombre}
                        sx={{
                            color: '#FFFFFF',
                            bgcolor: '#FFFFFF25'
                        }}
                    />
                </Toolbar>
            </AppBar>

            <Box
                component="nav"
                sx={{
                    width: { md: drawerWidth },
                    flexShrink: { md: 0 }
                }}
            >
                <Drawer
                    variant={isMobile ? 'temporary' : 'permanent'}
                    open={isMobile ? mobileOpen : true}
                    onClose={() => setMobileOpen(false)}
                    sx={{
                        '& .MuiDrawer-paper': {
                            width: drawerWidth,
                            boxSizing: 'border-box',
                            bgcolor: 'primary.dark',
                            color: '#FFFFFF'
                        }
                    }}
                >
                    {drawerContent}
                </Drawer>
            </Box>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    p: { xs: 2, md: 3 }
                }}
            >
                <Toolbar />

                <Outlet />
            </Box>
        </Box>
    );
}