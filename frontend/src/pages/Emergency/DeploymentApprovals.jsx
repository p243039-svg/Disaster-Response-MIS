import { useState, useEffect } from 'react';
import API from '../../services/api';

const DeploymentApprovals = () => {
  const [requests, setRequests] = useState([]);
  const [availableTeams, setAvailableTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [approvingReq, setApprovingReq] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [rejectionNote, setRejectionNote] = useState('');
  const [rejectingReq, setRejectingReq] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [reqsRes, teamsRes] = await Promise.all([
        API.get('/approvals/deployments'),
        API.get('/rescue/available')
      ]);
      setRequests(reqsRes.data);
      setAvailableTeams(teamsRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleApprove = async () => {
    if (!selectedTeam) return alert('Please select a rescue team first.');
    setProcessing(true);
    try {
      await API.put(`/approvals/${approvingReq.req_id}/approve`, { 
        team_id: selectedTeam,
        response_note: 'Deployment approved and unit dispatched.'
      });
      setApprovingReq(null);
      setSelectedTeam('');
      fetchData();
      alert('Deployment approved! Team has been assigned.');
    } catch (err) {
      alert('Approval failed: ' + (err.response?.data?.message || 'Server error'));
    } finally { setProcessing(false); }
  };

  const handleReject = async () => {
    if (!rejectionNote) return alert('Please provide a reason for rejection.');
    setProcessing(true);
    try {
      await API.put(`/approvals/${rejectingReq.req_id}/reject`, { 
        response_note: rejectionNote 
      });
      setRejectingReq(null);
      setRejectionNote('');
      fetchData();
      alert('Deployment request rejected.');
    } catch (err) {
      alert('Rejection failed');
    } finally { setProcessing(false); }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-amber-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse">Loading Deployment Queue...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">approval</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest mb-1">Strategic Allocation</p>
          <h1 className="text-xl font-black tracking-tight">Deployment Approvals</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Manage pending field personnel dispatch requests</p>
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Requester</th>
                <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Incident Location</th>
                <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Reason for Extra Team</th>
                <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Requested At</th>
                <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map((r) => (
                <tr key={r.req_id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-sm shadow-sm">
                            {r.requested_by_name?.charAt(0)}
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-800">{r.requested_by_name}</p>
                            <p className="text-[10px] font-black tracking-widest text-slate-400 uppercase mt-0.5">Field Officer</p>
                        </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-sm font-black text-slate-700">{r.location}</div>
                    <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mt-0.5">{r.disaster_type}</div>
                  </td>
                  <td className="py-4 px-6">
                    <p className="text-sm text-slate-600 font-medium italic max-w-md line-clamp-2">"{r.request_note}"</p>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-sm font-bold text-slate-600">
                      {new Date(r.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="text-[11px] font-bold text-slate-400 tracking-widest mt-0.5">
                      {new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => setApprovingReq(r)}
                          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-[10px] uppercase tracking-widest rounded-lg transition-all shadow-sm shadow-emerald-500/20"
                        >APPROVE</button>
                        <button 
                          onClick={() => setRejectingReq(r)}
                          className="px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 font-black text-[10px] uppercase tracking-widest rounded-lg transition-all"
                        >REJECT</button>
                    </div>
                  </td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr>
                    <td colSpan={5} className="py-16 text-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3 border border-slate-100">
                           <span className="material-symbols-outlined text-slate-300 text-3xl">check_circle</span>
                        </div>
                        <p className="text-slate-500 font-medium">No pending deployment requests from the field.</p>
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Approval Modal (Team Selection) */}
      {approvingReq && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white max-w-md w-full rounded-3xl relative animate-in zoom-in-95 duration-200 shadow-2xl border border-slate-200">
            <button onClick={() => setApprovingReq(null)} className="absolute right-6 top-6 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors">
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
            <div className="p-8 space-y-6">
                <div className="text-center">
                    <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100 shadow-sm">
                        <span className="material-symbols-outlined text-4xl">verified_user</span>
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">Approve Deployment</h3>
                    <p className="text-[11px] text-slate-400 uppercase tracking-widest font-bold mt-1">Select a rescue unit to dispatch to {approvingReq.location}.</p>
                </div>

                <div className="space-y-3 pt-2">
                    <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Available Rescue Teams</label>
                    <select 
                      value={selectedTeam}
                      onChange={e => setSelectedTeam(e.target.value)}
                      className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all"
                    >
                        <option value="">Select Team...</option>
                        {availableTeams.map(t => (
                            <option key={t.team_id} value={t.team_id}>{t.team_name} ({t.team_type} - {t.current_location || 'Base'})</option>
                        ))}
                    </select>
                    {availableTeams.length === 0 && <p className="text-red-500 text-[11px] font-black tracking-widest uppercase mt-2">No teams currently available for dispatch.</p>}
                </div>

                <div className="flex gap-4 pt-4 border-t border-slate-100">
                    <button onClick={() => setApprovingReq(null)} className="px-6 py-3 bg-white border border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all flex-1">Cancel</button>
                    <button 
                      disabled={!selectedTeam || processing}
                      onClick={handleApprove}
                      className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-emerald-500/20 hover:-translate-y-0.5 flex-1 disabled:opacity-50 disabled:hover:translate-y-0"
                    >
                        {processing ? 'DISPATCHING...' : 'CONFIRM & DISPATCH'}
                    </button>
                </div>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectingReq && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white max-w-md w-full rounded-3xl relative animate-in zoom-in-95 duration-200 shadow-2xl border border-slate-200">
            <button onClick={() => setRejectingReq(null)} className="absolute right-6 top-6 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors">
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
            <div className="p-8 space-y-6">
                <div className="text-center">
                    <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100 shadow-sm">
                        <span className="material-symbols-outlined text-4xl">block</span>
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">Reject Request</h3>
                    <p className="text-[11px] text-slate-400 uppercase tracking-widest font-bold mt-1">Provide a reason for denying this deployment request.</p>
                </div>

                <div className="space-y-3 pt-2">
                    <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Rejection Reason</label>
                    <textarea 
                      value={rejectionNote}
                      onChange={e => setRejectionNote(e.target.value)}
                      className="w-full border border-slate-200 bg-slate-50 p-4 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 transition-all h-32 resize-none placeholder:text-slate-400"
                      placeholder="e.g. Current resources are allocated to critical zones. Monitor and re-request in 2 hours."
                    />
                </div>

                <div className="flex gap-4 pt-4 border-t border-slate-100">
                    <button onClick={() => setRejectingReq(null)} className="px-6 py-3 bg-white border border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all flex-1">Cancel</button>
                    <button 
                      disabled={!rejectionNote || processing}
                      onClick={handleReject}
                      className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-red-500/20 hover:-translate-y-0.5 flex-1 disabled:opacity-50 disabled:hover:translate-y-0"
                    >
                        {processing ? 'REJECTING...' : 'CONFIRM REJECTION'}
                    </button>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default DeploymentApprovals;
