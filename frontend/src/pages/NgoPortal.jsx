import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Building, LayoutDashboard, Heart, Package, Users, Calendar, 
  Plus, ClipboardList, Check, X, AlertCircle, ShoppingCart 
} from 'lucide-react';

export default function NgoPortal() {
  const { user } = useAuth();
  const [ngos, setNgos] = useState([]);
  const [activeNgo, setActiveNgo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, transparency, inventory, volunteers, events

  // Registration Form State
  const [regName, setRegName] = useState('');
  const [regDescription, setRegDescription] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regWebsite, setRegWebsite] = useState('');
  const [regNumber, setRegNumber] = useState('');

  // Analytics State
  const [analytics, setAnalytics] = useState({
    ngo_name: '',
    total_funds_received: 0,
    total_volunteer_registrations: 0,
    total_volunteer_hours: 0,
    total_events_hosted: 0,
    inventory_alerts: [],
    category_breakdown: {}
  });

  // Data Lists State
  const [donations, setDonations] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [volRegistrations, setVolRegistrations] = useState([]);
  const [events, setEvents] = useState([]);

  // Spending Form State
  const [showSpendModal, setShowSpendModal] = useState(false);
  const [spendDonation, setSpendDonation] = useState(null);
  const [spendCategory, setSpendCategory] = useState('food');
  const [spendAmount, setSpendAmount] = useState('');
  const [spendStatus, setSpendStatus] = useState('spent');
  const [spendDescription, setSpendDescription] = useState('');

  // Inventory Form State
  const [invName, setInvName] = useState('');
  const [invCategory, setInvCategory] = useState('food');
  const [invQty, setInvQty] = useState('');
  const [invUnit, setInvUnit] = useState('kg');
  const [invReorder, setInvReorder] = useState('10');

  // Volunteer Opening Form State
  const [oppTitle, setOppTitle] = useState('');
  const [oppDesc, setOppDesc] = useState('');
  const [oppLocation, setOppLocation] = useState('');
  const [oppDateTime, setOppDateTime] = useState('');
  const [oppHours, setOppHours] = useState('2');
  const [oppSlots, setOppSlots] = useState('10');

  // Volunteer Attendance Update State
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [targetReg, setTargetReg] = useState(null);
  const [attStatus, setAttStatus] = useState('attended');
  const [attHours, setAttHours] = useState('');
  const [attFeedback, setAttFeedback] = useState('');

  // Event Form State
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventStart, setEventStart] = useState('');
  const [eventEnd, setEventEnd] = useState('');

  useEffect(() => {
    fetchMyNGOs();
  }, []);

  const fetchMyNGOs = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/admin/ngos/my');
      setNgos(res.data);
      if (res.data.length > 0) {
        setActiveNgo(res.data[0]);
        loadNgoDetails(res.data[0].id);
      }
    } catch (err) {
      console.error("Failed to load user NGOs", err);
    } finally {
      setLoading(false);
    }
  };

  const loadNgoDetails = async (ngoId) => {
    try {
      // 1. Fetch Analytics
      const analRes = await axios.get(`/analytics/ngo/${ngoId}`);
      setAnalytics(analRes.data);

      // 2. Fetch Donations
      const donRes = await axios.get(`/donations/ngo/${ngoId}`);
      setDonations(donRes.data);

      // 3. Fetch Inventory
      const invRes = await axios.get(`/inventory/ngo/${ngoId}`);
      setInventory(invRes.data);

      // 4. Fetch Volunteer Openings
      const oppRes = await axios.get('/volunteers/opportunities');
      setOpportunities(oppRes.data.filter(o => o.ngo_id === ngoId));

      // 5. Fetch Volunteer Registrations
      const volRegRes = await axios.get(`/volunteers/ngo-registrations/${ngoId}`);
      setVolRegistrations(volRegRes.data);

      // 6. Fetch Events
      const evRes = await axios.get('/events/');
      setEvents(evRes.data.filter(e => e.ngo_id === ngoId));

    } catch (err) {
      console.error("Error loading NGO workspace details", err);
    }
  };

  // NGO Registration Submit
  const handleRegisterNgoSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.post('/admin/ngos/register', {
        name: regName,
        description: regDescription,
        address: regAddress,
        contact_email: regEmail,
        contact_phone: regPhone,
        website: regWebsite || null,
        registration_number: regNumber
      });
      alert("NGO Registration Submitted successfully! Administrator review is required before verified status is granted.");
      setNgos([res.data]);
      setActiveNgo(res.data);
      loadNgoDetails(res.data.id);
    } catch (err) {
      alert(err.response?.data?.detail || "NGO registration failed");
    } finally {
      setLoading(false);
    }
  };

  // Spend allocation Submit
  const handleSpendSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/reports/tracker', {
        donation_id: spendDonation.id,
        allocated_to: spendCategory,
        amount: parseFloat(spendAmount),
        status: spendStatus,
        description: spendDescription
      });
      alert("Expense logged successfully inside the Transparency Tracker.");
      setShowSpendModal(false);
      setSpendDescription('');
      setSpendAmount('');
      loadNgoDetails(activeNgo.id);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to log spend allocation");
    }
  };

  // Add Inventory Submit
  const handleInventorySubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/inventory/', {
        ngo_id: activeNgo.id,
        item_name: invName,
        category: invCategory,
        quantity: parseFloat(invQty),
        unit: invUnit,
        reorder_level: parseFloat(invReorder)
      });
      alert("Inventory item registered successfully.");
      setInvName('');
      setInvQty('');
      loadNgoDetails(activeNgo.id);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to create inventory item");
    }
  };

  const handleUpdateStock = async (itemId, newQty) => {
    try {
      await axios.put(`/inventory/${itemId}`, { quantity: parseFloat(newQty) });
      loadNgoDetails(activeNgo.id);
    } catch (err) {
      alert("Stock update failed.");
    }
  };

  // Create Volunteer opening Submit
  const handleOpportunitySubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/volunteers/opportunities', {
        ngo_id: activeNgo.id,
        title: oppTitle,
        description: oppDesc,
        location: oppLocation,
        date_time: new Date(oppDateTime).toISOString(),
        hours_required: parseInt(oppHours),
        slots_available: parseInt(oppSlots)
      });
      alert("Volunteer opening published.");
      setOppTitle('');
      setOppDesc('');
      setOppLocation('');
      setOppDateTime('');
      loadNgoDetails(activeNgo.id);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to post opportunity");
    }
  };

  // Update volunteer attendance
  const handleAttendanceOpen = (reg) => {
    setTargetReg(reg);
    setAttHours(reg.opportunity?.hours_required || '2');
    setAttStatus('attended');
    setShowAttendanceModal(true);
  };

  const handleAttendanceSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/volunteers/registrations/${targetReg.id}`, {
        status: attStatus,
        hours_logged: attStatus === 'attended' ? parseInt(attHours) : 0,
        feedback: attFeedback || null
      });
      alert("Volunteer participation record updated.");
      setShowAttendanceModal(false);
      setAttFeedback('');
      loadNgoDetails(activeNgo.id);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to update attendance");
    }
  };

  // Create Event Submit
  const handleEventSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/events/', {
        ngo_id: activeNgo.id,
        title: eventTitle,
        description: eventDesc,
        location: eventLocation,
        start_time: new Date(eventStart).toISOString(),
        end_time: new Date(eventEnd).toISOString()
      });
      alert("Community event scheduled successfully.");
      setEventTitle('');
      setEventDesc('');
      setEventLocation('');
      setEventStart('');
      setEventEnd('');
      loadNgoDetails(activeNgo.id);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to schedule event");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-slate-400 font-medium">Loading NGO Workspace...</p>
      </div>
    );
  }

  // Case 1: user doesn't have a registered NGO
  if (ngos.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-10 px-4">
        <div className="glass-panel p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-primary-500/10 rounded-full flex items-center justify-center text-primary-500 mx-auto">
              <Building className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-white">Register Your NGO</h2>
            <p className="text-sm text-slate-400">Join our transparent management network to raise funds, coordinate events, and engage volunteers.</p>
          </div>

          <form onSubmit={handleRegisterNgoSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">NGO Legal Name</label>
                <input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Red Cross Initiative" className="w-full glass-input" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Govt Registration Number</label>
                <input type="text" required value={regNumber} onChange={(e) => setRegNumber(e.target.value)} placeholder="REG-12345-US" className="w-full glass-input" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">Operational Mission Description</label>
              <textarea required value={regDescription} onChange={(e) => setRegDescription(e.target.value)} placeholder="Describe the core cause and community reach..." className="w-full glass-input h-24" />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">Physical HQ Address</label>
              <input type="text" required value={regAddress} onChange={(e) => setRegAddress(e.target.value)} placeholder="456 Cause Blvd, NY" className="w-full glass-input" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Contact Email</label>
                <input type="email" required value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="info@myngo.org" className="w-full glass-input" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Contact Phone</label>
                <input type="text" required value={regPhone} onChange={(e) => setRegPhone(e.target.value)} placeholder="+1 555 123 456" className="w-full glass-input" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">Website URL (Optional)</label>
              <input type="url" value={regWebsite} onChange={(e) => setRegWebsite(e.target.value)} placeholder="https://myngo.org" className="w-full glass-input" />
            </div>

            <button type="submit" className="w-full btn-primary py-3">Submit Registration Request</button>
          </form>
        </div>
      </div>
    );
  }

  // Case 2: NGO Registered but Pending verification
  if (activeNgo.status === 'pending') {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4">
        <div className="glass-panel p-8 text-center space-y-6">
          <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center text-amber-500 mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-white">NGO Under Admin Review</h3>
            <p className="text-slate-400">Your organization <b>{activeNgo.name}</b> (Reg: {activeNgo.registration_number}) has been registered.</p>
            <p className="text-sm text-slate-500">For security and fraud-prevention, campaigns cannot accept donations until verified. The admin team will review your credentials shortly.</p>
          </div>
        </div>
      </div>
    );
  }

  // Case 3: NGO Verified: Render Full Management Dashboard
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* NGO Header */}
      <div className="glass-panel p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-white">{activeNgo.name}</h2>
            <span className="badge-verified">Verified</span>
          </div>
          <p className="text-slate-400 text-sm">Dashboard for NGO staff and managers.</p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-slate-950/60 p-1.5 rounded-xl border border-slate-800 flex-wrap gap-1">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'transparency', label: 'Spend Allocation', icon: Heart },
            { id: 'inventory', label: 'Inventory', icon: Package },
            { id: 'volunteers', label: 'Volunteers', icon: Users },
            { id: 'events', label: 'Events', icon: Calendar }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === tab.id ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'}`}
              >
                <Icon className="w-4 h-4" /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* RENDER ACTIVE TAB VIEW */}

      {/* Tab: Dashboard */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="glass-panel p-6 space-y-1">
              <p className="text-xs text-slate-400">Total Funds Received</p>
              <p className="text-2xl font-bold text-white">${analytics.total_funds_received.toLocaleString()}</p>
            </div>
            <div className="glass-panel p-6 space-y-1">
              <p className="text-xs text-slate-400">Volunteer Enlistments</p>
              <p className="text-2xl font-bold text-white">{analytics.total_volunteer_registrations}</p>
            </div>
            <div className="glass-panel p-6 space-y-1">
              <p className="text-xs text-slate-400">Total Service Hours</p>
              <p className="text-2xl font-bold text-white">{analytics.total_volunteer_hours} hrs</p>
            </div>
            <div className="glass-panel p-6 space-y-1">
              <p className="text-xs text-slate-400">Events Scheduled</p>
              <p className="text-2xl font-bold text-white">{analytics.total_events_hosted}</p>
            </div>
          </div>

          {/* Low Stock Alerts & Category breakdown */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Low Inventory Stock alerts */}
            <div className="glass-panel p-6 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-amber-500" /> Inventory Safety Warnings
              </h3>
              
              {analytics.inventory_alerts.length === 0 ? (
                <p className="text-sm text-slate-500 italic">All supply logs exceed reorder thresholds.</p>
              ) : (
                <div className="space-y-3">
                  {analytics.inventory_alerts.map(item => (
                    <div key={item.id} className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex justify-between items-center text-xs">
                      <div>
                        <p className="font-semibold text-amber-400">{item.item_name} ({item.category.toUpperCase()})</p>
                        <p className="text-slate-400">Stock: {item.quantity} {item.unit} | Alert Level: {item.reorder_level} {item.unit}</p>
                      </div>
                      <span className="bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded text-[10px] font-bold">REORDER</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Campaign Category allocations */}
            <div className="glass-panel p-6 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Heart className="w-5 h-5 text-emerald-500" /> Funds Category Breakdown
              </h3>
              <div className="space-y-3">
                {Object.entries(analytics.category_breakdown).map(([cat, amount]) => {
                  const pct = Math.min(100, Math.round((amount / (analytics.total_funds_received || 1)) * 100)) || 0;
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-400">
                        <span className="uppercase">{cat}</span>
                        <span>${amount.toLocaleString()} ({pct}%)</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-1.5">
                        <div className="bg-primary-500 h-1.5 rounded-full" style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Transparency Spend Allocation */}
      {activeTab === 'transparency' && (
        <div className="glass-panel p-6 space-y-6 animate-fadeIn">
          <div>
            <h3 className="text-xl font-bold text-white">Donation Allocations (Transparency Audit)</h3>
            <p className="text-xs text-slate-400">Publish spending logs for completed donations so donors can trace their impact.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-semibold">
                  <th className="py-3 px-2">Ref Reference</th>
                  <th className="py-3 px-2">Date</th>
                  <th className="py-3 px-2">Cause Category</th>
                  <th className="py-3 px-2">Amount</th>
                  <th className="py-3 px-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {donations.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-500">No donations received yet.</td>
                  </tr>
                ) : (
                  donations.map(don => (
                    <tr key={don.id} className="hover:bg-slate-900/10">
                      <td className="py-4 px-2 font-mono text-xs">{don.transaction_reference}</td>
                      <td className="py-4 px-2 text-xs text-slate-400">{new Date(don.created_at).toLocaleDateString()}</td>
                      <td className="py-4 px-2 uppercase text-xs font-medium text-primary-400">{don.category}</td>
                      <td className="py-4 px-2 font-bold text-white">${don.amount.toFixed(2)}</td>
                      <td className="py-4 px-2 text-right">
                        <button
                          onClick={() => {
                            setSpendDonation(don);
                            setSpendAmount(don.amount.toString());
                            setSpendCategory(don.category);
                            setShowSpendModal(true);
                          }}
                          className="btn-primary py-1 px-3 text-xs"
                        >
                          Log Spent Expense
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Inventory Manager */}
      {activeTab === 'inventory' && (
        <div className="grid md:grid-cols-3 gap-8 animate-fadeIn">
          {/* Add Supply */}
          <div className="glass-panel p-6 space-y-4 h-fit">
            <h3 className="text-lg font-bold text-white flex items-center gap-1.5"><Plus className="w-5 h-5 text-emerald-500" /> Log Supply Item</h3>
            <form onSubmit={handleInventorySubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Item Name</label>
                <input type="text" required value={invName} onChange={(e) => setInvName(e.target.value)} placeholder="Basmati Rice" className="w-full glass-input text-sm" />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Item Category</label>
                <select value={invCategory} onChange={(e) => setInvCategory(e.target.value)} className="w-full glass-select text-sm">
                  <option value="food">Food Items</option>
                  <option value="books">Books & Stationery</option>
                  <option value="clothes">Clothes & Blankets</option>
                  <option value="medical_supplies">Medical Supplies</option>
                  <option value="other">Other Resources</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Quantity</label>
                  <input type="number" step="any" required value={invQty} onChange={(e) => setInvQty(e.target.value)} placeholder="150" className="w-full glass-input text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Unit</label>
                  <input type="text" required value={invUnit} onChange={(e) => setInvUnit(e.target.value)} placeholder="kg / boxes" className="w-full glass-input text-sm" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Reorder Level Threshold</label>
                <input type="number" step="any" required value={invReorder} onChange={(e) => setInvReorder(e.target.value)} placeholder="10" className="w-full glass-input text-sm" />
              </div>

              <button type="submit" className="w-full btn-success py-2.5 text-sm">Save Supply Log</button>
            </form>
          </div>

          {/* Supply List */}
          <div className="md:col-span-2 glass-panel p-6 space-y-6">
            <h3 className="text-lg font-bold text-white">Registered Resources</h3>
            <div className="space-y-3">
              {inventory.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">No inventory supplies logged. Fill out the left panel form.</p>
              ) : (
                inventory.map(item => (
                  <div key={item.id} className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold text-slate-200">{item.item_name}</h4>
                      <p className="text-xs text-slate-500 uppercase">{item.category.replace('_', ' ')} | Alert Level: {item.reorder_level} {item.unit}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className={`text-sm font-bold ${item.quantity <= item.reorder_level ? 'text-amber-500' : 'text-slate-300'}`}>{item.quantity}</span>
                        <span className="text-xs text-slate-500 font-medium ml-1">{item.unit}</span>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => handleUpdateStock(item.id, item.quantity + 10)} className="bg-slate-800 text-slate-300 border border-slate-700 w-8 h-8 rounded-lg hover:text-white flex items-center justify-center font-bold text-xs" title="Add 10">+10</button>
                        <button onClick={() => handleUpdateStock(item.id, Math.max(0, item.quantity - 10))} className="bg-slate-800 text-slate-300 border border-slate-700 w-8 h-8 rounded-lg hover:text-white flex items-center justify-center font-bold text-xs" title="Deduct 10">-10</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Volunteers Coordinator */}
      {activeTab === 'volunteers' && (
        <div className="grid md:grid-cols-3 gap-8 animate-fadeIn">
          {/* Create Opportunity Opening */}
          <div className="glass-panel p-6 space-y-4 h-fit">
            <h3 className="text-lg font-bold text-white flex items-center gap-1.5"><Plus className="w-5 h-5 text-emerald-500" /> Create Opening</h3>
            <form onSubmit={createOpportunity} className="space-y-4">
              {/* Form is handled via standard trigger and fields: we hook to handleOpportunitySubmit */}
            </form>
            <form onSubmit={handleOpportunitySubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Opportunity Title</label>
                <input type="text" required value={oppTitle} onChange={(e) => setOppTitle(e.target.value)} placeholder="Food Box Packing Coordinator" className="w-full glass-input text-sm" />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Brief Responsibilities Description</label>
                <textarea required value={oppDesc} onChange={(e) => setOppDesc(e.target.value)} placeholder="Volunteers will pack boxes containing vegetables and grains..." className="w-full glass-input text-sm h-20" />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Location Address</label>
                <input type="text" required value={oppLocation} onChange={(e) => setOppLocation(e.target.value)} placeholder="Main Warehouse Room B" className="w-full glass-input text-sm" />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Event Date & Time</label>
                <input type="datetime-local" required value={oppDateTime} onChange={(e) => setOppDateTime(e.target.value)} className="w-full glass-input text-sm text-slate-400" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Hours Expected</label>
                  <input type="number" required value={oppHours} onChange={(e) => setOppHours(e.target.value)} className="w-full glass-input text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Slots Available</label>
                  <input type="number" required value={oppSlots} onChange={(e) => setOppSlots(e.target.value)} className="w-full glass-input text-sm" />
                </div>
              </div>

              <button type="submit" className="w-full btn-success py-2.5 text-sm">Publish Opening</button>
            </form>
          </div>

          {/* Volunteer Sign-ups Tracking */}
          <div className="md:col-span-2 space-y-6">
            {/* Openings list */}
            <div className="glass-panel p-6 space-y-4">
              <h3 className="text-lg font-bold text-white">Active Postings</h3>
              <div className="space-y-2">
                {opportunities.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No openings listed yet.</p>
                ) : (
                  opportunities.map(opp => (
                    <div key={opp.id} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-xs flex justify-between items-center">
                      <div>
                        <h4 className="font-semibold text-slate-200">{opp.title}</h4>
                        <p className="text-slate-500">📅 {new Date(opp.date_time).toLocaleDateString()} | Slots Remaining: {opp.slots_available}</p>
                      </div>
                      <span className="bg-primary-500/10 text-primary-400 px-2 py-0.5 rounded font-medium border border-primary-500/20 text-[10px]">{opp.hours_required} HRS</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Registrations List / Log attendance */}
            <div className="glass-panel p-6 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-1.5"><ClipboardList className="w-5 h-5 text-emerald-500" /> Attendance Logging</h3>
              
              {volRegistrations.length === 0 ? (
                <p className="text-xs text-slate-500 italic text-center py-4">No volunteers registered for your scheduled opportunities yet.</p>
              ) : (
                <div className="space-y-3">
                  {volRegistrations.map(reg => (
                    <div key={reg.id} className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-semibold text-slate-200">{reg.user?.full_name} ({reg.user?.email})</p>
                        <p className="text-slate-400">Role: <span className="font-medium text-primary-400">{reg.opportunity?.title}</span></p>
                        <p className="text-slate-500">Status: <span className="font-semibold text-slate-300 uppercase">{reg.status}</span></p>
                      </div>
                      
                      {reg.status === 'registered' ? (
                        <button
                          onClick={() => handleAttendanceOpen(reg)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-1.5 px-3 rounded-lg border border-emerald-500 text-[11px]"
                        >
                          Mark Participation
                        </button>
                      ) : (
                        <div className="text-right">
                          <p className="font-bold text-emerald-400">{reg.hours_logged} Hours logged</p>
                          <p className="text-[10px] text-slate-500 italic">Checked</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Event Planner */}
      {activeTab === 'events' && (
        <div className="grid md:grid-cols-3 gap-8 animate-fadeIn">
          {/* Create Event Form */}
          <div className="glass-panel p-6 space-y-4 h-fit">
            <h3 className="text-lg font-bold text-white flex items-center gap-1.5"><Plus className="w-5 h-5 text-emerald-500" /> Schedule Event</h3>
            <form onSubmit={handleEventSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Event Title</label>
                <input type="text" required value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} placeholder="Annual Charity Run" className="w-full glass-input text-sm" />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Event Agenda Description</label>
                <textarea required value={eventDesc} onChange={(e) => setEventDesc(e.target.value)} placeholder="Join us for a fundraising drive and community lunch..." className="w-full glass-input text-sm h-20" />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Venue Location</label>
                <input type="text" required value={eventLocation} onChange={(e) => setEventLocation(e.target.value)} placeholder="Central Park East Gate" className="w-full glass-input text-sm" />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Start Date & Time</label>
                <input type="datetime-local" required value={eventStart} onChange={(e) => setEventStart(e.target.value)} className="w-full glass-input text-sm text-slate-400" />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">End Date & Time</label>
                <input type="datetime-local" required value={eventEnd} onChange={(e) => setEventEnd(e.target.value)} className="w-full glass-input text-sm text-slate-400" />
              </div>

              <button type="submit" className="w-full btn-success py-2.5 text-sm">Schedule Event</button>
            </form>
          </div>

          {/* Events list */}
          <div className="md:col-span-2 glass-panel p-6 space-y-6">
            <h3 className="text-lg font-bold text-white">Scheduled Events</h3>
            <div className="space-y-4">
              {events.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">No community events scheduled. Fill out the form on the left.</p>
              ) : (
                events.map(ev => (
                  <div key={ev.id} className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 flex justify-between items-center text-xs">
                    <div className="space-y-1.5">
                      <h4 className="font-semibold text-slate-200 text-sm">{ev.title}</h4>
                      <p className="text-slate-400">{ev.description}</p>
                      <p className="text-slate-500">📍 Venue: {ev.location} | Status: <span className="text-emerald-400 uppercase font-medium">{ev.status}</span></p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-medium text-slate-300">Start: {new Date(ev.start_time).toLocaleDateString()}</p>
                      <p className="text-slate-500">Time: {new Date(ev.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Spend Modal Overlay */}
      {showSpendModal && spendDonation && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSpendSubmit} className="glass-panel w-full max-w-md p-6 relative space-y-4">
            <button type="button" onClick={() => setShowSpendModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 font-bold">✕</button>
            
            <div className="text-center">
              <h3 className="text-xl font-bold text-white">Log Spent Expense</h3>
              <p className="text-xs text-slate-400">Map spending logs for Donation Ref: {spendDonation.transaction_reference}</p>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400">Cause Category</label>
              <select value={spendCategory} onChange={(e) => setSpendCategory(e.target.value)} className="w-full glass-select text-sm">
                <option value="food">Food Supplies</option>
                <option value="education">Education & Books</option>
                <option value="transport">Logistics & Transport</option>
                <option value="medicine">Medical supplies</option>
                <option value="general">General NGO Operations</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400">Spend Amount ($)</label>
              <input 
                type="number" 
                step="any" 
                required 
                max={spendDonation.amount}
                value={spendAmount} 
                onChange={(e) => setSpendAmount(e.target.value)} 
                className="w-full glass-input text-sm" 
              />
              <span className="text-[10px] text-slate-500">Max limit: ${spendDonation.amount.toFixed(2)}</span>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400">Status</label>
              <select value={spendStatus} onChange={(e) => setSpendStatus(e.target.value)} className="w-full glass-select text-sm">
                <option value="spent">Spent (Disbursed immediately)</option>
                <option value="allocated">Allocated (Reserved for program)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400">Spending Description (Audit Note)</label>
              <input type="text" required value={spendDescription} onChange={(e) => setSpendDescription(e.target.value)} placeholder="Purchased 50kg rice bags for local kitchen distribution" className="w-full glass-input text-sm" />
            </div>

            <button type="submit" className="w-full btn-primary py-2.5 text-sm">Log Expense</button>
          </form>
        </div>
      )}

      {/* Volunteer Attendance Modal Overlay */}
      {showAttendanceModal && targetReg && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleAttendanceSubmit} className="glass-panel w-full max-w-md p-6 relative space-y-4">
            <button type="button" onClick={() => setShowAttendanceModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 font-bold">✕</button>

            <div className="text-center">
              <h3 className="text-xl font-bold text-white">Log Volunteer Service</h3>
              <p className="text-xs text-slate-400">Updating registration details for volunteer {targetReg.user?.full_name}</p>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400">Service Outcome</label>
              <select value={attStatus} onChange={(e) => setAttStatus(e.target.value)} className="w-full glass-select text-sm">
                <option value="attended">Attended (Credit hours)</option>
                <option value="cancelled">Cancelled (No show)</option>
              </select>
            </div>

            {attStatus === 'attended' && (
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Service Hours Logged</label>
                <input type="number" required value={attHours} onChange={(e) => setAttHours(e.target.value)} className="w-full glass-input text-sm" />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs text-slate-400">Performance Feedback (Feedback Note)</label>
              <input type="text" value={attFeedback} onChange={(e) => setAttFeedback(e.target.value)} placeholder="Outstanding coordination during package packing" className="w-full glass-input text-sm" />
            </div>

            <button type="submit" className="w-full btn-primary py-2.5 text-sm">Save Service Record</button>
          </form>
        </div>
      )}
    </div>
  );
}
