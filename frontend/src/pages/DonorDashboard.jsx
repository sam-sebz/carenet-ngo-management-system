import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Download, ShieldAlert, Award, Calendar, Receipt, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export default function DonorDashboard() {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedTracker, setExpandedTracker] = useState(null); // donationId
  const [trackerLogs, setTrackerLogs] = useState({}); // donationId -> array of allocations

  useEffect(() => {
    fetchMyDonations();
  }, []);

  const fetchMyDonations = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/donations/my');
      // Sort newest first
      const sorted = res.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setDonations(sorted);
    } catch (err) {
      console.error("Failed to load donations history", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTracker = async (donationId) => {
    if (expandedTracker === donationId) {
      setExpandedTracker(null);
      return;
    }

    setExpandedTracker(donationId);
    if (!trackerLogs[donationId]) {
      try {
        const res = await axios.get(`/reports/tracker/donation/${donationId}`);
        setTrackerLogs(prev => ({
          ...prev,
          [donationId]: res.data
        }));
      } catch (err) {
        console.error("Error fetching tracker allocations", err);
      }
    }
  };

  const handleDownloadReceipt = async (donationId) => {
    try {
      const receiptRes = await axios.get(`/receipts/donation/${donationId}`);
      const receiptId = receiptRes.data.id;
      window.open(`http://localhost:8000/api/receipts/download/${receiptId}`, '_blank');
    } catch (err) {
      alert("Receipt has not finished rendering. Please wait a few seconds and try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-slate-400">Loading donation portfolio...</p>
      </div>
    );
  }

  const totalSpent = donations.reduce((sum, d) => sum + d.amount, 0);
  const recurringCount = donations.filter(d => d.is_recurring).length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Welcome Banner */}
      <div className="glass-panel p-8 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-white">Thank you, {user?.full_name}!</h2>
          <p className="text-slate-400">Here is your verified donation dashboard, complete with transaction-level audit trails.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 text-center min-w-[100px]">
            <p className="text-xs text-slate-500">Total Donated</p>
            <p className="text-2xl font-bold text-primary-400">${totalSpent.toLocaleString()}</p>
          </div>
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 text-center min-w-[100px]">
            <p className="text-xs text-slate-500">Recurring</p>
            <p className="text-2xl font-bold text-emerald-400">{recurringCount}</p>
          </div>
        </div>
      </div>

      {/* Donation History List */}
      <div className="glass-panel p-6 space-y-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Receipt className="w-5 h-5 text-primary-500" /> Donation History
        </h3>

        {donations.length === 0 ? (
          <div className="p-8 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
            You haven't made any donations yet. Visit the Home page to make your first donation.
          </div>
        ) : (
          <div className="space-y-4">
            {donations.map(donation => {
              const isExpanded = expandedTracker === donation.id;
              const allocations = trackerLogs[donation.id] || [];
              const allocatedSum = allocations.reduce((sum, a) => sum + a.amount, 0);
              const unallocated = donation.amount - allocatedSum;

              return (
                <div key={donation.id} className="border border-slate-800/80 rounded-xl bg-slate-950/20 overflow-hidden">
                  <div className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-500/10 text-emerald-400 text-xs px-2.5 py-0.5 rounded-full font-medium border border-emerald-500/20">
                          {donation.category.toUpperCase()}
                        </span>
                        {donation.is_recurring && (
                          <span className="bg-primary-500/10 text-primary-400 text-xs px-2.5 py-0.5 rounded-full font-medium border border-primary-500/20">
                            Recurring ({donation.recurrence_interval})
                          </span>
                        )}
                        <span className="text-xs text-slate-500">Ref: {donation.transaction_reference}</span>
                      </div>
                      <p className="text-xs text-slate-400">Date: {new Date(donation.created_at).toLocaleString()}</p>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-lg font-bold text-white">${donation.amount.toFixed(2)}</p>
                        <p className="text-xs text-slate-500">Status: {donation.status}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleDownloadReceipt(donation.id)}
                          className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800 hover:text-white transition-all"
                          title="Download Invoice PDF"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        
                        <button 
                          onClick={() => handleToggleTracker(donation.id)}
                          className="btn-secondary px-3 py-1.5 text-xs flex items-center gap-1"
                        >
                          Audit {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Nested Transparency Audit Flow */}
                  {isExpanded && (
                    <div className="bg-slate-950/60 border-t border-slate-800/80 p-5 space-y-4">
                      <div className="flex justify-between items-center text-xs text-slate-400 font-semibold pb-2 border-b border-slate-900">
                        <span>TRANSPARENCY AUDIT TRAIL</span>
                        <span>Allocated: ${allocatedSum.toFixed(2)} / ${donation.amount.toFixed(2)}</span>
                      </div>

                      {/* Visual Flow diagram */}
                      <div className="flex items-center justify-between py-2 text-sm text-slate-400">
                        <div className="bg-primary-500/10 text-primary-400 border border-primary-500/20 px-3 py-1.5 rounded-lg font-medium text-xs">
                          Donation (${donation.amount.toFixed(2)})
                        </div>
                        <div className="text-slate-600">➔</div>
                        <div className="flex gap-2 overflow-x-auto py-1">
                          {['food', 'education', 'transport', 'medicine', 'general'].map(cat => {
                            const catSum = allocations.filter(a => a.allocated_to === cat).reduce((sum, a) => sum + a.amount, 0);
                            if (catSum === 0) return null;
                            return (
                              <div key={cat} className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs flex flex-col">
                                <span className="font-semibold text-slate-200 uppercase">{cat}</span>
                                <span className="text-emerald-400 font-bold">${catSum.toFixed(2)}</span>
                              </div>
                            );
                          })}
                          {unallocated > 0 && (
                            <div className="bg-slate-900 border border-dashed border-slate-800 px-3 py-1.5 rounded-lg text-xs flex flex-col">
                              <span className="font-semibold text-slate-500 uppercase">Unallocated</span>
                              <span className="text-slate-500 font-bold">${unallocated.toFixed(2)}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Individual Spending Logs */}
                      <div className="space-y-2 pt-2">
                        <h4 className="text-xs font-semibold text-slate-500">EXPENSE LOGS</h4>
                        {allocations.length === 0 ? (
                          <p className="text-xs text-slate-500 italic">No expense allocations logged by NGO staff yet.</p>
                        ) : (
                          allocations.map(alloc => (
                            <div key={alloc.id} className="p-3 bg-slate-900/40 rounded-lg border border-slate-800/60 flex justify-between items-center text-xs">
                              <div className="space-y-1">
                                <p className="font-medium text-slate-300">{alloc.description}</p>
                                <p className="text-slate-500">Allocated to: <span className="text-primary-400 font-medium uppercase">{alloc.allocated_to}</span> | Status: <span className="text-slate-400">{alloc.status.toUpperCase()}</span></p>
                              </div>
                              <span className="font-bold text-white">${alloc.amount.toFixed(2)}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
