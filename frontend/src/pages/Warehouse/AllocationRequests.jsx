import { useState, useEffect } from 'react';
import API from '../../services/api';

const AllocationRequests = () => {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('Pending');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/warehouse/requests?status=${filter}`);
      setRequests(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleApprove = async (id) => {
    if (!window.confirm('Approve this allocation? This will trigger a dispatch record.')) return;
    try {
      await API.put(`/warehouse/requests/${id}/approve`);
      fetchRequests();
    } catch (err) { alert(err.response?.data?.message || 'Error approving'); }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Reason for rejection:');
    if (!reason) return;
    try {
      await API.put(`/warehouse/requests/${id}/reject`, { reason });
      fetchRequests();
    } catch (err) { alert('Error rejecting'); }
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6 text-white">
      
      {/* Tactical Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-950 p-8 rounded-3xl shadow-2xl relative overflow-hidden border border-white/5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-10 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 bg-blue-600/10 text-blue-400 border border-blue-600/20 text-[9px] font-black tracking-widest rounded-full uppercase">Logistics Authorization</span>
            <span className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-black tracking-widest rounded-full uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Active Terminal
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight uppercase">Allocation Control</h1>
          <p className="text-slate-400 font-bold mt-1 text-[10px] uppercase tracking-[0.2em] opacity-70">Review and authorize resource deployment for field missions</p>
        </div>
      </div>

      {/* Modern Filter Tabs */}
      <div className="flex items-center gap-1 bg-slate-950 p-1.5 rounded-2xl border border-white/5 w-fit mx-auto shadow-2xl">
        {['Pending', 'Approved', 'Rejected'].map(status => (
          <button 
            key={status}
            onClick={() => setFilter(status)}
            className={`px-10 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${
                filter === status 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 ring-1 ring-blue-400/30' 
                : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Requests Ledger (Obsidian Table) */}
      <div className="bg-slate-900/40 border border-white/5 rounded-3xl shadow-2xl overflow-hidden min-h-[600px] flex flex-col backdrop-blur-md">
        {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-6 py-20">
                <div className="w-10 h-10 border-4 border-white/5 border-t-blue-500 rounded-full animate-spin"></div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] animate-pulse">Syncing Secure Ledger...</p>
            </div>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 bg-black/40 border-b border-white/5">
                            <th className="p-6 pl-8">Ref ID</th>
                            <th className="p-6">Field Requester</th>
                            <th className="p-6">Tactical Justification</th>
                            <th className="p-6">Mission Link</th>
                            <th className="p-6">Timestamp</th>
                            {filter === 'Pending' ? (
                                <th className="p-6 pr-8 text-right">Workflow Actions</th>
                            ) : (
                                <th className="p-6 pr-8">Operational Note</th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {requests.map(r => (
                            <tr key={r.req_id} className="hover:bg-white/5 transition-colors group">
                                <td className="p-6 pl-8">
                                    <span className="text-[11px] font-black text-blue-400 tracking-widest uppercase">
                                        #{String(r.req_id).padStart(5, '0')}
                                    </span>
                                </td>
                                <td className="p-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-white flex items-center justify-center font-black text-[11px] uppercase shadow-inner group-hover:scale-110 transition-transform">
                                            {r.requested_by_name?.[0] || 'O'}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-black text-white uppercase tracking-widest">{r.requested_by_name}</span>
                                            <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest mt-0.5">Field Officer</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-6">
                                    <div className="max-w-[350px]">
                                        <p className="text-[11px] font-bold text-slate-300 leading-relaxed italic border-l-2 border-slate-700 pl-4 py-1">"{r.request_note}"</p>
                                    </div>
                                </td>
                                <td className="p-6">
                                    <div className="flex items-center gap-3">
                                        <span className="material-symbols-outlined text-[18px] text-amber-500">campaign</span>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">RPT-{String(r.reference_id).padStart(5, '0')}</span>
                                    </div>
                                </td>
                                <td className="p-6">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[11px] font-black text-white uppercase tracking-widest">
                                            {new Date(r.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                        </span>
                                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
                                            {new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </td>
                                {filter === 'Pending' ? (
                                    <td className="p-6 pr-8 text-right">
                                        <div className="flex gap-2 justify-end">
                                            <button 
                                                onClick={() => handleApprove(r.req_id)} 
                                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg shadow-emerald-600/20 hover:-translate-y-0.5 transition-all flex items-center gap-2"
                                            >
                                                <span className="material-symbols-outlined text-[16px]">verified</span>
                                                Approve
                                            </button>
                                            <button 
                                                onClick={() => handleReject(r.req_id)} 
                                                className="bg-white/5 border border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500 px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-2"
                                            >
                                                <span className="material-symbols-outlined text-[16px]">block</span>
                                                Reject
                                            </button>
                                        </div>
                                    </td>
                                ) : (
                                    <td className="p-6 pr-8">
                                        <p className={`text-[10px] font-black uppercase tracking-widest ${filter === 'Approved' ? 'text-emerald-500' : 'text-red-500'} italic bg-white/5 px-3 py-1.5 rounded-lg border border-white/5 w-fit`}>
                                            {r.response_note || (filter === 'Approved' ? 'Standard Protocol Clearance' : 'Insufficient Data Rejection')}
                                        </p>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {requests.length === 0 && (
                            <tr>
                                <td colSpan="6" className="p-32 text-center">
                                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-dashed border-white/10 opacity-30">
                                       <span className="material-symbols-outlined text-[40px] text-slate-300">task_alt</span>
                                    </div>
                                    <p className="text-slate-600 font-black uppercase tracking-[0.3em] text-[10px]">Strategic Queue Cleared</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        )}
      </div>
    </div>
  );
};
export default AllocationRequests;
