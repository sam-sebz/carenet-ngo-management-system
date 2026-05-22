import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Heart, Users, Calendar, BarChart3, ShieldCheck, Award, Download, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_amount_raised: 0,
    total_donations_count: 0,
    active_ngos: 0,
    total_volunteers: 0,
    total_events: 0,
    category_breakdown: {},
    donation_trends_7_days: []
  });
  const [ngos, setNgos] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  
  // Donation Modal states
  const [showDonateModal, setShowDonateModal] = useState(false);
  const [selectedNgo, setSelectedNgo] = useState(null);
  const [donationAmount, setDonationAmount] = useState('50');
  const [donationCategory, setDonationCategory] = useState('general');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceInterval, setRecurrenceInterval] = useState('monthly');
  const [donationSuccess, setDonationSuccess] = useState(null);
  const [loadingDonation, setLoadingDonation] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchNgos();
    fetchOpportunities();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/analytics/global');
      setStats(res.data);
    } catch (err) {
      console.error("Failed to load global metrics", err);
    }
  };

  const fetchNgos = async () => {
    try {
      const res = await axios.get('/admin/ngos/verified');
      setNgos(res.data);
    } catch (err) {
      console.error("Failed to load NGOs", err);
    }
  };

  const fetchOpportunities = async () => {
    try {
      const res = await axios.get('/volunteers/opportunities');
      setOpportunities(res.data.slice(0, 3));
    } catch (err) {
      console.error("Failed to load opportunities", err);
    }
  };

  const handleDonateOpen = (ngo) => {
    setSelectedNgo(ngo);
    setDonationSuccess(null);
    setShowDonateModal(true);
  };

  const handleDonateSubmit = async (e) => {
    e.preventDefault();
    if (!donationAmount || parseFloat(donationAmount) <= 0) return;

    try {
      setLoadingDonation(true);
      const payload = {
        ngo_id: selectedNgo.id,
        amount: parseFloat(donationAmount),
        currency: "USD",
        payment_method: paymentMethod,
        category: donationCategory,
        is_recurring: isRecurring,
        recurrence_interval: isRecurring ? recurrenceInterval : "none"
      };

      const res = await axios.post('/donations/', payload);
      setDonationSuccess(res.data);
      fetchStats(); // Update stats
    } catch (err) {
      alert(err.response?.data?.detail || "Donation transaction failed");
    } finally {
      setLoadingDonation(false);
    }
  };

  const downloadReceipt = async (donationId) => {
    try {
      // First, get receipt info
      const receiptRes = await axios.get(`/receipts/donation/${donationId}`);
      const receiptId = receiptRes.data.id;
      // Download file
      window.open(`http://localhost:8000/api/receipts/download/${receiptId}`, '_blank');
    } catch (err) {
      alert("Receipt generation in progress. Please check your Donor Dashboard in a moment.");
    }
  };

  return (
    <div className="space-y-16 py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <section className="text-center space-y-6 pt-10">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-gradient-to-r from-primary-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent glow-text">
          NGO Donation & Management System
        </h1>
        <p className="text-lg md:text-xl text-slate-400 max-w-3xl mx-auto">
          Empowering non-profits with ultimate transparency, live resource tracking, volunteer matching, and secure recurring donations.
        </p>
        <div className="flex justify-center gap-4 pt-4">
          {user ? (
            <Link to={user.role === 'admin' ? '/admin' : user.role === 'ngo_staff' ? '/ngo-portal' : user.role === 'volunteer' ? '/volunteer-dashboard' : '/donor-dashboard'} className="btn-primary flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" /> Go to Dashboard
            </Link>
          ) : (
            <Link to="/auth" className="btn-primary flex items-center gap-2">
              Get Started <Heart className="w-5 h-5" />
            </Link>
          )}
          <a href="#ngos" className="btn-secondary">Explore NGOs</a>
        </div>
      </section>

      {/* Global Metrics Statistics */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="glass-panel p-6 text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-500 mx-auto">
            <Heart className="w-6 h-6" />
          </div>
          <p className="text-slate-400 text-sm">Total Funds Raised</p>
          <p className="text-3xl font-bold text-white">${stats.total_amount_raised.toLocaleString()}</p>
        </div>
        <div className="glass-panel p-6 text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-slate-400 text-sm">Verified NGOs</p>
          <p className="text-3xl font-bold text-white">{stats.active_ngos}</p>
        </div>
        <div className="glass-panel p-6 text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-500 mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <p className="text-slate-400 text-sm">Volunteers Engaged</p>
          <p className="text-3xl font-bold text-white">{stats.total_volunteers}</p>
        </div>
        <div className="glass-panel p-6 text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 mx-auto">
            <Calendar className="w-6 h-6" />
          </div>
          <p className="text-slate-400 text-sm">Events Hosted</p>
          <p className="text-3xl font-bold text-white">{stats.total_events}</p>
        </div>
      </section>

      {/* Verified NGOs Section */}
      <section id="ngos" className="space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-bold text-white">Support Verified NGOs</h2>
            <p className="text-slate-400">Direct support with instant PDF receipts and transaction-level transparency tracking.</p>
          </div>
        </div>

        {ngos.length === 0 ? (
          <div className="glass-panel p-8 text-center text-slate-400">
            No verified NGOs listed at the moment. Registered NGOs must be verified by administrators.
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {ngos.map(ngo => (
              <div key={ngo.id} className="glass-card p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="badge-verified">Verified NGO</span>
                    <span className="text-xs text-slate-500">Reg: {ngo.registration_number}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-white">{ngo.name}</h3>
                  <p className="text-slate-400 text-sm line-clamp-3">{ngo.description}</p>
                </div>
                <div className="space-y-3 pt-2">
                  <div className="text-xs text-slate-500">
                    <p>📧 {ngo.contact_email}</p>
                    <p>📞 {ngo.contact_phone}</p>
                  </div>
                  <button onClick={() => handleDonateOpen(ngo)} className="w-full btn-primary py-2 text-sm flex items-center justify-center gap-2">
                    <Heart className="w-4 h-4" /> Support cause
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Volunteer Opportunities Section */}
      <section className="grid md:grid-cols-2 gap-8">
        <div className="glass-panel p-8 space-y-6">
          <h3 className="text-2xl font-bold text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-primary-500" /> Make a difference as a Volunteer
          </h3>
          <p className="text-slate-400">
            NGOs are actively looking for volunteers to run operations, transport resources, teach children, and distribute medicine. Join opportunities today!
          </p>
          <div className="space-y-4">
            {opportunities.length === 0 ? (
              <p className="text-sm text-slate-500">No active volunteer openings today.</p>
            ) : (
              opportunities.map(opp => (
                <div key={opp.id} className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold text-slate-200">{opp.title}</h4>
                    <p className="text-xs text-slate-500">📍 {opp.location} | 📅 {new Date(opp.date_time).toLocaleDateString()}</p>
                  </div>
                  <Link to="/auth" className="text-sm text-primary-400 hover:text-primary-300 font-medium">Join opp</Link>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-panel p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-emerald-500" /> Transparency Tracker
            </h3>
            <p className="text-slate-400">
              We track donations from the moment you click donate down to specific spends. We guarantee zero leakage. Here is how funds are allocated across all verified entities:
            </p>
            <div className="space-y-3 pt-2">
              {['food', 'education', 'transport', 'medicine', 'general'].map(cat => {
                const amount = stats.category_breakdown[cat] || 0;
                const total = stats.total_amount_raised || 1;
                const pct = Math.min(100, Math.round((amount / total) * 100)) || 0;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-400">
                      <span>{cat.toUpperCase()}</span>
                      <span>${amount.toLocaleString()} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2">
                      <div className="bg-primary-500 h-2 rounded-full" style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Donation Modal Gateway */}
      {showDonateModal && selectedNgo && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md p-6 relative space-y-6">
            <button onClick={() => setShowDonateModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 text-lg font-bold">✕</button>
            
            {!donationSuccess ? (
              <form onSubmit={handleDonateSubmit} className="space-y-4">
                <div className="text-center space-y-2">
                  <h3 className="text-2xl font-bold text-white">Support Cause</h3>
                  <p className="text-sm text-slate-400">You are donating to <b>{selectedNgo.name}</b></p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-400">Select Cause Category</label>
                  <select 
                    value={donationCategory}
                    onChange={(e) => setDonationCategory(e.target.value)}
                    className="w-full glass-select"
                  >
                    <option value="general">General Support</option>
                    <option value="food">Food Supplies</option>
                    <option value="education">Education & Books</option>
                    <option value="transport">Logistics & Transport</option>
                    <option value="medicine">Medical Care & Supplies</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-400">Amount (USD)</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['10', '25', '50', '100'].map(val => (
                      <button 
                        type="button" 
                        key={val} 
                        onClick={() => setDonationAmount(val)}
                        className={`py-2 rounded-xl text-sm font-medium border transition-all ${donationAmount === val ? 'bg-primary-600 border-primary-500 text-white' : 'border-slate-800 hover:border-slate-700 bg-slate-900/40 text-slate-400'}`}
                      >
                        ${val}
                      </button>
                    ))}
                  </div>
                  <input 
                    type="number" 
                    placeholder="Custom Amount" 
                    value={donationAmount}
                    onChange={(e) => setDonationAmount(e.target.value)}
                    className="w-full glass-input"
                    required
                  />
                </div>

                {/* Recurring Donation Selector */}
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <label className="text-sm font-semibold text-slate-300 block">Make this a recurring donation</label>
                    <span className="text-xs text-slate-500">Support automatically on scheduling</span>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={isRecurring} 
                    onChange={(e) => setIsRecurring(e.target.checked)}
                    className="w-5 h-5 accent-primary-500 rounded cursor-pointer"
                  />
                </div>

                {isRecurring && (
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-400">Recurrence Period</label>
                    <select 
                      value={recurrenceInterval}
                      onChange={(e) => setRecurrenceInterval(e.target.value)}
                      className="w-full glass-select"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-400">Mock Payment Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['card', 'paypal', 'bank_transfer'].map(method => (
                      <button
                        type="button"
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2 rounded-xl text-xs font-semibold uppercase border transition-all ${paymentMethod === method ? 'bg-emerald-600 border-emerald-500 text-white' : 'border-slate-800 hover:border-slate-700 bg-slate-900/40 text-slate-400'}`}
                      >
                        {method.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {!user && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400 rounded-xl flex gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>You are not logged in. This donation will be recorded anonymously.</span>
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={loadingDonation}
                  className="w-full btn-success py-3 text-base flex items-center justify-center gap-2"
                >
                  {loadingDonation ? "Authorizing Mock Gateway..." : `Confirm Payment of $${donationAmount}`}
                </button>
              </form>
            ) : (
              <div className="text-center space-y-6 py-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-500 text-3xl">✓</div>
                
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-white">Donation Successful!</h3>
                  <p className="text-slate-400 text-sm">Thank you for your generous gift. Your transaction is verified.</p>
                </div>

                <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-2 text-left text-sm text-slate-400">
                  <p><b>Reference:</b> {donationSuccess.transaction_reference}</p>
                  <p><b>Cause:</b> {donationSuccess.category.toUpperCase()}</p>
                  <p><b>Amount:</b> USD {donationSuccess.amount}</p>
                </div>

                <div className="flex gap-2">
                  <button onClick={() => downloadReceipt(donationSuccess.id)} className="flex-1 btn-primary py-2.5 text-sm flex items-center justify-center gap-2">
                    <Download className="w-4 h-4" /> Download PDF Receipt
                  </button>
                  <button onClick={() => setShowDonateModal(false)} className="btn-secondary text-sm">Close</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
