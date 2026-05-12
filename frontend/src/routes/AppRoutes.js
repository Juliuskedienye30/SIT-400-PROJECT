import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Listings from '../pages/Listings';
import Dashboard from '../pages/Dashboard';
import Booking from '../pages/Booking';
import AdminPanel from '../pages/AdminPanel';
import GuideDashboard from '../pages/GuideDashboard';
import TravelerDashboard from '../pages/TravelerDashboard';
import AdminDashboard from '../pages/AdminDashboard';

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/listings" element={<Listings />} />
    <Route path="/listings/:id" element={<Listings />} />

    <Route path="/booking/:id" element={
      <ProtectedRoute roles={['traveler', 'admin']}>
        <Booking />
      </ProtectedRoute>
    } />

    {/* Role-specific dashboards */}
    <Route path="/dashboard" element={
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    } />

    <Route path="/dashboard/guide" element={
      <ProtectedRoute roles={['guide']}>
        <GuideDashboard />
      </ProtectedRoute>
    } />

    <Route path="/dashboard/traveler" element={
      <ProtectedRoute roles={['traveler']}>
        <TravelerDashboard />
      </ProtectedRoute>
    } />

    <Route path="/admin" element={
      <ProtectedRoute roles={['admin']}>
        <AdminDashboard />
      </ProtectedRoute>
    } />

    <Route path="/admin-panel" element={
      <ProtectedRoute roles={['admin']}>
        <AdminPanel />
      </ProtectedRoute>
    } />

    {/* Catch-all */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default AppRoutes;