import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppContext, UserRole } from './context/AppContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Repairs from './pages/Repairs';
import Customers from './pages/Customers';
import Inventory from './pages/Inventory';
import POS from './pages/POS';
import Reports from './pages/Reports';
import Warranty from './pages/Warranty';
import Technicians from './pages/Technicians';
import Settings from './pages/Settings';
import MissingParts from './pages/MissingParts';
import Users from './pages/Users';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAppContext();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const RoleProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles: UserRole[] }) => {
  const { isAuthenticated, currentUser } = useAppContext();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (currentUser && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<RoleProtectedRoute allowedRoles={['Admin', 'Technician', 'Sales', 'Viewer']}><Dashboard /></RoleProtectedRoute>} />
        <Route path="repairs" element={<RoleProtectedRoute allowedRoles={['Admin', 'Technician', 'Viewer']}><Repairs /></RoleProtectedRoute>} />
        <Route path="customers" element={<RoleProtectedRoute allowedRoles={['Admin', 'Sales', 'Viewer']}><Customers /></RoleProtectedRoute>} />
        <Route path="inventory" element={<RoleProtectedRoute allowedRoles={['Admin', 'Sales', 'Viewer']}><Inventory /></RoleProtectedRoute>} />
        <Route path="pos" element={<RoleProtectedRoute allowedRoles={['Admin', 'Sales', 'Viewer']}><POS /></RoleProtectedRoute>} />
        <Route path="reports" element={<RoleProtectedRoute allowedRoles={['Admin', 'Viewer']}><Reports /></RoleProtectedRoute>} />
        <Route path="warranty" element={<RoleProtectedRoute allowedRoles={['Admin', 'Technician', 'Sales', 'Viewer']}><Warranty /></RoleProtectedRoute>} />
        <Route path="technicians" element={<RoleProtectedRoute allowedRoles={['Admin', 'Viewer']}><Technicians /></RoleProtectedRoute>} />
        <Route path="missing-parts" element={<RoleProtectedRoute allowedRoles={['Admin', 'Technician', 'Viewer']}><MissingParts /></RoleProtectedRoute>} />
        <Route path="users" element={<RoleProtectedRoute allowedRoles={['Admin', 'Viewer']}><Users /></RoleProtectedRoute>} />
        <Route path="settings" element={<RoleProtectedRoute allowedRoles={['Admin', 'Viewer']}><Settings /></RoleProtectedRoute>} />
      </Route>
    </Routes>
  );
}
