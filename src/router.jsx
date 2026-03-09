import React from 'react';
import { createBrowserRouter } from 'react-router-dom';
import App from './App';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import FamilyTreePage from './pages/FamilyTreePage';
import Gallery from './pages/Gallery';
import Calendar from './pages/Calendar';
import People from './pages/People';
import Profile from './pages/Profile';

// App is acting as the layout shell
export const router = createBrowserRouter([
    {
        path: '/login',
        element: <Login />,
    },
    {
        path: '/',
        element: <App />,
        children: [
            // Redirect root to dashboard component indirectly
            {
                index: true,
                element: <Dashboard />,
            },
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
        path: '*',
        element: <Login />,
    }
]);
