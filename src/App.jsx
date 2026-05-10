import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from './libs/supabase';

// Import your pages
import Login from './pages/login';
import Register from './pages/register';
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Check active sessions on load
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // 2. Listen for auth changes (login/logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={!session ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!session ? <Register /> : <Navigate to="/" />} />

        {/* Protected Routes */}
        <Route 
          path="/" 
          element={
            session ? (
              // Logic to redirect based on role stored in metadata
              session.user.user_metadata.role === 'admin' 
                ? <Navigate to="/admin" /> 
                : <Navigate to="/student" />
            ) : (
              <Navigate to="/login" />
            )
          } 
        />

        {/* Teacher/Admin Routes */}
        <Route path="/admin" element={session?.user.user_metadata.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} />
        
        {/* Student Routes */}
        <Route path="/student" element={session?.user.user_metadata.role === 'student' ? <StudentDashboard /> : <Navigate to="/login" />} />
        
        {/* 404 Catch-all */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}