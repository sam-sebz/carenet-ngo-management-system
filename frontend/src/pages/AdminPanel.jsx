import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldCheck, AlertOctagon, CheckCircle2, XCircle, AlertTriangle, Play } from 'lucide-react';

export default function AdminPanel() {
  const [ngos, setNgos] = useState([]);
  const [fraudAlerts, setFraudAlerts] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNgos();
    runFraudScan();
  }, []);

  const fetchNgos = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/admin/ngos');
      setNgos(res.data);
    } catch (err) {
      console.error("Failed to load NGOs list", err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (ngoId, status) => {
    try {
      await axios.put(`/admin/ngos/${ngoId}/verify`, { status });
      alert(`NGO registration marked as: ${status}`);
      fetchNgos();
      runFraudScan();
    } catch (err) {
      alert("Failed to update verification status");
    }
  };

  const runFraudScan = async () => {
    try {
      setScanning(true);
      const res = await axios.get('/admin/fraud-alerts');
      setFraudAlerts(res.data.alerts);
    } catch (err) {
      console.error("Fraud scanning failed", err);
    } finally {
      setScanning(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-slate-400">Loading Administrator Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Banner */}
      <div className="glass-panel p-8 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-primary-500" /> Administrative Security Center
          </h2>
          <p className="text-slate-400">Verify registrations, manage organizations, and monitor transaction risk levels.</p>
        </div>
        <button
          onClick={runFraudScan}
          disabled={scanning}
          className="btn-success py-2.5 px-4 text-sm flex items-center gap-2 shrink-0"
        >
          <Play className="w-4 h-4" /> {scanning ? "Scanning System..." : "Run Fraud Detection Scan"}
        </button>
      </div>

      {/* Main Content Layout */}
      <div className="grid md:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: NGO Verification Queue */}
        <div className="md:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-500" /> NGO Registration Queue
          </h3>

          <div className="space-y-4">
            {ngos.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-6 border border-dashed border-slate-800 rounded-xl">No NGOs registered on the platform.</p>
            ) : (
              ngos.map(ngo => (
                <div key={ngo.id} className="glass-card p-5 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-white text-lg">{ngo.name}</h4>
                      <p className="text-xs text-slate-500 uppercase">Registration No: {ngo.registration_number}</p>
                    </div>
                    <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full font-bold ${
                      ngo.status === 'verified' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : ngo.status === 'rejected'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {ngo.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300">{ngo.description}</p>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 pt-2 border-t border-slate-900">
                    <p>📧 Email: {ngo.contact_email}</p>
                    <p>📞 Phone: {ngo.contact_phone}</p>
                    <p>📍 Address: {ngo.address}</p>
                    {ngo.website && <p>🔗 Website: <a href={ngo.website} target="_blank" rel="noreferrer" className="text-primary-400 hover:underline">{ngo.website}</a></p>}
                  </div>

                  {ngo.status === 'pending' && (
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => handleVerify(ngo.id, 'verified')}
                        className="flex-1 btn-success py-1.5 text-xs flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Verify & Authorize
                      </button>
                      <button
                        onClick={() => handleVerify(ngo.id, 'rejected')}
                        className="btn-secondary text-red-400 border-red-900/50 hover:bg-red-950/20 py-1.5 text-xs flex items-center justify-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" /> Reject Request
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Fraud Alerts / Risk reports */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-red-500" /> Fraud Scanning Report
          </h3>

          <div className="space-y-4">
            {fraudAlerts.length === 0 ? (
              <div className="p-6 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl text-xs">
                No compliance risk flags or fraudulent patterns detected. All systems secure.
              </div>
            ) : (
              fraudAlerts.map((alert, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-red-500/5 border border-red-500/20 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-200 text-sm">{alert.ngo_name}</span>
                    <span className={`text-[9px] px-2 py-0.5 rounded font-bold ${alert.risk_level === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}`}>
                      {alert.risk_level} RISK
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400 space-y-1">
                    <p><b>Funds Received:</b> ${alert.total_received.toLocaleString()}</p>
                    <p><b>Transparency Tracked:</b> ${alert.total_tracked.toLocaleString()}</p>
                  </div>

                  <div className="space-y-1.5 pt-1.5 border-t border-red-500/10">
                    <p className="text-[10px] font-semibold text-red-400 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Flagged Reasons:
                    </p>
                    <ul className="list-disc pl-3 text-[10px] text-slate-400 space-y-1">
                      {alert.reasons.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
