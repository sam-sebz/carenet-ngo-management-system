import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Award, Clock, MapPin, CheckCircle, Calendar, MessageSquare } from 'lucide-react';

export default function VolunteerDashboard() {
  const { user } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOpportunities();
    fetchMyRegistrations();
  }, []);

  const fetchOpportunities = async () => {
    try {
      const res = await axios.get('/volunteers/opportunities');
      setOpportunities(res.data);
    } catch (err) {
      console.error("Failed to load opportunities", err);
    }
  };

  const fetchMyRegistrations = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/volunteers/my-registrations');
      setMyRegistrations(res.data);
    } catch (err) {
      console.error("Failed to load registrations", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (oppId) => {
    try {
      await axios.post('/volunteers/register', { opportunity_id: oppId });
      alert("Registration successful! We look forward to your support.");
      fetchOpportunities();
      fetchMyRegistrations();
    } catch (err) {
      alert(err.response?.data?.detail || "Registration failed. Try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-slate-400">Loading volunteer profile...</p>
      </div>
    );
  }

  // Calculate statistics
  const totalHoursLogged = myRegistrations
    .filter(reg => reg.status === 'attended')
    .reduce((sum, reg) => sum + reg.hours_logged, 0);

  const activeRegistrations = myRegistrations.filter(reg => reg.status === 'registered').length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Welcome Banner */}
      <div className="glass-panel p-8 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-white">Welcome, {user?.full_name}!</h2>
          <p className="text-slate-400">Track your engagements, explore new events, and log community service hours.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 text-center min-w-[100px]">
            <p className="text-xs text-slate-500">Hours Contributed</p>
            <p className="text-2xl font-bold text-primary-400">{totalHoursLogged} hrs</p>
          </div>
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 text-center min-w-[100px]">
            <p className="text-xs text-slate-500">Upcoming Events</p>
            <p className="text-2xl font-bold text-emerald-400">{activeRegistrations}</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left 2 Columns: Explore Openings */}
        <div className="md:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-primary-500" /> Browse Opportunities
          </h3>

          {opportunities.length === 0 ? (
            <div className="p-8 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
              No active volunteer postings from NGOs at the moment. Check back soon!
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-6">
              {opportunities.map(opp => {
                const isRegistered = myRegistrations.some(reg => reg.opportunity_id === opp.id);
                return (
                  <div key={opp.id} className="glass-card p-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h4 className="text-lg font-bold text-white">{opp.title}</h4>
                      <p className="text-slate-400 text-xs line-clamp-3">{opp.description}</p>
                    </div>

                    <div className="space-y-3 pt-2 text-xs text-slate-500 border-t border-slate-900">
                      <p className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {opp.location}</p>
                      <p className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(opp.date_time).toLocaleString()}</p>
                      <p className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Requires: {opp.hours_required} hrs</p>
                      <p className="font-semibold text-slate-400">Available Slots: {opp.slots_available}</p>
                    </div>

                    <button
                      onClick={() => handleRegister(opp.id)}
                      disabled={isRegistered || opp.slots_available <= 0}
                      className={`w-full py-2 text-xs rounded-xl font-semibold transition-all ${
                        isRegistered 
                          ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                          : opp.slots_available <= 0
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20 cursor-not-allowed'
                            : 'btn-primary'
                      }`}
                    >
                      {isRegistered ? "Already Signed Up" : opp.slots_available <= 0 ? "Fully Booked" : "Sign Up Now"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 1 Column: My Registered Events */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-500" /> My Schedule
          </h3>

          {myRegistrations.length === 0 ? (
            <div className="p-6 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl text-xs">
              No registered events in your schedule. Sign up on the left side panel!
            </div>
          ) : (
            <div className="space-y-4">
              {myRegistrations.map(reg => (
                <div key={reg.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-2">
                  <div className="flex justify-between items-start">
                    <h4 className="font-semibold text-slate-200 text-sm line-clamp-1">{reg.opportunity?.title}</h4>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      reg.status === 'attended' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : reg.status === 'cancelled'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {reg.status.toUpperCase()}
                    </span>
                  </div>
                  
                  {reg.status === 'attended' && (
                    <div className="bg-emerald-950/20 border border-emerald-500/20 p-2.5 rounded-lg text-xs text-slate-300 space-y-1">
                      <p className="font-semibold text-emerald-400">Hours Logged: {reg.hours_logged} hrs</p>
                      {reg.feedback && (
                        <p className="flex gap-1 items-start text-slate-400 italic">
                          <MessageSquare className="w-3 h-3 shrink-0 mt-0.5" />
                          <span>"{reg.feedback}"</span>
                        </p>
                      )}
                    </div>
                  )}

                  <p className="text-[10px] text-slate-500">Registered: {new Date(reg.created_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
