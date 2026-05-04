import { useState, useEffect } from 'react';
import API from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

const DonationsTracker = ({ embedded = false }) => {
  const [donations, setDonations] = useState([]);
  const [disasters, setDisasters] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({ event: '', type: '', from: '', to: '' });
  const [form, setForm] = useState({ donor_name: '', organization_name: '', donor_type: 'Individual', amount: '', disaster_id: '', donated_at: new Date().toISOString().split('T')[0], notes: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [donRes, disRes] = await Promise.all([API.get('/finance/donations'), API.get('/finance/disasters')]);
      setDonations(donRes.data);
      setDisasters(disRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.donor_name || !form.amount || Number(form.amount) <= 0) return alert('Donor name and positive amount are required.');
    
    if (Number(form.amount) > 9999999999.99) {
      return alert('Amount exceeds the maximum allowable limit (9,999,999,999.99). Please enter a smaller amount.');
    }

    try {
      await API.post('/finance/donations', form);
      setShowForm(false);
      setForm({ donor_name: '', organization_name: '', donor_type: 'Individual', amount: '', disaster_id: '', donated_at: new Date().toISOString().split('T')[0], notes: '' });
      fetchAll();
    } catch (err) { 
      const msg = err.response?.data?.message || 'Failed to add donation';
      alert(`Error: ${msg}`); 
    }
  };

  const filtered = donations.filter(d => {
    if (filters.event && d.disaster_id != filters.event) return false;
    if (filters.type && d.donor_type !== filters.type) return false;
    if (filters.from && new Date(d.donated_at) < new Date(filters.from)) return false;
    if (filters.to && new Date(d.donated_at) > new Date(filters.to)) return false;
    return true;
  });

  const total = filtered.reduce((s, d) => s + Number(d.amount), 0);

  const exportCSV = () => {
    const rows = [['ID', 'Donor', 'Organization', 'Type', 'Amount', 'Event', 'Date']];
    filtered.forEach(d => rows.push([d.donation_id, d.donor_name, d.organization_name || '', d.donor_type, d.amount, d.disaster_name || '', new Date(d.donated_at).toLocaleDateString()]));
    const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'donations.csv'; a.click();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
        <div className="w-10 h-10 border-4 border-white/5 border-t-emerald-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] animate-pulse">Syncing Contributions...</p>
      </div>
    );
  }

  return (
    <div className={`space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 ${embedded ? '' : 'py-6'}`}>
      
      {!embedded && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
          <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">volunteer_activism</span>
          
          <div className="relative z-10">
            <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-1">Financial Operations</p>
            <h1 className="text-3xl font-black tracking-tight">Donations Tracker</h1>
            <p className="text-slate-400 font-medium mt-1 text-lg">Log & manage all incoming contributions</p>
          </div>
          
          <div className="flex gap-4 mt-6 md:mt-0 relative z-10">
            <button onClick={exportCSV} className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all backdrop-blur-sm hover:-translate-y-0.5">
              <span className="material-symbols-outlined text-[20px]">download</span> EXPORT CSV
            </button>
            <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-black tracking-widest uppercase text-xs rounded-xl transition-all shadow-lg hover:-translate-y-0.5">
              <span className="material-symbols-outlined text-[20px]">add</span> ADD DONATION
            </button>
          </div>
        </div>
      )}

      {/* Running Total Banner */}
      <div className="bg-gradient-to-r from-emerald-50 to-white border border-emerald-200 rounded-2xl p-6 flex items-center gap-6 shadow-sm">
        <div className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <span className="material-symbols-outlined text-[32px]">account_balance_wallet</span>
        </div>
        <div>
          <p className="text-[11px] font-black uppercase tracking-widest text-emerald-600 mb-1">Running Total (Filtered)</p>
          <p className="text-4xl font-black text-slate-800 tracking-tight">{formatCurrency(total)}</p>
        </div>
        <div className="ml-auto flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-emerald-100 shadow-sm text-sm font-bold text-emerald-700 uppercase tracking-widest">
          <span className="material-symbols-outlined text-emerald-500">receipt_long</span>
          {filtered.length} record{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Add Donation Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-slate-50 p-6 border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight flex items-center gap-2">
                 <span className="material-symbols-outlined text-emerald-500">volunteer_activism</span>
                 Record New Donation
              </h3>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 transition-colors">
                 <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Donor Name *</label>
                  <input required className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all placeholder:text-slate-400" placeholder="John Doe" value={form.donor_name} onChange={e => setForm({...form, donor_name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Organization</label>
                  <input className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all placeholder:text-slate-400" placeholder="Acme Corp (Optional)" value={form.organization_name} onChange={e => setForm({...form, organization_name: e.target.value})} />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Donor Type</label>
                  <select className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all" value={form.donor_type} onChange={e => setForm({...form, donor_type: e.target.value})}>
                    <option>Individual</option><option>Organization</option><option>Government</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Amount ($) *</label>
                  <div className="relative">
                     <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                     <input type="number" min="1" max="9999999999.99" step="any" required className="w-full border border-slate-200 bg-slate-50 p-3.5 pl-8 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Linked Disaster Event</label>
                  <select className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all" value={form.disaster_id} onChange={e => setForm({...form, disaster_id: e.target.value})}>
                    <option value="">-- None (General Fund) --</option>
                    {disasters.map(d => <option key={d.disaster_id} value={d.disaster_id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Date Received *</label>
                  <input type="date" required className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all" value={form.donated_at} onChange={e => setForm({...form, donated_at: e.target.value})} />
                </div>
              </div>
              
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Notes</label>
                <textarea className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-medium text-slate-700 h-24 resize-none focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all placeholder:text-slate-400" placeholder="Additional details..." value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
              </div>
              
              <div className="flex gap-4 justify-end pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 bg-white border border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all">Cancel</button>
                <button type="submit" className="px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 hover:-translate-y-0.5">SAVE DONATION</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Filter by Event</label>
          <select className="w-full border border-slate-200 bg-slate-50 p-3 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all" value={filters.event} onChange={e => setFilters({...filters, event: e.target.value})}>
            <option value="">All Events</option>
            {disasters.map(d => <option key={d.disaster_id} value={d.disaster_id}>{d.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Donor Type</label>
          <select className="w-full border border-slate-200 bg-slate-50 p-3 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all" value={filters.type} onChange={e => setFilters({...filters, type: e.target.value})}>
            <option value="">All Types</option><option>Individual</option><option>Organization</option><option>Government</option>
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">From Date</label>
          <input type="date" className="w-full border border-slate-200 bg-slate-50 p-3 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all" value={filters.from} onChange={e => setFilters({...filters, from: e.target.value})} />
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">To Date</label>
          <input type="date" className="w-full border border-slate-200 bg-slate-50 p-3 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all" value={filters.to} onChange={e => setFilters({...filters, to: e.target.value})} />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {['Donor', 'Organization', 'Type', 'Amount', 'Disaster Event', 'Date'].map(h => (
                  <th key={h} className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map(d => (
                <tr key={d.donation_id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 font-bold text-slate-800 text-sm">{d.donor_name}</td>
                  <td className="py-4 px-6 text-sm text-slate-600 font-medium">{d.organization_name || '—'}</td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full border flex items-center gap-1 w-fit ${d.donor_type === 'Government' ? 'bg-sky-50 text-sky-700 border-sky-100' : d.donor_type === 'Organization' ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                       <span className="material-symbols-outlined text-[12px]">{d.donor_type === 'Government' ? 'account_balance' : d.donor_type === 'Organization' ? 'business' : 'person'}</span>
                       {d.donor_type}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-black text-emerald-600">{formatCurrency(d.amount)}</td>
                  <td className="py-4 px-6 text-sm text-slate-500 italic">{d.disaster_name || '—'}</td>
                  <td className="py-4 px-6 text-sm text-slate-500 font-medium">{new Date(d.donated_at).toLocaleDateString([], { dateStyle: 'medium' })}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                 <tr>
                    <td colSpan="6" className="py-16 text-center">
                       <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                          <span className="material-symbols-outlined text-[32px] text-slate-300">volunteer_activism</span>
                       </div>
                       <p className="text-slate-500 font-medium">No donations match the current filters.</p>
                    </td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default DonationsTracker;
