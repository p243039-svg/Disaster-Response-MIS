import { useState, useEffect } from 'react';
import API from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

const THRESHOLD = 10000;

const ExpensesTracker = ({ embedded = false }) => {
  const [expenses, setExpenses] = useState([]);
  const [disasters, setDisasters] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({ category: '', event: '', status: '', from: '', to: '' });
  const [form, setForm] = useState({ category: 'Operations', description: '', amount: '', paid_to: '', disaster_id: '', expense_date: new Date().toISOString().split('T')[0] });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [txnRes, disRes] = await Promise.all([API.get('/finance/transactions'), API.get('/finance/disasters')]);
      setExpenses(txnRes.data.filter(t => t.type === 'Expense'));
      setDisasters(disRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) return alert('Enter a valid amount.');
    try {
      const isLarge = Number(form.amount) > THRESHOLD;
      await API.post('/finance/transactions', {
        type: 'Expense',
        amount: form.amount,
        description: `[${form.category}] ${form.description} — Paid to: ${form.paid_to}`,
        disaster_id: form.disaster_id || null,
        status: isLarge ? 'Pending' : 'Approved',
      });
      if (isLarge) alert(`⚠️ Amount exceeds $${THRESHOLD.toLocaleString()}. Sent for admin approval.`);
      setShowForm(false);
      setForm({ category: 'Operations', description: '', amount: '', paid_to: '', disaster_id: '', expense_date: new Date().toISOString().split('T')[0] });
      fetchAll();
    } catch { alert('Failed to log expense'); }
  };

  const filtered = expenses.filter(e => {
    const desc = e.description || '';
    if (filters.category && !desc.includes(`[${filters.category}]`)) return false;
    if (filters.event && e.disaster_id != filters.event) return false;
    if (filters.status && e.status !== filters.status) return false;
    if (filters.from && new Date(e.created_at) < new Date(filters.from)) return false;
    if (filters.to && new Date(e.created_at) > new Date(filters.to)) return false;
    return true;
  });

  const total = filtered.reduce((s, e) => s + Number(e.amount), 0);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
        <div className="w-10 h-10 border-4 border-white/5 border-t-red-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] animate-pulse">Syncing Expenditure Ledger...</p>
      </div>
    );
  }

  return (
    <div className={`space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 ${embedded ? '' : 'py-6'}`}>
      
      {!embedded && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white border border-white/5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-red-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
          <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">receipt_long</span>
          
          <div className="relative z-10">
            <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest mb-1">Financial Operations</p>
            <h1 className="text-3xl font-black tracking-tight uppercase">Expenses Tracker</h1>
            <p className="text-slate-400 font-medium mt-1 text-lg">Monitor & log all operational expenditures</p>
          </div>
          
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-black tracking-widest uppercase text-xs rounded-xl transition-all shadow-lg hover:-translate-y-0.5 mt-6 md:mt-0 relative z-10">
            <span className="material-symbols-outlined text-[20px]">add</span> LOG EXPENSE
          </button>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-slate-50 p-6 border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight flex items-center gap-2">
                 <span className="material-symbols-outlined text-red-500">post_add</span>
                 Log New Expense
              </h3>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 transition-colors">
                 <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                <span className="material-symbols-outlined text-amber-500 mt-0.5">warning</span>
                <p className="text-sm text-amber-800 font-medium leading-relaxed">
                  Expenses over <strong className="font-black">${THRESHOLD.toLocaleString()}</strong> will automatically require Admin approval before processing.
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Category *</label>
                  <select required className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 transition-all" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                    <option>Procurement</option><option>Operations</option><option>Logistics</option><option>Salary</option><option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Amount ($) *</label>
                  <div className="relative">
                     <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                     <input type="number" min="1" required className="w-full border border-slate-200 bg-slate-50 p-3.5 pl-8 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 transition-all" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
                  </div>
                </div>
              </div>
              
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Description *</label>
                <textarea required className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-medium text-slate-700 h-24 resize-none focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 transition-all placeholder:text-slate-400" placeholder="Detail the operational need..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Paid To *</label>
                  <input required placeholder="Vendor / Recipient" className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 transition-all placeholder:text-slate-400" value={form.paid_to} onChange={e => setForm({...form, paid_to: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Linked Event</label>
                  <select className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 transition-all" value={form.disaster_id} onChange={e => setForm({...form, disaster_id: e.target.value})}>
                    <option value="">-- None (General) --</option>
                    {disasters.map(d => <option key={d.disaster_id} value={d.disaster_id}>{d.name}</option>)}
                  </select>
                </div>
              </div>
              
              <div className="flex gap-4 justify-end pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 bg-white border border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all">Cancel</button>
                <button type="submit" className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-red-600/20 hover:shadow-red-600/40 hover:-translate-y-0.5">SAVE EXPENSE</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 grid grid-cols-2 md:grid-cols-5 gap-6">
        {[
          { label: 'Category', key: 'category', options: ['', 'Procurement', 'Operations', 'Logistics', 'Salary', 'Other'] },
          { label: 'Status', key: 'status', options: ['', 'Approved', 'Pending'] },
        ].map(f => (
          <div key={f.key}>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">{f.label}</label>
            <select className="w-full border border-slate-200 bg-slate-50 p-3 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all" value={filters[f.key]} onChange={e => setFilters({...filters, [f.key]: e.target.value})}>
              {f.options.map(o => <option key={o} value={o}>{o || `All ${f.label}s`}</option>)}
            </select>
          </div>
        ))}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Event</label>
          <select className="w-full border border-slate-200 bg-slate-50 p-3 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all" value={filters.event} onChange={e => setFilters({...filters, event: e.target.value})}>
            <option value="">All Events</option>
            {disasters.map(d => <option key={d.disaster_id} value={d.disaster_id}>{d.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">From</label>
          <input type="date" className="w-full border border-slate-200 bg-slate-50 p-3 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all" value={filters.from} onChange={e => setFilters({...filters, from: e.target.value})} />
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">To</label>
          <input type="date" className="w-full border border-slate-200 bg-slate-50 p-3 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all" value={filters.to} onChange={e => setFilters({...filters, to: e.target.value})} />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {['Category', 'Description', 'Amount', 'Linked Event', 'Date', 'Status'].map(h => (
                  <th key={h} className="py-4 px-6 text-[11px] font-bold uppercase tracking-widest text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map(e => {
                const parts = (e.description || '').match(/^\[(.+?)\]\s*(.*)/);
                const cat = parts ? parts[1] : 'Other';
                const desc = parts ? parts[2] : e.description;
                return (
                  <tr key={e.txn_id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <span className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full bg-slate-100 text-slate-600 border border-slate-200">{cat}</span>
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-700 font-medium max-w-[250px] truncate" title={desc}>{desc}</td>
                    <td className="py-4 px-6 font-black text-red-600">{formatCurrency(e.amount)}</td>
                    <td className="py-4 px-6 text-sm text-slate-500 italic">{e.disaster_name || '—'}</td>
                    <td className="py-4 px-6 text-sm text-slate-500 font-medium">{new Date(e.created_at).toLocaleDateString([], { dateStyle: 'medium' })}</td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full border flex items-center gap-1 w-fit ${e.status === 'Approved' || !e.status ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                        {e.status === 'Approved' || !e.status ? <span className="material-symbols-outlined text-[14px]">check_circle</span> : <span className="material-symbols-outlined text-[14px]">schedule</span>}
                        {e.status || 'Approved'}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                 <tr>
                    <td colSpan="6" className="py-16 text-center">
                       <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                          <span className="material-symbols-outlined text-[32px] text-slate-300">receipt_long</span>
                       </div>
                       <p className="text-slate-500 font-medium">No expenses match the current filters.</p>
                    </td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-slate-50 p-6 border-t border-slate-200 flex justify-end items-center gap-4 mt-auto">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Total Filtered</span>
          <span className="text-2xl font-black text-red-600">{formatCurrency(total)}</span>
        </div>
      </div>
    </div>
  );
};
export default ExpensesTracker;
