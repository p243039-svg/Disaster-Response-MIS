import { useState, useEffect } from 'react';
import API from '../../services/api';

const DeploymentApprovals = ({ embedded = false }) => {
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
    } catch (err) {
      alert('Rejection failed');
    } finally { setProcessing(false); }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
      <div className="w-10 h-10 border-4 border-white/5 border-t-amber-500 rounded-full animate-spin"></div>
      <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[9px] animate-pulse">Syncing Deployment Queue...</p>
    </div>
  );

  return (
    <div className={`space-y-6 animate-in fade-in duration-500 ${embedded ? '' : 'max-w-[1600px] mx-auto w-full py-6'}`}>
      
      {!embedded && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-950 p-8 rounded-2xl shadow-2xl relative overflow-hidden text-white border border-white/5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-10 pointer-events-none"></div>
          <div className="relative z-10">
            <p className="text-[10px] text-amber-400 font-black uppercase tracking-[0.2em] mb-1">Strategic Oversight</p>
            <h1 className="text-xl font-black tracking-tight uppercase">Deployment Authorizations</h1>
            <p className="text-slate-400 font-bold mt-1 text-xs uppercase tracking-widest opacity-80">Pending Field Asset Requests</p>
          </div>
        </div>
      )}

      {/* Requests Table */}
      <div className="bg-slate-900/40 border border-white/5 rounded-2xl overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-black/40 border-b border-white/5">
                <th className="py-5 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Field Officer</th>
                <th className="py-5 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Incident Zone</th>
                <th className="py-5 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Strategic Reason</th>
                <th className="py-5 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Timestamp</th>
                <th className="py-5 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Operational Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {requests.map((r) => (
                <tr key={r.req_id} className="hover:bg-white/5 transition-colors group">
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-white flex items-center justify-center font-black text-xs uppercase shadow-inner">
                            {r.requested_by_name?.charAt(0)}
                        </div>
                        <div>
                            <p className="text-[11px] font-black text-white uppercase tracking-widest">{r.requested_by_name}</p>
                            <p className="text-[9px] font-black tracking-widest text-slate-500 uppercase mt-0.5">Tactical Comms</p>
                        </div>
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <div className="text-[11px] font-black text-white uppercase tracking-widest">{r.location}</div>
                    <div className="text-[9px] font-black tracking-widest text-blue-400 uppercase mt-1 opacity-70">{r.disaster_type}</div>
                  </td>
                  <td className="py-5 px-6">
                    <p className="text-xs text-slate-400 font-bold italic max-w-md line-clamp-2">"{r.request_note}"</p>
                  </td>
                  <td className="py-5 px-6">
                    <div className="text-[11px] font-black text-white uppercase tracking-widest">
                      {new Date(r.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="text-[9px] font-black text-slate-500 tracking-widest mt-1 uppercase">
                      {new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </td>
                  <td className="py-5 px-6 text-right">
                    <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => setApprovingReq(r)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[9px] uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-emerald-600/20"
                        >Approve</button>
                        <button 
                          onClick={() => setRejectingReq(r)}
                          className="px-4 py-2 bg-white/5 border border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500 font-black text-[9px] uppercase tracking-widest rounded-xl transition-all"
                        >Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr>
                    <td colSpan={5} className="py-20 text-center">
                        <span className="material-symbols-outlined text-slate-700 text-6xl mb-4">verified_user</span>
                        <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[10px]">Strategic Queue Cleared</p>
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Approval Modal (Team Selection) */}
      {approvingReq && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#0f172a] max-w-md w-full rounded-3xl relative animate-in zoom-in-95 duration-200 shadow-2xl border border-white/10 overflow-hidden">
            <div className="bg-emerald-600 p-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl opacity-20 -mr-16 -mt-16"></div>
               <div className="relative z-10 flex justify-between items-start text-white">
                  <div>
                    <p className="text-[10px] text-emerald-100 font-black uppercase tracking-[0.2em] mb-1">Authorization Hub</p>
                    <h3 className="text-2xl font-black tracking-tight">Dispatch Authorization</h3>
                    <p className="text-[11px] text-emerald-100 font-black uppercase tracking-widest mt-1 opacity-80">Zone: {approvingReq.location}</p>
                  </div>
                  <button onClick={() => setApprovingReq(null)} className="hover:rotate-90 transition-transform">
                    <span className="material-symbols-outlined">close</span>
                  </button>
               </div>
            </div>

            <div className="p-8 space-y-6">
                <div className="space-y-3">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Assign Tactical Unit</label>
                    <select 
                      value={selectedTeam}
                      onChange={e => setSelectedTeam(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-emerald-500 transition-all appearance-none"
                    >
                        <option value="" className="bg-slate-900">SELECT READY UNIT...</option>
                        {availableTeams.map(t => (
                            <option key={t.team_id} value={t.team_id} className="bg-slate-900">
                               {t.team_name} ({t.team_type} - {t.current_location || 'BASE'})
                            </option>
                        ))}
                    </select>
                    {availableTeams.length === 0 && <p className="text-red-500 text-[10px] font-black tracking-widest uppercase mt-2">Zero tactical units available for deployment.</p>}
                </div>

                <button 
                  disabled={!selectedTeam || processing}
                  onClick={handleApprove}
                  className="w-full px-6 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-emerald-600/20"
                >
                    {processing ? 'AUTHORIZING...' : 'CONFIRM STRATEGIC DEPLOYMENT'}
                </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectingReq && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#0f172a] max-w-md w-full rounded-3xl relative animate-in zoom-in-95 duration-200 shadow-2xl border border-white/10 overflow-hidden">
            <div className="bg-red-600 p-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl opacity-20 -mr-16 -mt-16"></div>
               <div className="relative z-10 flex justify-between items-start text-white">
                  <div>
                    <p className="text-[10px] text-red-100 font-black uppercase tracking-[0.2em] mb-1">Strategic Denial</p>
                    <h3 className="text-2xl font-black tracking-tight">Deny Deployment</h3>
                    <p className="text-[11px] text-red-100 font-black uppercase tracking-widest mt-1 opacity-80">Zone: {rejectingReq.location}</p>
                  </div>
                  <button onClick={() => setRejectingReq(null)} className="hover:rotate-90 transition-transform">
                    <span className="material-symbols-outlined">close</span>
                  </button>
               </div>
            </div>

            <div className="p-8 space-y-6">
                <div className="space-y-3">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Justification Protocol</label>
                    <textarea 
                      value={rejectionNote}
                      onChange={e => setRejectionNote(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-red-500 transition-all h-32 resize-none placeholder:text-slate-600"
                      placeholder="ENTER STRATEGIC DENIAL REASON..."
                    />
                </div>

                <button 
                  disabled={!rejectionNote || processing}
                  onClick={handleReject}
                  className="w-full px-6 py-4 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-red-600/20"
                >
                    {processing ? 'DENYING...' : 'CONFIRM DENIAL'}
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeploymentApprovals;
