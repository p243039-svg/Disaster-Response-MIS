import { useState, useEffect } from 'react';
import API from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

const PAGE_SIZE = 25;

const FinancialAuditTrail = () => {
  const [logs, setLogs] = useState([]);
  const [disasters, setDisasters] = useState([]);
  const [filters, setFilters] = useState({ type: '', from: '', to: '', event: '' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    API.get('/finance/disasters').then(r => setDisasters(r.data));
  }, []);

  const fetchData = async () => {
    try {
      const [txnRes, donRes] = await Promise.all([API.get('/finance/transactions'), API.get('/finance/donations')]);
      const txns = txnRes.data.map(t => ({ ...t, source: 'Transaction', display_type: t.type }));
      const dons = donRes.data.map(d => ({ txn_id: `D${d.donation_id}`, amount: d.amount, display_type: 'Donation', description: d.donor_name, disaster_name: d.disaster_name, created_at: d.donated_at, performed_by_name: d.donor_name, source: 'Donation' }));
      const all = [...txns, ...dons].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setLogs(all);
    } catch (err) { 
      console.error(err); 
    } finally {
      setLoading(false);
    }
  };

  const filtered = logs.filter(l => {
    if (filters.type && l.display_type !== filters.type) return false;
    if (filters.event && l.disaster_name !== filters.event) return false;
    if (filters.from && new Date(l.created_at) < new Date(filters.from)) return false;
    if (filters.to && new Date(l.created_at) > new Date(filters.to)) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const exportCSV = () => {
    const rows = [['ID', 'Type', 'Amount', 'Description', 'Event', 'Performed By', 'Timestamp']];
    filtered.forEach(l => rows.push([l.txn_id, l.display_type, l.amount, l.description || '', l.disaster_name || '', l.performed_by_name || '', new Date(l.created_at).toLocaleString()]));
    const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'audit_trail.csv'; a.click();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium animate-pulse">Loading Ledger...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">history_edu</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-1">Compliance & Oversight</p>
          <h1 className="text-3xl font-black tracking-tight">Financial Audit Trail</h1>
          <p className="text-slate-400 font-medium mt-1 text-lg">Immutable ledger of all financial transactions</p>
        </div>
        
        <button onClick={exportCSV} className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all backdrop-blur-sm hover:-translate-y-0.5 mt-6 md:mt-0 relative z-10 shadow-lg">
          <span className="material-symbols-outlined text-[20px]">download</span> EXPORT CSV
        </button>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
        <span className="material-symbols-outlined text-amber-500 ml-2">lock</span>
        <span className="text-amber-800 text-sm font-medium">This is a read-only audit trail. No edits, insertions, or deletions are permitted under system compliance rules.</span>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Transaction Type</label>
          <select className="w-full border border-slate-200 bg-slate-50 p-3 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all cursor-pointer" value={filters.type} onChange={e => { setFilters({...filters, type: e.target.value}); setPage(1); }}>
            <option value="">All Types</option><option>Expense</option><option>Donation</option>
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Linked Event Context</label>
          <select className="w-full border border-slate-200 bg-slate-50 p-3 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all cursor-pointer" value={filters.event} onChange={e => { setFilters({...filters, event: e.target.value}); setPage(1); }}>
            <option value="">All Events</option>
            {disasters.map(d => <option key={d.disaster_id}>{d.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">From Date</label>
          <input type="date" className="w-full border border-slate-200 bg-slate-50 p-3 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all" value={filters.from} onChange={e => { setFilters({...filters, from: e.target.value}); setPage(1); }} />
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">To Date</label>
          <input type="date" className="w-full border border-slate-200 bg-slate-50 p-3 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all" value={filters.to} onChange={e => { setFilters({...filters, to: e.target.value}); setPage(1); }} />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">{filtered.length} records found</span>
          <span className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs text-slate-600 font-black shadow-sm">Page {page} of {totalPages}</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white border-b border-slate-200">
                {['Txn ID', 'Type', 'Amount', 'Description', 'Linked Event', 'Performed By', 'Timestamp'].map(h => (
                  <th key={h} className="py-4 px-6 text-[11px] font-bold uppercase tracking-widest text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {paged.map(l => (
                <tr key={l.txn_id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 text-[11px] font-black tracking-widest text-slate-400">#{l.txn_id}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border flex items-center gap-1 w-fit ${l.display_type === 'Donation' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                       <span className="material-symbols-outlined text-[12px]">{l.display_type === 'Donation' ? 'south_west' : 'north_east'}</span>
                       {l.display_type}
                    </span>
                  </td>
                  <td className={`py-4 px-6 font-black ${l.display_type === 'Donation' ? 'text-emerald-600' : 'text-red-600'}`}>
                     {l.display_type === 'Donation' ? '+' : '-'}{formatCurrency(l.amount)}
                  </td>
                  <td className="py-4 px-6 text-sm text-slate-600 font-medium max-w-[180px] truncate" title={l.description}>{l.description || '—'}</td>
                  <td className="py-4 px-6 text-sm text-slate-500 italic">{l.disaster_name || '—'}</td>
                  <td className="py-4 px-6 text-sm font-bold text-slate-700">{l.performed_by_name || '—'}</td>
                  <td className="py-4 px-6 text-xs text-slate-500 font-medium whitespace-nowrap">{new Date(l.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</td>
                </tr>
              ))}
              {paged.length === 0 && (
                 <tr>
                    <td colSpan="7" className="py-16 text-center">
                       <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                          <span className="material-symbols-outlined text-[32px] text-slate-300">history_edu</span>
                       </div>
                       <p className="text-slate-500 font-medium">No audit records found.</p>
                    </td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {totalPages > 1 && (
           <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-between items-center mt-auto">
             <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1} className="bg-white border border-slate-200 shadow-sm px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">chevron_left</span> PREV
             </button>
             <span className="text-xs font-bold text-slate-500">
                Showing <strong className="text-slate-800">{(page-1)*PAGE_SIZE+1}</strong>–<strong className="text-slate-800">{Math.min(page*PAGE_SIZE, filtered.length)}</strong> of <strong className="text-slate-800">{filtered.length}</strong>
             </span>
             <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page === totalPages} className="bg-white border border-slate-200 shadow-sm px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors flex items-center gap-1">
                NEXT <span className="material-symbols-outlined text-[16px]">chevron_right</span>
             </button>
           </div>
        )}
      </div>
    </div>
  );
};
export default FinancialAuditTrail;
