import { useState, useEffect } from 'react';
import API from '../../services/api';

const MyAssignments = ({ embedded = false }) => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  
  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const res = await API.get('/field/assignments');
      setAssignments(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleUpdateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      await API.put(`/field/assignments/${id}/status`, { status });
      await fetchAssignments();
    } catch (err) { 
      console.error(err); 
      alert('Failed to update status'); 
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
      <div className="w-10 h-10 border-4 border-white/5 border-t-blue-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[9px] animate-pulse">Syncing Assignments...</p>
    </div>
  );

  return (
    <div className={`space-y-6 animate-in fade-in duration-500 ${embedded ? '' : 'max-w-[1600px] mx-auto w-full py-6'}`}>
      
      {!embedded && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-950 p-8 rounded-3xl shadow-2xl relative overflow-hidden text-white border border-white/5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-10 pointer-events-none"></div>
          <div className="relative z-10">
            <p className="text-[10px] text-blue-400 font-black uppercase tracking-[0.2em] mb-1">Mission Logistics</p>
            <h1 className="text-xl font-black tracking-tight uppercase">Operational Assignments</h1>
            <p className="text-slate-400 font-bold mt-1 text-xs uppercase tracking-widest opacity-80">Track and manage your active field operations</p>
          </div>
        </div>
      )}

      <div className="bg-slate-900/40 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-black/40 border-b border-white/5">
                <th className="py-5 px-8 text-[10px] font-black uppercase tracking-widest text-slate-500">Ref ID</th>
                <th className="py-5 px-8 text-[10px] font-black uppercase tracking-widest text-slate-500">Target Zone</th>
                <th className="py-5 px-8 text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Tactical Status</th>
                <th className="py-5 px-8 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Workflow Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {assignments.map(a => (
                <tr key={a.assignment_id} className="hover:bg-white/5 transition-colors group">
                  <td className="py-5 px-8">
                    <span className="text-[11px] font-black text-blue-400 tracking-widest">
                      #RPT-{String(a.report_id).padStart(5, '0')}
                    </span>
                  </td>
                  <td className="py-5 px-8">
                    <div className="flex flex-col">
                        <span className="text-[11px] font-black text-white uppercase tracking-widest">{a.location}</span>
                        <div className="flex items-center gap-2 mt-1 opacity-70">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{a.disaster_type}</span>
                            <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
                            <span className={`text-[9px] font-black uppercase tracking-tight ${
                                a.severity === 'High' || a.severity === 'Critical' ? 'text-red-500' : 'text-amber-500'
                            }`}>{a.severity} Priority</span>
                        </div>
                    </div>
                  </td>
                  <td className="py-5 px-8 text-center">
                     <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                        a.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                        a.status === 'InProgress' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                        'bg-slate-700/20 text-slate-400 border-white/10'
                     }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                            a.status === 'Completed' ? 'bg-emerald-500' : 
                            a.status === 'InProgress' ? 'bg-blue-500 animate-pulse' : 'bg-slate-500'
                        }`}></span>
                        {a.status}
                     </span>
                  </td>
                  <td className="py-5 px-8 text-right">
                    <div className="flex justify-end gap-2">
                        {a.status !== 'Completed' ? (
                            <select 
                                disabled={updatingId === a.assignment_id}
                                onChange={(e) => handleUpdateStatus(a.assignment_id, e.target.value)}
                                value={a.status}
                                className="bg-black/40 border border-white/10 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl focus:border-blue-500 outline-none transition-all cursor-pointer hover:bg-black/60 text-white disabled:opacity-50"
                            >
                                <option value="Assigned" className="bg-slate-900">ASSIGNED</option>
                                <option value="InProgress" className="bg-slate-900">IN PROGRESS</option>
                                <option value="Completed" className="bg-slate-900">MARK COMPLETED</option>
                            </select>
                        ) : (
                            <div className="flex items-center gap-2 text-emerald-500 font-black text-[9px] uppercase tracking-widest px-4 py-2 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
                                <span className="material-symbols-outlined text-[16px]">verified</span>
                                MISSION COMPLETE
                            </div>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
              {assignments.length === 0 && (
                <tr>
                  <td colSpan="4" className="py-20 text-center">
                    <span className="material-symbols-outlined text-slate-700 text-6xl mb-4">assignment_late</span>
                    <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[10px]">Strategic queue empty</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MyAssignments;
