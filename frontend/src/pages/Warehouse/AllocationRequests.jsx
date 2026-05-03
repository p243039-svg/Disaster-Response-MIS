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
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Strategic Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">assignment_turned_in</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest mb-1">Logistics Authorization</p>
          <h1 className="text-xl font-black tracking-tight">Allocation Requests</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Review and authorize resource deployment for active field missions</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl w-fit mx-auto border border-slate-200 shadow-inner">
        {['Pending', 'Approved', 'Rejected'].map(status => (
          <button 
            key={status}
            onClick={() => setFilter(status)}
            className={`px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300 ${
                filter === status 
                ? 'bg-white text-slate-900 shadow-md scale-[1.02]' 
                : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Requests Ledger */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden min-h-[600px] flex flex-col">
        {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 py-20">
                <div className="w-10 h-10 border-4 border-slate-100 border-t-amber-500 rounded-full animate-spin"></div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Updating Ledger...</p>
            </div>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">
                            <th className="p-6 pl-8">ID Reference</th>
                            <th className="p-6">Requester Entity</th>
                            <th className="p-6">Allocation Specifics</th>
                            <th className="p-6">Target Incident</th>
                            <th className="p-6">Deployment Date</th>
                            {filter === 'Pending' ? (
                                <th className="p-6 pr-8 text-right">Strategic Actions</th>
                            ) : (
                                <th className="p-6 pr-8">Resolution Note</th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {requests.map(r => (
                            <tr key={r.req_id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="p-6 pl-8">
                                    <span className="px-3 py-1.5 bg-slate-100 rounded-lg text-[10px] font-black font-mono text-slate-600">
                                        REQ-{r.req_id}
                                    </span>
                                </td>
                                <td className="p-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-[10px]">
                                            {r.requested_by_name?.[0] || 'O'}
                                        </div>
                                        <span className="text-sm font-bold text-slate-700">{r.requested_by_name}</span>
                                    </div>
                                </td>
                                <td className="p-6">
                                    <div className="max-w-[300px]">
                                        <p className="text-sm font-black text-slate-800 leading-tight">{r.request_note}</p>
                                    </div>
                                </td>
                                <td className="p-6">
                                    <div className="flex items-center gap-2">
                                        <span className="material-symbols-outlined text-[18px] text-amber-500">campaign</span>
                                        <span className="text-xs font-bold text-slate-600 tracking-tight">Mission Ref: {r.reference_id}</span>
                                    </div>
                                </td>
                                <td className="p-6">
                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                                        <span className="material-symbols-outlined text-[16px]">schedule</span>
                                        {new Date(r.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </div>
                                </td>
                                {filter === 'Pending' ? (
                                    <td className="p-6 pr-8 text-right">
                                        <div className="flex gap-2 justify-end">
                                            <button 
                                                onClick={() => handleApprove(r.req_id)} 
                                                className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-2"
                                            >
                                                <span className="material-symbols-outlined text-[16px]">check</span>
                                                Authorize
                                            </button>
                                            <button 
                                                onClick={() => handleReject(r.req_id)} 
                                                className="bg-white border border-red-200 text-red-600 hover:bg-red-50 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2"
                                            >
                                                <span className="material-symbols-outlined text-[16px]">close</span>
                                                Decline
                                            </button>
                                        </div>
                                    </td>
                                ) : (
                                    <td className="p-6 pr-8">
                                        <p className={`text-xs font-bold ${filter === 'Approved' ? 'text-emerald-600' : 'text-red-500'} italic`}>
                                            {r.response_note || (filter === 'Approved' ? 'Standard Protocol Approval' : 'No reason provided')}
                                        </p>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {requests.length === 0 && (
                            <tr>
                                <td colSpan="6" className="p-24 text-center">
                                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-dashed border-slate-200">
                                       <span className="material-symbols-outlined text-[32px] text-slate-300">fact_check</span>
                                    </div>
                                    <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">No {filter.toLowerCase()} requests in database</p>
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
