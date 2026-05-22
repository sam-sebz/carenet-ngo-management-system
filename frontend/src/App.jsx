import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Auth from './pages/Auth';
import DonorDashboard from './pages/DonorDashboard';
import VolunteerDashboard from './pages/VolunteerDashboard';
import NgoPortal from './pages/NgoPortal';
import AdminPanel from './pages/AdminPanel';
import { Heart, LogOut, Shield, User, Landmark } from 'lucide-react';
import './App.css';

// Header Navbar Component
function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="glass-panel rounded-none border-t-0 border-x-0 border-b border-slate-800/80 sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-white">
          <Heart className="w-6 h-6 text-primary-500 fill-primary-500" />
          <span>CareNet</span>
        </Link>

        {/* Dynamic Navigation */}
        <nav className="flex items-center gap-6 text-sm font-semibold text-slate-400">
          <Link to="/" className="hover:text-slate-200 transition-colors">Home</Link>
          
          {user && (
            <>
              {user.role === 'donor' && (
                <Link to="/donor-dashboard" className="hover:text-slate-200 transition-colors flex items-center gap-1">
                  <Heart className="w-4 h-4 text-primary-400" /> Portfolio
                </Link>
              )}
              {user.role === 'volunteer' && (
                <Link to="/volunteer-dashboard" className="hover:text-slate-200 transition-colors flex items-center gap-1">
                  <User className="w-4 h-4 text-emerald-400" /> Work space
                </Link>
              )}
              {user.role === 'ngo_staff' && (
                <Link to="/ngo-portal" className="hover:text-slate-200 transition-colors flex items-center gap-1">
                  <Landmark className="w-4 h-4 text-violet-400" /> NGO portal
                </Link>
              )}
              {user.role === 'admin' && (
                <Link to="/admin" className="hover:text-slate-200 transition-colors flex items-center gap-1">
                  <Shield className="w-4 h-4 text-amber-400" /> Admin center
                </Link>
              )}
            </>
          )}
        </nav>

        {/* Login / Logout Controls */}
        <div className="flex items-center gap-4 text-sm font-semibold">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-slate-300 text-xs hidden md:inline">Logged: {user.full_name} ({user.role.toUpperCase()})</span>
              <button onClick={handleLogout} className="btn-secondary px-3 py-1.5 text-xs flex items-center gap-1.5 hover:text-white">
                <LogOut className="w-3.5 h-3.5" /> Sign out
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn-primary px-4 py-2 text-xs">
              Portal Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

// Protected Route Guard
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <p className="text-slate-400 font-medium">Authorizing credentials...</p>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center text-center p-4">
        <div className="glass-panel p-8 max-w-md space-y-4">
          <h3 className="text-2xl font-bold text-red-400">Access Denied</h3>
          <p className="text-slate-400 text-sm">Your security clearance role ({user.role.toUpperCase()}) does not authorize access to this dashboard.</p>
          <Link to="/" className="btn-primary py-2 text-sm inline-block">Return Home</Link>
        </div>
      </div>
    );
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col justify-between">
          <div>
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/auth" element={<Auth />} />
                
                {/* Protected Portals */}
                <Route path="/donor-dashboard" element={
                  <ProtectedRoute allowedRoles={["donor", "admin"]}>
                    <DonorDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/volunteer-dashboard" element={
                  <ProtectedRoute allowedRoles={["volunteer", "admin"]}>
                    <VolunteerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/ngo-portal" element={
                  <ProtectedRoute allowedRoles={["ngo_staff", "admin"]}>
                    <NgoPortal />
                  </ProtectedRoute>
                } />
                <Route path="/admin" element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <AdminPanel />
                  </ProtectedRoute>
                } />
              </Routes>
            </main>
          </div>

          <footer className="py-6 border-t border-slate-900 text-center text-xs text-slate-500">
            <p>© {new Date().getFullYear()} CareNet NGO Management Network. Securely audited blockchain-inspired ledger.</p>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}
