import { useState, useEffect } from 'react';
import API from '../../services/api';

const getTimeAgo = (date) => {
  const mins = Math.floor((Date.now() - new Date(date)) / 60000);
  if (mins < 60) return `${mins} mins ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)} hr ago`;
  return `${Math.floor(mins / 1440)} days ago`;
};

const ApprovalDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [summary, setSummary] = useState({ pending: 0, approved_24h: 0, rejected_24h: 0, urgent: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All Types');
  const [statusFilter, setStatusFilter] = useState('Pending');
  
  // Budget Conflict Modal State
  const [budgetConflict, setBudgetConflict] = useState(null);
  const [increaseAmount, setIncreaseAmount] = useState('');
  const [rejectNote, setRejectNote] = useState('Amount exceeds event budget. Please decrease the amount or seek additional funding.');

  const fetchData = async () => {
    try {
      const [allRes, sumRes] = await Promise.all([
        API.get('/approvals'), // Fetch all history
        API.get('/approvals/summary')
      ]);
      setRequests(allRes.data);
      setSummary(sumRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAction = async (id, action) => {
    try {
      await API.put(`/approvals/${id}/${action}`, {});
      fetchData();
      setBudgetConflict(null);
    } catch (err) { 
      if (err.response?.data?.message === 'EXCEEDS_BUDGET') {
        const conflictData = err.response.data;
        conflictData.req_id = id;
        const shortfall = Number(conflictData.predicted_spend) - Number(conflictData.effective_budget);
        setIncreaseAmount(shortfall > 0 ? shortfall.toString() : '');
        setBudgetConflict(conflictData);
      } else {
        alert(`Failed to ${action}: ${err.response?.data?.message || err.message}`); 
      }
    }
  };

  const handleIncreaseBudget = async () => {
    if (!increaseAmount || Number(increaseAmount) <= 0) return alert('Enter a valid amount to increase.');
    try {
      await API.put(`/finance/budget/${budgetConflict.disaster_id}`, {
        amount: Number(increaseAmount),
        action: 'increase'
      });
      // Try approving again
      handleAction(budgetConflict.req_id, 'approve');
    } catch (err) {
      alert('Failed to increase budget');
    }
  };

  const handleRejectWithNote = async () => {
    try {
      await API.put(`/approvals/${budgetConflict.req_id}/reject`, { response_note: rejectNote });
      fetchData();
      setBudgetConflict(null);
    } catch (err) {
      alert('Failed to reject request');
    }
  };

  const filtered = requests.filter(r => {
    const domainMatch = filter === 'All Types' || r.request_type === filter;
    const statusMatch = r.status === statusFilter;
    return domainMatch && statusMatch;
  });

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-amber-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse">Loading Approval Queue...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">gavel</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest mb-1">Strategic Workflow Authorization Layer</p>
          <h1 className="text-3xl font-black tracking-tight">Executive Approval Queue</h1>
          <p className="text-slate-400 font-medium mt-1 text-lg">Manage pending authorization requests across all domains</p>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-black text-amber-500 uppercase tracking-widest bg-white/10 px-4 py-2 rounded-xl backdrop-blur-sm border border-white/10 shadow-sm mt-6 md:mt-0 relative z-10">
           <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>
           REAL-TIME PROCESSING ACTIVE
        </div>
      </div>

      {/* KPI Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl flex flex-col justify-between border border-slate-200 border-b-4 border-b-red-500 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all">
          <div className="flex justify-between items-start relative z-10">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Urgent Attention</span>
            <div className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]">priority_high</span>
            </div>
          </div>
          <div className="mt-6 flex items-baseline gap-2 relative z-10">
            <span className="text-4xl text-slate-800 font-black tracking-tight">{summary.urgent}</span>
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">Requests</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl flex flex-col justify-between border border-slate-200 border-b-4 border-b-amber-500 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all">
          <div className="flex justify-between items-start relative z-10">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">All Pending</span>
            <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]">pending_actions</span>
            </div>
          </div>
          <div className="mt-6 flex items-baseline gap-2 relative z-10">
            <span className="text-4xl text-slate-800 font-black tracking-tight">{summary.pending}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl flex flex-col justify-between border border-slate-200 border-b-4 border-b-emerald-500 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all">
          <div className="flex justify-between items-start relative z-10">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Approved (24h)</span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
            </div>
          </div>
          <div className="mt-6 flex items-baseline gap-2 relative z-10">
            <span className="text-4xl text-emerald-600 font-black tracking-tight">{summary.approved_24h}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl flex flex-col justify-between border border-slate-200 border-b-4 border-b-slate-400 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all">
          <div className="flex justify-between items-start relative z-10">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Rejected (24h)</span>
            <div className="w-8 h-8 rounded-full bg-slate-50 text-slate-500 flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]">cancel</span>
            </div>
          </div>
          <div className="mt-6 flex items-baseline gap-2 relative z-10">
            <span className="text-4xl text-slate-800 font-black tracking-tight">{summary.rejected_24h}</span>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Filter Sidebar */}
        <div className="lg:col-span-3 space-y-4">
           <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-2">Filter By Domain</h3>
           <div className="flex flex-col gap-2">
              {['All Types', 'Resource', 'Team', 'Finance', 'Deployment', 'LargeExpense'].map(f => (
                <button 
                  key={f} 
                  onClick={() => setFilter(f)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left ${filter === f ? 'bg-amber-500 text-slate-900 border-amber-500 shadow-lg shadow-amber-500/20' : 'bg-white text-slate-600 border-slate-200 hover:border-amber-300 hover:shadow-sm'}`}
                >
                   <span className="text-xs font-black uppercase tracking-widest">{f}</span>
                   {filter === f && <span className="material-symbols-outlined text-[18px]">check_circle</span>}
                </button>
              ))}
           </div>

           <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl mt-8 shadow-sm flex items-start gap-4">
              <span className="material-symbols-outlined text-amber-500 mt-0.5">verified_user</span>
              <div>
                 <p className="text-sm font-black text-amber-800 uppercase tracking-widest mb-1">Authorization Notice</p>
                 <p className="text-sm text-amber-700 font-medium leading-relaxed">All approval decisions are permanent and recorded in the system audit trail for compliance monitoring.</p>
              </div>
           </div>
        </div>

        {/* Queue Table */}
        <div className="lg:col-span-9 space-y-6">
           {/* Status Selection Tabs */}
           <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit mx-auto border border-slate-200">
              {['Pending', 'Approved', 'Rejected'].map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${statusFilter === s ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  {s} {s === 'Pending' ? `(${summary.pending})` : ''}
                </button>
              ))}
           </div>

           <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                         <th className="py-5 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Request Details</th>
                         <th className="py-5 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Originator</th>
                         <th className="py-5 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest text-right">{statusFilter === 'Pending' ? 'Strategic Action' : 'Final Resolution'}</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {filtered.map(req => (
                        <tr key={req.req_id} className="hover:bg-slate-50 transition-all group">
                           <td className="py-5 px-6">
                              <div className="flex items-center gap-3 mb-3">
                                 <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                                   req.request_type === 'Resource' ? 'bg-amber-50 text-amber-700 border-amber-200' : 
                                   req.request_type === 'LargeExpense' ? 'bg-red-50 text-red-700 border-red-200' :
                                   'bg-sky-50 text-sky-700 border-sky-200'
                                 }`}>
                                    {req.request_type}
                                 </span>
                                 <span className="text-[10px] text-slate-400 font-black tracking-widest uppercase">REQ-{String(req.req_id).padStart(4, '0')}</span>
                                 <span className="text-[10px] text-slate-500 font-bold">{getTimeAgo(req.created_at)}</span>
                              </div>
                              <p className="text-sm font-bold text-slate-800 mb-1 max-w-md line-clamp-2 leading-relaxed">{req.request_note || 'Standard operational request for resources/personnel.'}</p>
                              {req.amount && <p className="text-[11px] text-emerald-600 font-black tracking-widest uppercase mt-2 bg-emerald-50 inline-block px-2 py-1 rounded-md border border-emerald-100">FUNDS REQUESTED: PKR {Number(req.amount).toLocaleString()}</p>}
                           </td>
                           <td className="py-5 px-6">
                              <div className="flex items-center gap-4">
                                 <div className="w-10 h-10 bg-slate-900 text-white rounded-full flex items-center justify-center text-sm font-black shadow-sm">
                                    {req.requested_by_name?.[0] || 'U'}
                                 </div>
                                 <div>
                                    <p className="text-sm font-bold text-slate-800">{req.requested_by_name || 'Field Unit'}</p>
                                    <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-0.5">Operational Personnel</p>
                                 </div>
                              </div>
                           </td>
                           <td className="py-5 px-6 text-right">
                               {statusFilter === 'Pending' ? (
                                 <div className="flex justify-end gap-2">
                                    <button 
                                      onClick={() => handleAction(req.req_id, 'approve')}
                                      className="w-10 h-10 flex items-center justify-center bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white rounded-xl border border-emerald-200 transition-all shadow-sm"
                                      title="Grant Approval"
                                    >
                                       <span className="material-symbols-outlined text-[20px]">task_alt</span>
                                    </button>
                                    <button 
                                      onClick={() => handleAction(req.req_id, 'reject')}
                                      className="w-10 h-10 flex items-center justify-center bg-white text-red-500 hover:bg-red-500 hover:text-white rounded-xl border border-red-200 transition-all shadow-sm"
                                      title="Deny Request"
                                    >
                                       <span className="material-symbols-outlined text-[20px]">do_not_disturb_on</span>
                                    </button>
                                 </div>
                               ) : (
                                 <div className="flex flex-col items-end">
                                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${statusFilter === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                                       {statusFilter === 'Approved' ? 'COMPLETED' : 'TERMINATED'}
                                    </span>
                                    {req.responded_at && <p className="text-[9px] text-slate-400 font-bold mt-2 uppercase tracking-tighter">Processed: {new Date(req.responded_at).toLocaleDateString()} {new Date(req.responded_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>}
                                 </div>
                               )}
                           </td>
                        </tr>
                      ))}
                      {filtered.length === 0 && (
                        <tr>
                          <td colSpan={3} className="py-20 text-center">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                               <span className="material-symbols-outlined text-slate-300 text-3xl">check_circle</span>
                            </div>
                            <p className="text-slate-500 font-medium">No pending requests matching the selected domain profile.</p>
                          </td>
                        </tr>
                      )}
                   </tbody>
                </table>
              </div>
           </div>
        </div>
      </div>

      {/* Budget Conflict Modal */}
      {budgetConflict && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-red-50 p-8 border-b border-red-100 flex items-center gap-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm shrink-0 border border-red-100">
                 <span className="material-symbols-outlined text-3xl text-red-500">account_balance_wallet</span>
              </div>
              <div>
                 <h3 className="font-black text-red-800 text-2xl tracking-tight mb-1">Budget Limit Exceeded</h3>
                 <p className="text-red-600 text-sm font-medium">Approving this request will overdraw the event's allocated funds.</p>
              </div>
            </div>
            
            <div className="p-8 space-y-8">
              {/* Financial Breakdown */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 grid grid-cols-2 gap-4 relative overflow-hidden">
                <span className="material-symbols-outlined absolute right-0 bottom-0 text-[120px] text-slate-900 opacity-[0.02] translate-x-4 translate-y-4 pointer-events-none">analytics</span>
                <div className="col-span-2 mb-2 pb-4 border-b border-slate-200">
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Target Event</p>
                   <p className="text-sm font-black text-slate-800">{budgetConflict.disaster_name || `Event ID: ${budgetConflict.disaster_id}`}</p>
                </div>
                <div>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Available Budget</p>
                   <p className="text-2xl font-black text-emerald-600">${Number(budgetConflict.effective_budget).toLocaleString()}</p>
                </div>
                <div>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Predicted Spend</p>
                   <p className="text-2xl font-black text-red-600">${Number(budgetConflict.predicted_spend).toLocaleString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {/* Option 1: Increase Budget */}
                <div className="border border-sky-200 bg-sky-50 rounded-2xl p-6 flex flex-col justify-between">
                   <div>
                     <div className="flex items-center gap-3 mb-3">
                        <span className="material-symbols-outlined text-sky-600">trending_up</span>
                        <h4 className="font-black text-sky-800 text-sm uppercase tracking-widest">Option A: Increase Budget</h4>
                     </div>
                     <p className="text-xs text-sky-700 font-medium mb-6 leading-relaxed">Allocate additional funds to this event to process the expense.</p>
                     <label className="block text-[10px] font-bold text-sky-700 uppercase tracking-widest mb-2">Increase Amount ($)</label>
                     <div className="relative mb-6">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sky-500 font-black">$</span>
                        <input type="number" min="1" className="w-full border border-sky-200 bg-white p-3 pl-8 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all shadow-sm" value={increaseAmount} onChange={e => setIncreaseAmount(e.target.value)} />
                     </div>
                   </div>
                   <button onClick={handleIncreaseBudget} className="w-full py-4 bg-sky-500 hover:bg-sky-600 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-sky-500/20 hover:-translate-y-0.5">
                      INCREASE & APPROVE
                   </button>
                </div>

                {/* Option 2: Reject Request */}
                <div className="border border-red-200 bg-red-50/50 rounded-2xl p-6 flex flex-col justify-between">
                   <div>
                     <div className="flex items-center gap-3 mb-3">
                        <span className="material-symbols-outlined text-red-600">block</span>
                        <h4 className="font-black text-red-800 text-sm uppercase tracking-widest">Option B: Reject Request</h4>
                     </div>
                     <p className="text-xs text-red-700 font-medium mb-6 leading-relaxed">Deny the request and ask the originator to decrease the amount.</p>
                     <label className="block text-[10px] font-bold text-red-700 uppercase tracking-widest mb-2">Rejection Note</label>
                     <textarea className="w-full border border-red-200 bg-white p-4 rounded-xl text-sm font-medium text-slate-700 h-24 resize-none focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all shadow-sm mb-6" value={rejectNote} onChange={e => setRejectNote(e.target.value)} />
                   </div>
                   <button onClick={handleRejectWithNote} className="w-full py-4 bg-white border border-red-200 text-red-600 hover:bg-red-50 font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-sm">
                      REJECT REQUEST
                   </button>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end bg-slate-50">
               <button onClick={() => setBudgetConflict(null)} className="px-8 py-3 text-slate-600 hover:bg-white hover:text-slate-800 border border-transparent hover:border-slate-200 rounded-xl font-bold text-xs uppercase tracking-widest transition-all">Close / Cancel</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ApprovalDashboard;
