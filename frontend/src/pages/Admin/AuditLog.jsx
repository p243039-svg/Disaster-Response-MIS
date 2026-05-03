import { useState, useEffect } from 'react';
import API from '../../services/api';

const AuditLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', action: '', from: '', to: '' });
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 20;

  useEffect(() => { fetchLogs(); }, [filters]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await API.get('/admin/audit', { params: filters });
      setLogs(res.data);
      setPage(0);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const exportToCSV = () => {
    const headers = ['User', 'Role', 'Action', 'Table', 'Record ID', 'Value', 'Timestamp'];
    const rows = logs.map(l => [
      l.user_name || 'System', l.role_name || 'N/A', l.action, l.table_name, l.record_id,
      l.new_value?.replace(/,/g, ';'), new Date(l.logged_at).toLocaleString()
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `AuditLogs_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  const paginated = logs.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(logs.length / PAGE_SIZE);

  const getActionColor = (action) => {
    if (action.includes('INSERT')) return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    if (action.includes('UPDATE')) return 'text-sky-600 bg-sky-50 border-sky-100';
    if (action.includes('DELETE')) return 'text-red-600 bg-red-50 border-red-100';
    if (action.includes('LOGIN')) return 'text-indigo-600 bg-indigo-50 border-indigo-100';
    return 'text-slate-600 bg-slate-50 border-slate-200';
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">policy</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-1">Compliance & Oversight</p>
          <h1 className="text-xl font-black tracking-tight">System Security Audit Trail</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Non-repudiable log of administrative & operational activities</p>
        </div>
        
        <button onClick={exportToCSV} className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold tracking-widest uppercase text-xs rounded-xl transition-all shadow-lg hover:-translate-y-0.5 mt-6 md:mt-0 relative z-10">
          <span className="material-symbols-outlined text-[20px]">download</span> EXPORT CSV
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm grid grid-cols-1 md:grid-cols-4 gap-6">
        <div>
          <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-2">Search Metadata</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400">search</span>
            <input type="text" className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all placeholder:text-slate-400"
               placeholder="User, Table, Content..." value={filters.search} onChange={e => setFilters({...filters, search: e.target.value})} />
          </div>
        </div>
        <div>
          <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-2">Activity Class</label>
          <select className="w-full px-6 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 uppercase tracking-widest outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all cursor-pointer"
             value={filters.action} onChange={e => setFilters({...filters, action: e.target.value})}>
             <option value="">All Actions</option><option value="INSERT">INSERT (Create)</option><option value="UPDATE">UPDATE (Edit)</option><option value="DELETE">DELETE (Remove)</option><option value="LOGIN">LOGIN (Access)</option><option value="APPROVE">APPROVE (Workflow)</option>
          </select>
        </div>
        <div>
          <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-2">Temporal Range (From)</label>
          <input type="date" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all"
             value={filters.from} onChange={e => setFilters({...filters, from: e.target.value})} />
        </div>
        <div>
          <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-2">Temporal Range (To)</label>
          <input type="date" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all"
             value={filters.to} onChange={e => setFilters({...filters, to: e.target.value})} />
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
               <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="py-4 px-6 text-[11px] text-slate-500 uppercase tracking-widest font-bold">User / Auth</th>
                  <th className="py-4 px-6 text-center text-[11px] text-slate-500 uppercase tracking-widest font-bold">Class</th>
                  <th className="py-4 px-6 text-[11px] text-slate-500 uppercase tracking-widest font-bold">Target Context</th>
                  <th className="py-4 px-6 text-[11px] text-slate-500 uppercase tracking-widest font-bold">Modification Summary</th>
                  <th className="py-4 px-6 text-right text-[11px] text-slate-500 uppercase tracking-widest font-bold">Timestamp</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
               {loading ? (
                 <tr><td colSpan={5} className="py-20"><div className="flex justify-center"><div className="w-8 h-8 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin"></div></div></td></tr>
               ) : paginated.map(l => (
                 <tr key={l.audit_id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-6">
                       <div className="text-sm font-bold text-slate-800">{l.user_name || 'SYSTEM_DAEMON'}</div>
                       <div className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-0.5">{l.role_name || 'KERNEL'}</div>
                    </td>
                    <td className="py-4 px-6 text-center">
                       <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border flex w-fit mx-auto ${getActionColor(l.action)}`}>
                          {l.action}
                       </span>
                    </td>
                    <td className="py-4 px-6">
                       <div className="text-xs font-bold text-slate-600 uppercase tracking-wider">{l.table_name}</div>
                       <div className="text-[10px] font-mono text-slate-400 mt-0.5">UID #{l.record_id}</div>
                    </td>
                    <td className="py-4 px-6">
                       <p className="text-sm text-slate-700 font-medium italic max-w-md truncate" title={l.new_value}>"{l.new_value}"</p>
                    </td>
                    <td className="py-4 px-6 text-right">
                       <div className="text-sm text-slate-700 font-bold">{new Date(l.logged_at).toLocaleDateString([], { dateStyle: 'medium' })}</div>
                       <div className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                          {new Date(l.logged_at).toLocaleTimeString([], { timeStyle: 'short' })}
                       </div>
                    </td>
                 </tr>
               ))}
               {!loading && logs.length === 0 && (
                 <tr><td colSpan={5} className="py-20 text-center"><p className="text-slate-500 font-medium">No security entries match the current filter.</p></td></tr>
               )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
           <p className="text-[11px] text-slate-500 uppercase font-bold tracking-widest">
              Entries {page * PAGE_SIZE + 1} to {Math.min((page + 1) * PAGE_SIZE, logs.length)} of {logs.length}
           </p>
           <div className="flex gap-2">
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
              <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
export default AuditLog;
