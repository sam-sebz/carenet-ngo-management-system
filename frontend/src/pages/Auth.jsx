import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, User, Phone, Sparkles } from 'lucide-react';

export default function Auth() {
  const { login, register, error: authError } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('donor');
  const [phone, setPhone] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const user = await login(email, password);
        // Redirect based on role
        if (user.role === 'admin') navigate('/admin');
        else if (user.role === 'ngo_staff') navigate('/ngo-portal');
        else if (user.role === 'volunteer') navigate('/volunteer-dashboard');
        else navigate('/donor-dashboard');
      } else {
        await register(email, password, fullName, role, phone);
        // Automatically switch to login on successful registration
        setIsLogin(true);
        setEmail(email);
        setPassword('');
        alert("Registration successful! Please log in with your credentials.");
      }
    } catch (err) {
      setError(err.message || "An authentication error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="glass-panel w-full max-w-md p-8 space-y-8 relative overflow-hidden">
        {/* Glow Element */}
        <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary-500/20 blur-xl rounded-full"></div>
        
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2">
            <Sparkles className="w-6 h-6 text-primary-500" />
            {isLogin ? "Welcome Back" : "Create Account"}
          </h2>
          <p className="text-sm text-slate-400">
            {isLogin ? "Sign in to manage donations and activities" : "Join our community-driven platform"}
          </p>
        </div>

        {(error || authError) && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-sm text-red-400 rounded-xl">
            {error || authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full glass-input pl-10"
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Phone Number (Optional)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+123456789"
                    className="w-full glass-input pl-10"
                  />
                </div>
              </div>

              {/* Role Selection */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Select Role</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: 'donor', label: 'Donor' },
                    { val: 'volunteer', label: 'Volunteer' },
                    { val: 'ngo_staff', label: 'NGO Staff' }
                  ].map(item => (
                    <button
                      type="button"
                      key={item.val}
                      onClick={() => setRole(item.val)}
                      className={`py-2 rounded-xl text-xs font-semibold border transition-all ${role === item.val ? 'bg-primary-600 border-primary-500 text-white' : 'border-slate-800 bg-slate-900/40 text-slate-400'}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Email */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-400">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full glass-input pl-10"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-400">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full glass-input pl-10"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 text-base"
          >
            {loading ? "Authenticating..." : isLogin ? "Sign In" : "Register"}
          </button>
        </form>

        <div className="text-center pt-2">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm text-primary-400 hover:text-primary-300 font-medium"
          >
            {isLogin ? "Don't have an account? Register" : "Already have an account? Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
}
