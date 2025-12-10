// src/App.js
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './contexts/AuthContext';

import HomeLanding from './pages/HomeLanding';
import UpdateMenu from './pages/UpdateMenu';
import AccountSettings from './pages/AccountSettings';
import Withdraw from './pages/Withdraw';
import Login from './pages/Login';

// Import the new components
import MenuManagement from './components/MenuManagement';
import AccountSettingsNew from './components/AccountSettings';

export default function App() {
  const { loggedIn } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <HomeLanding />
          </ProtectedRoute>
        }
      />

      {/* Keep the old UpdateMenu route for backward compatibility */}
      <Route
        path="/update-menu"
        element={
          <ProtectedRoute>
            <UpdateMenu />
          </ProtectedRoute>
        }
      />

      {/* Add new Menu Management route with the updated component */}
      <Route
        path="/menu-management"
        element={
          <ProtectedRoute>
            <MenuManagement />
          </ProtectedRoute>
        }
      />

      {/* Keep the old AccountSettings route for backward compatibility */}
      <Route
        path="/account-settings"
        element={
          <ProtectedRoute>
            <AccountSettings />
          </ProtectedRoute>
        }
      />

      {/* Add new Account Settings route with the updated component */}
      <Route
        path="/account-settings-new"
        element={
          <ProtectedRoute>
            <AccountSettingsNew />
          </ProtectedRoute>
        }
      />

      <Route
        path="/withdraw"
        element={
          <ProtectedRoute>
            <Withdraw />
          </ProtectedRoute>
        }
      />

      {/* fallback: when logged in -> home; otherwise -> login */}
      <Route
        path="*"
        element={
          loggedIn ? (
            <ProtectedRoute>
              <HomeLanding />
            </ProtectedRoute>
          ) : (
            <Login />
          )
        }
      />
    </Routes>
  );
}