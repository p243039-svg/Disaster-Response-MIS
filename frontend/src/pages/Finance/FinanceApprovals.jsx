import { useState, useEffect } from 'react';
import API from '../../services/api';

const FinanceApprovals = ({ embedded = false }) => {
  const [requests, setRequests] = useState([]);
  const [comment, setComment] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await API.get('/approvals/pending');
      setRequests(res.data.filter(r => r.request_type === 'LargeExpense' || r.request_type === 'ResourceRequest'));
    } catch (err) { 
      console.error(err); 
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this request?')) return;
    try {
      await API.put(`/approvals/${id}/cancel`, { response_note: comment[id] || 'Cancelled by requester' });
      fetchData();
    } catch { alert('Failed to cancel'); }
  };

  const statusBadge = (status) => {
    if (status === 'Approved') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-lg shadow-emerald-500/5';
    if (status === 'Rejected') return 'bg-red-500/10 text-red-400 border-red-500/20 shadow-lg shadow-red-500/5';
    return 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-lg shadow-amber-500/5';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
        <div className="w-10 h-10 border-4 border-white/5 border-t-amber-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] animate-pulse">Scanning Authorization Stream...</p>
      </div>
    );
  }

  return (
    <div className={`space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 ${embedded ? '' : 'py-6'}`}>
      
      {!embedded && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white border border-white/5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
          <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">gavel</span>
          
          <div className="relative z-10">
            <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest mb-1">Authorization</p>
            <h1 className="text-3xl font-black tracking-tight uppercase">Approval Panel</h1>
            <p className="text-slate-400 font-medium mt-1 text-lg">View & manage expense approval requests</p>
          </div>
        </div>
      )}

      <div className="bg-gradient-to-r from-sky-50 to-white border border-sky-100 rounded-2xl p-5 flex items-center gap-4 shadow-sm animate-in zoom-in-95 duration-300">
        <div className="w-12 h-12 bg-sky-100 rounded-full flex items-center justify-center shrink-0 shadow-inner">
           <span className="material-symbols-outlined text-[24px] text-sky-600">info</span>
        </div>
        <div>
          <p className="font-black text-sky-800 text-sm tracking-widest uppercase mb-1">Operational Protocol</p>
          <p className="text-sm text-sky-700 font-medium">Finance officers can view status and add comments. <strong>Only System Administrators</strong> have the authority to formally approve or reject large expense requests.</p>
        </div>
      </div>

      <div className="space-y-6">
        {requests.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center shadow-sm flex flex-col items-center">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-[48px] text-slate-300">task_alt</span>
            </div>
            <h3 className="text-xl font-bold text-slate-700 tracking-tight">All Clear</h3>
            <p className="text-slate-500 font-medium mt-2">No pending approval requests require your attention.</p>
          </div>
        )}
        
        {requests.map(r => (
          <div key={r.req_id} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute right-0 top-0 w-2 h-full bg-slate-100 group-hover:bg-amber-400 transition-colors"></div>
            
            <div className="flex flex-col md:flex-row justify-between items-start gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className="px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full bg-slate-100 text-slate-600 border border-slate-200 shadow-sm">#{r.req_id}</span>
                  <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border shadow-sm flex items-center gap-1 ${statusBadge(r.status)}`}>
                    {r.status === 'Pending' && <span className="material-symbols-outlined text-[12px]">schedule</span>}
                    {r.status === 'Approved' && <span className="material-symbols-outlined text-[12px]">check_circle</span>}
                    {r.status === 'Rejected' && <span className="material-symbols-outlined text-[12px]">cancel</span>}
                    {r.status}
                  </span>
                </div>
                
                <h3 className="font-black text-slate-800 text-xl tracking-tight flex items-center gap-2">
                  <span className="material-symbols-outlined text-slate-400">request_quote</span>
                  {r.request_type} Request
                </h3>
                
                <p className="text-slate-600 font-medium mt-3 text-sm max-w-2xl leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                  {r.request_note}
                </p>
                
                <div className="flex flex-wrap gap-4 mt-5">
                  <div className="flex flex-col">
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Submitted by</span>
                     <span className="text-sm font-bold text-slate-700">{r.requested_by_name || `User #${r.requested_by}`}</span>
                  </div>
                  <div className="w-px h-8 bg-slate-200"></div>
                  <div className="flex flex-col">
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date</span>
                     <span className="text-sm font-bold text-slate-700">{new Date(r.created_at).toLocaleDateString([], { dateStyle: 'medium' })}</span>
                  </div>
                  
                  {r.approved_by_name && (
                    <>
                      <div className="w-px h-8 bg-slate-200"></div>
                      <div className="flex flex-col">
                         <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reviewed by</span>
                         <span className="text-sm font-bold text-slate-700">{r.approved_by_name}</span>
                      </div>
                    </>
                  )}
                </div>
                
                {r.response_note && (
                  <div className="mt-5 p-4 bg-sky-50 border border-sky-100 rounded-xl flex items-start gap-3">
                    <span className="material-symbols-outlined text-sky-500 mt-0.5">comment</span>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-sky-700 mb-1">Admin Response Note</p>
                      <p className="text-sm text-sky-800 font-medium">{r.response_note}</p>
                    </div>
                  </div>
                )}
              </div>
              
              {r.status === 'Pending' && (
                <div className="flex flex-col gap-3 min-w-[280px] bg-slate-50 p-5 rounded-xl border border-slate-200">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Requester Action</label>
                  <textarea placeholder="Add a cancellation note (optional)..." className="border border-slate-200 bg-white p-3 rounded-xl text-sm font-medium text-slate-700 h-20 resize-none focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 transition-all placeholder:text-slate-400 shadow-sm" value={comment[r.req_id] || ''} onChange={e => setComment({...comment, [r.req_id]: e.target.value})} />
                  <button onClick={() => handleCancel(r.req_id)} className="w-full border border-red-200 bg-white text-red-600 hover:bg-red-50 hover:border-red-300 transition-colors rounded-xl py-3 px-4 text-xs font-black uppercase tracking-widest shadow-sm flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">cancel</span>
                    CANCEL REQUEST
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default FinanceApprovals;
