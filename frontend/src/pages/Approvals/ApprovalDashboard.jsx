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
  const [summary, setSummary] = useState({ 
    pending: 0, 
    approved_total: 0, 
    rejected_total: 0, 
    urgent: 0,
    byType: [],
    timeSeries: []
  });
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
        API.get('/approvals'),
        API.get('/approvals/summary')
      ]);
      console.log('[ApprovalDashboard] Data:', { requests: allRes.data.length, summary: sumRes.data });
      setRequests(allRes.data);
      setSummary(sumRes.data || {});
    } catch (err) { 
      console.error('[ApprovalDashboard] Fetch Error:', err); 
    } finally { 
      setLoading(false); 
    }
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

  // Derive counts from the full requests array for perfect sync
  const derivedSummary = {
    pending: requests.filter(r => r.status === 'Pending').length,
    approved: requests.filter(r => r.status === 'Approved').length,
    rejected: requests.filter(r => r.status === 'Rejected').length,
    urgent: requests.filter(r => r.status === 'Pending' && (r.request_type?.includes('Resource') || r.request_note?.includes('URGENT'))).length
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-white/5 border-t-blue-500 rounded-full animate-spin"></div>
      <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] animate-pulse">Syncing Approval Data...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6 text-white">

      {/* Tactical Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-950 p-8 rounded-3xl shadow-2xl relative overflow-hidden border border-white/5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-10 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 bg-blue-600/10 text-blue-400 border border-blue-600/20 text-[9px] font-black tracking-widest rounded-full uppercase">Executive Authorization HQ</span>
            <span className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-black tracking-widest rounded-full uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Processing Stream Active
            </span>
          </div>
          <h1 className="text-3xl font-black tracking-tight uppercase">System Approvals Control</h1>
          <p className="text-slate-400 font-bold mt-1 text-[11px] uppercase tracking-[0.2em] opacity-70">Oversee and authorize operational directives across all sectors</p>
        </div>
      </div>

      {/* KPI Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Urgent Action', value: derivedSummary.urgent, icon: 'priority_high', color: 'text-red-500', bg: 'bg-red-500/10' },
          { label: 'Pending Auth', value: derivedSummary.pending, icon: 'pending_actions', color: 'text-blue-400', bg: 'bg-blue-400/10' },
          { label: 'Approved Total', value: derivedSummary.approved, icon: 'check_circle', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Rejected Total', value: derivedSummary.rejected, icon: 'cancel', color: 'text-slate-400', bg: 'bg-slate-400/10' }
        ].map((card, i) => (
          <div key={i} className="bg-slate-900 p-6 rounded-3xl flex flex-col justify-between border border-white/5 shadow-xl relative overflow-hidden group hover:border-white/10 transition-all backdrop-blur-md">
            <div className="flex justify-between items-start relative z-10">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">{card.label}</span>
              <div className={`w-8 h-8 rounded-xl ${card.bg} ${card.color} flex items-center justify-center border border-white/5`}>
                <span className="material-symbols-outlined text-[16px]">{card.icon}</span>
              </div>
            </div>
            <div className="mt-6 flex items-baseline gap-2 relative z-10">
              <span className={`text-4xl font-black tracking-tighter ${card.color}`}>{card.value}</span>
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Requests</span>
            </div>
          </div>
        ))}
      </section>

      {/* Main Command Center */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Left Control Panel: Domain Filters */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-slate-900 border border-white/5 p-6 rounded-3xl backdrop-blur-md">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2 px-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              Sector Matrix
            </h3>
            <div className="flex flex-col gap-2">
              {['All Types', 'Resource', 'Team', 'Finance', 'Deployment', 'LargeExpense'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 ${filter === f
                      ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/30 ring-1 ring-blue-400/30'
                      : 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/10 hover:text-slate-200'
                    }`}
                >
                  <span className="text-[10px] font-black uppercase tracking-widest">{f}</span>
                  {filter === f && <span className="material-symbols-outlined text-[18px]">verified</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-blue-600/5 border border-blue-500/10 p-6 rounded-3xl shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-blue-500">security</span>
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Protocol Integrity</p>
            </div>
            <p className="text-[11px] text-slate-500 font-medium leading-relaxed italic">
              All executive decisions are encrypted and logged in the immutable system audit trail.
            </p>
          </div>
        </div>

        {/* Right Panel: Processing Queue */}
        <div className="lg:col-span-9 space-y-6">

          {/* Status Lifecycle Navigation */}
          <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-white/5 w-fit mx-auto shadow-2xl">
            {['Pending', 'Approved', 'Rejected'].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-10 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${statusFilter === s
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 ring-1 ring-blue-400/30'
                    : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
                  }`}
              >
                {s} {
                  s === 'Pending' ? `(${derivedSummary.pending})` : 
                  s === 'Approved' ? `(${derivedSummary.approved})` : 
                  `(${derivedSummary.rejected})`
                }
              </button>
            ))}
          </div>

          {/* Queue Ledger */}
          <div className="bg-slate-900 border border-white/5 rounded-3xl shadow-2xl overflow-hidden flex flex-col backdrop-blur-md min-h-[500px]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-black/40 border-b border-white/5">
                    <th className="py-6 px-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Intel Details</th>
                    <th className="py-6 px-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Originating Unit</th>
                    <th className="py-6 px-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">
                      {statusFilter === 'Pending' ? 'Strategic Action' : 'Mission Status'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filtered.map(req => (
                    <tr key={req.req_id} className="hover:bg-white/5 transition-all group">
                      <td className="py-6 px-8">
                        <div className="flex items-center gap-3 mb-4">
                          <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${req.request_type === 'Resource' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                              req.request_type === 'LargeExpense' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            }`}>
                            {req.request_type}
                          </span>
                          <span className="text-[10px] text-slate-500 font-black tracking-widest uppercase">ID: REQ-{String(req.req_id).padStart(5, '0')}</span>
                          <span className="text-[10px] text-slate-600 font-bold uppercase tracking-tight">{getTimeAgo(req.created_at)}</span>
                        </div>
                        <p className="text-[12px] font-bold text-slate-200 mb-2 max-w-lg leading-relaxed italic">"{req.request_note || 'Standard operational request directive.'}"</p>
                        {req.amount && (
                          <div className="flex items-center gap-2 mt-3">
                            <span className="text-[10px] text-emerald-400 font-black tracking-widest uppercase bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
                              FUNDS REQUESTED: PKR {Number(req.amount).toLocaleString()}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="py-6 px-8">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white/5 border border-white/10 text-white rounded-2xl flex items-center justify-center text-[12px] font-black shadow-inner group-hover:scale-110 transition-transform">
                            {req.requested_by_name?.[0] || 'U'}
                          </div>
                          <div>
                            <p className="text-[12px] font-black text-white uppercase tracking-widest">{req.requested_by_name || 'TACTICAL UNIT'}</p>
                            <p className="text-[9px] text-slate-600 uppercase font-black tracking-[0.2em] mt-0.5">Field Commander</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-6 px-8 text-right">
                        {statusFilter === 'Pending' ? (
                          <div className="flex justify-end gap-3">
                            <button
                              onClick={() => handleAction(req.req_id, 'approve')}
                              className="w-11 h-11 flex items-center justify-center bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white rounded-2xl border border-emerald-500/20 transition-all shadow-lg shadow-emerald-500/5"
                              title="Grant Authorization"
                            >
                              <span className="material-symbols-outlined text-[20px]">verified</span>
                            </button>
                            <button
                              onClick={() => handleAction(req.req_id, 'reject')}
                              className="w-11 h-11 flex items-center justify-center bg-white/5 text-red-400 hover:bg-red-500 hover:text-white rounded-2xl border border-red-500/20 transition-all shadow-lg"
                              title="Deny Request"
                            >
                              <span className="material-symbols-outlined text-[20px]">block</span>
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col items-end">
                            <span className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border ${statusFilter === 'Approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                              {statusFilter === 'Approved' ? 'MISSION CLEARED' : 'MISSION ABORTED'}
                            </span>
                            {req.responded_at && (
                              <p className="text-[9px] text-slate-600 font-black mt-3 uppercase tracking-widest">
                                SYC: {new Date(req.responded_at).toLocaleDateString()} {new Date(req.responded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-32 text-center">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-dashed border-white/10 opacity-30">
                          <span className="material-symbols-outlined text-slate-300 text-4xl">task_alt</span>
                        </div>
                        <p className="text-slate-600 font-black uppercase tracking-[0.3em] text-[10px]">Strategic Queue Cleared</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Budget Conflict Modal (Dark Mode Enhanced) */}
      {budgetConflict && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
          <div className="bg-slate-900 rounded-[2.5rem] shadow-[0_0_100px_rgba(0,0,0,0.5)] w-full max-w-2xl border border-white/10 overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-red-500/10 p-10 border-b border-red-500/20 flex items-center gap-6">
              <div className="w-16 h-16 bg-red-500/20 rounded-2xl flex items-center justify-center border border-red-500/30">
                <span className="material-symbols-outlined text-3xl text-red-500">warning</span>
              </div>
              <div>
                <h3 className="font-black text-white text-2xl tracking-tight mb-1 uppercase">Financial Conflict Detected</h3>
                <p className="text-red-400 text-[11px] font-black uppercase tracking-widest">Action will result in budget deficit</p>
              </div>
            </div>

            <div className="p-10 space-y-8">
              <div className="bg-black/40 border border-white/5 rounded-3xl p-8 grid grid-cols-2 gap-6 relative overflow-hidden shadow-inner">
                <div className="col-span-2 pb-4 border-b border-white/5">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Target Disaster Protocol</p>
                  <p className="text-[15px] font-black text-white uppercase tracking-widest">{budgetConflict.disaster_name || `SECTOR: ${budgetConflict.disaster_id}`}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Available Budget</p>
                  <p className="text-2xl font-black text-emerald-500 tracking-tighter">PKR {Number(budgetConflict.effective_budget).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Predicted Deficit</p>
                  <p className="text-2xl font-black text-red-500 tracking-tighter">PKR {Number(budgetConflict.predicted_spend).toLocaleString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-blue-500/20 bg-blue-500/5 rounded-3xl p-6 flex flex-col justify-between">
                  <div className="mb-6">
                    <h4 className="font-black text-blue-400 text-[10px] uppercase tracking-[0.2em] mb-4">Strategic Increase</h4>
                    <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3">Reallocate Amount (PKR)</label>
                    <div className="relative">
                      <input type="number" className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-[13px] font-black text-white focus:border-blue-500 outline-none transition-all" value={increaseAmount} onChange={e => setIncreaseAmount(e.target.value)} />
                    </div>
                  </div>
                  <button onClick={handleIncreaseBudget} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-black text-[10px] uppercase tracking-widest rounded-2xl transition-all shadow-lg shadow-blue-600/20">
                    INCREASE & APPROVE
                  </button>
                </div>

                <div className="border border-white/5 bg-white/5 rounded-3xl p-6 flex flex-col justify-between">
                  <div className="mb-6">
                    <h4 className="font-black text-slate-400 text-[10px] uppercase tracking-[0.2em] mb-4">Tactical Deny</h4>
                    <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3">Rejection Justification</label>
                    <textarea className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-[11px] font-medium text-slate-300 h-28 resize-none focus:border-red-500/50 outline-none transition-all" value={rejectNote} onChange={e => setRejectNote(e.target.value)} />
                  </div>
                  <button onClick={handleRejectWithNote} className="w-full py-4 bg-white/10 hover:bg-red-500/20 text-slate-300 hover:text-red-400 font-black text-[10px] uppercase tracking-widest rounded-2xl border border-white/10 transition-all">
                    TERMINATE REQUEST
                  </button>
                </div>
              </div>
            </div>
            <div className="p-8 border-t border-white/5 flex justify-end bg-black/20">
              <button onClick={() => setBudgetConflict(null)} className="px-10 py-3 text-slate-500 hover:text-white font-black text-[10px] uppercase tracking-widest transition-all">ABORT OVERLAY</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ApprovalDashboard;
