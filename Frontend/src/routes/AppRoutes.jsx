import {Routes, Route,Navigate} from 'react-router-dom';

import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import ComingSoon from '../pages/ComingSoon';
import ProtectedRoute from '../components/ProtectedRoute';
import MainLayout from '../layouts/MainLayout';
import Users from '../pages/Users';
import Clientes from '../pages/Clientes';
import Creditos from '../pages/Creditos';
import Amortizacion from '../pages/Amortizacion';
export default function AppRoutes() {
    return (
        <Routes>
            <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
            />

            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />

                    <Route element={
                                <ProtectedRoute
                                   roles={['ADMIN', 'PRODUCCION', 'GESTOR']}
                               />
                           }>
                        <Route
                            path="/clientes"
                            element={<Clientes />}
                        />
                    </Route>

                    <Route
                        element={
                            <ProtectedRoute
                                roles={['ADMIN', 'PRODUCCION', 'GESTOR']}
                            />
                        }
                    >
                        <Route
                            path="/creditos"
                            element={<Creditos />}
                        />
                    </Route>

                    <Route
                        path="/amortizacion"
                        element={<Amortizacion />}
                    />

                    <Route
                        path="/pagos"
                        element={<ComingSoon title="Pagos" />}
                    />

                    <Route
                        path="/rutas"
                        element={<ComingSoon title="Rutas" />}
                    />

                    <Route
                        path="/historial"
                        element={<ComingSoon title="Historial" />}
                    />

                    <Route element={
                                <ProtectedRoute roles={['ADMIN', 'PRODUCCION']} />
                           }>
                        <Route
                            path="/reportes"
                            element={<ComingSoon title="Reportes" />}
                        />
                    </Route>

                    <Route element={
                                <ProtectedRoute roles={['ADMIN']} />
                           }>
                        <Route
                            path="/usuarios"
                            element={<Users />}
                        />
                    </Route>

                    <Route
                        path="/unauthorized"
                        element={<h1>403 — Acceso denegado</h1>}
                    />

                </Route>
            </Route>

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
}