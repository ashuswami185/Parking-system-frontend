import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Procurements from './pages/Procurements';
import Payments from './pages/Payments';
import Vendors from './pages/Vendors';
import MSEGeM from './pages/MSEGeM';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          
          <Route
            path="/procurements"
            element={
              <PrivateRoute>
                <Layout>
                  <Procurements />
                </Layout>
              </PrivateRoute>
            }
          />
          
          <Route
            path="/payments"
            element={
              <PrivateRoute>
                <Layout>
                  <Payments />
                </Layout>
              </PrivateRoute>
            }
          />
          
          <Route
            path="/vendors"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <Layout>
                  <Vendors />
                </Layout>
              </PrivateRoute>
            }
          />
          
          <Route
            path="/mse-gem"
            element={
              <PrivateRoute allowedRoles={['admin', 'auditor']}>
                <Layout>
                  <MSEGeM />
                </Layout>
              </PrivateRoute>
            }
          />
          
          <Route
            path="/reports"
            element={
              <PrivateRoute allowedRoles={['admin', 'auditor']}>
                <Layout>
                  <Reports />
                </Layout>
              </PrivateRoute>
            }
          />
          
          <Route
            path="/settings"
            element={
              <PrivateRoute>
                <Layout>
                  <Settings />
                </Layout>
              </PrivateRoute>
            }
          />
          
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;

