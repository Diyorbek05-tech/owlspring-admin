import React from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Profile from './pages/Profile.jsx';
import Kutubxonalar from './pages/Kutubxonalar.jsx';
import Kitoblar from './pages/Kitoblar.jsx';
import AddLibrary from './pages/AddLibrary.jsx';
import LibraryDetail from './pages/LibraryDetail.jsx';
import BookDetail from './pages/BookDetail.jsx';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('adminToken');
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

const PublicRoute = ({ children }) => {
  const token = localStorage.getItem('adminToken');
  
  if (token) {
    return <Navigate to="/profile" replace />;
  }
  
  return children;
};

const App = () => {
  return (
    <Routes>
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } 
      />
      
      <Route 
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/profile" element={<Profile />} />
        <Route path="/kutubxonalar" element={<Kutubxonalar />} />
        <Route path="/kitoblar" element={<Kitoblar />} />
        <Route path="/kutubxona-ochish" element={<AddLibrary />} />
        <Route path="/library/:id" element={<LibraryDetail />} />
        <Route path="/books/:id" element={<BookDetail />} />  {/* BU QATOR QO'SHILDI */}
      </Route>

      <Route 
        path="/" 
        element={
          localStorage.getItem('adminToken') 
            ? <Navigate to="/profile" replace /> 
            : <Navigate to="/login" replace />
        } 
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default App;