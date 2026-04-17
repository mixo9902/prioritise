import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode'; // Додай: npm install jwt-decode
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BacklogPage from './pages/Backlog';
import RicePage from './pages/Rice';
import IcePage from './pages/Ice';
import MoscowPage from './pages/Moscow';
import KanoPage from './pages/Kano';
import EisenhowerMatrix from './pages/Eisenhover';
import SettingsPage from './pages/Settings';
import Layout from './components/Layout';
import api from './api/axios';

const App = () => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [userEmail, setUserEmail] = useState('');

  const getEmailFromToken = (t) => {
    if (!t) return '';
    try {
      const decoded = jwtDecode(t);
      return decoded.sub || '';
    } catch (err) {
      return '';
    }
  };

  useEffect(() => {
    if (token) {
      setUserEmail(getEmailFromToken(token));
    }
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      const t = localStorage.getItem('token');
      setToken(t);
      if (t) setUserEmail(getEmailFromToken(t));
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    if (token) {
      setUserEmail(getEmailFromToken(token));

      api.get('/stats/dashboard')
        .then(res => setUserEmail(res.data.user_email))
        .catch(() => {
          localStorage.removeItem('token');
          setToken(null);
          setUserEmail('');
        });
    } else {
      setUserEmail('');
    }
  }, [token]);

  const PrivateRoute = ({ children }) => {
    const currentToken = localStorage.getItem('token');
    if (!currentToken) {
      return <Navigate to="/" replace />;
    }
    return <Layout userEmail={userEmail}>{children}</Layout>;
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={
          !token ? <Login setToken={setToken} /> : <Navigate to="/dashboard" replace />
        } />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/backlog" element={<PrivateRoute><BacklogPage /></PrivateRoute>} />
        <Route path="/rice" element={<PrivateRoute><RicePage /></PrivateRoute>} />
        <Route path="/ice" element={<PrivateRoute><IcePage /></PrivateRoute>} />
        <Route path="/moscow" element={<PrivateRoute><MoscowPage /></PrivateRoute>} />
        <Route path="/kano" element={<PrivateRoute><KanoPage /></PrivateRoute>} />
        <Route path="/eisenhower" element={<PrivateRoute><EisenhowerMatrix /></PrivateRoute>} />
        <Route path="/settings" element={<PrivateRoute><SettingsPage userEmail={userEmail} /></PrivateRoute>} />
      </Routes>
    </Router>
  );
};

export default App;