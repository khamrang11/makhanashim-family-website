import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import App from './App';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import FamilyTreePage from './pages/FamilyTreePage';
import Gallery from './pages/Gallery';
import Calendar from './pages/Calendar';
import People from './pages/People';
import Profile from './pages/Profile';

// ── Auth guard ────────────────────────────────────────────────────────────────
// Redirects unauthenticated users back to /login
const ProtectedRoute = ({ children }) => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn !== 'true') return <Navigate to="/login" replace />;
    return children;
};

// ── Router ────────────────────────────────────────────────────────────────────
export const router = createBrowserRouter([
    {
        // Root → redirect to /login (or /dashboard if already logged in)
        path: '/',
        element: <Navigate to="/login" replace />,
    },
    {
        path: '/login',
        element: <Login />,
    },
    {
        // All authenticated pages live under the Layout shell
        path: '/',
        element: (
            <ProtectedRoute>
                <App />
            </ProtectedRoute>
        ),
        children: [
            {
                path: 'dashboard',
                element: <Dashboard />,
            },
            {
                path: 'family-tree',
                element: <FamilyTreePage />,
            },
            {
                path: 'gallery',
                element: <Gallery />,
            },
            {
                path: 'calendar',
                element: <Calendar />,
            },
            {
                path: 'people',
                element: <People />,
            },
            {
                path: 'profile/:id',
                element: <Profile />,
            },
        ],
    },
    {
        // Catch-all → back to login
        path: '*',
        element: <Navigate to="/login" replace />,
    },
]);
