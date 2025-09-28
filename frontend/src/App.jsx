import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import MenuManagement from './components/MenuManagement';
import Sales from './components/Sales';
import EmployeeManagement from './components/EmployeeManagement';
import InventoryManagement from './components/InventoryManagement';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const auth = localStorage.getItem('isAuthenticated');
      setIsAuthenticated(auth === 'true');
      setLoading(false);
    };

    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route 
            path="/login" 
            element={
              !isAuthenticated ? 
              <Login setIsAuthenticated={setIsAuthenticated} /> : 
              <Navigate to="/" />
            } 
          />
          <Route 
            path="/" 
            element={
              isAuthenticated ? 
              <Dashboard setIsAuthenticated={setIsAuthenticated} /> : 
              <Navigate to="/login" />
            } 
          />
          <Route 
            path="/menu" 
            element={
              isAuthenticated ? 
              <MenuManagement /> : 
              <Navigate to="/login" />
            } 
          />
          <Route 
            path="/sales" 
            element={
              isAuthenticated ? 
              <Sales /> : 
              <Navigate to="/login" />
            } 
          />
          <Route 
            path="/employees" 
            element={
              isAuthenticated ? 
              <EmployeeManagement /> : 
              <Navigate to="/login" />
            } 
          />
          <Route 
            path="/inventory" 
            element={
              isAuthenticated ? 
              <InventoryManagement /> : 
              <Navigate to="/login" />
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;