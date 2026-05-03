import { useState, useEffect } from 'react';
import API from '../../services/api';

const MyAssignments = () => {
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
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-sky-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse tracking-widest uppercase text-[10px]">Loading Assignments...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">assignment_turned_in</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-sky-400 font-bold uppercase tracking-widest mb-1">Operational Ledger</p>
          <h1 className="text-xl font-black tracking-tight">Mission Assignments</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Track and manage your active field operations</p>
        </div>

        <div className="flex gap-4 mt-6 md:mt-0 relative z-10">
            <div className="bg-white/10 px-6 py-3 rounded-xl border border-white/10 backdrop-blur-md">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Active Missions</p>
                <p className="text-2xl font-black">{assignments.filter(a => a.status !== 'Completed').length}</p>
            </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 bg-sky-500 rounded-full"></span>
                Operations Queue
            </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-5 px-8 text-[10px] font-black uppercase tracking-widest text-slate-400">Reference</th>
                <th className="py-5 px-8 text-[10px] font-black uppercase tracking-widest text-slate-400">Incident Details</th>
                <th className="py-5 px-8 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Status</th>
                <th className="py-5 px-8 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Workflow Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignments.map(a => (
                <tr key={a.assignment_id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="py-5 px-8">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-black border border-slate-200 shadow-sm">
                      #{a.report_id}
                    </span>
                  </td>
                  <td className="py-5 px-8">
                    <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-800">{a.location}</span>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{a.disaster_type}</span>
                            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                            <span className={`text-[10px] font-black uppercase tracking-tight ${
                                a.severity === 'High' || a.severity === 'Critical' ? 'text-red-500' : 'text-amber-500'
                            }`}>{a.severity} Priority</span>
                        </div>
                    </div>
                  </td>
                  <td className="py-5 px-8 text-center">
                     <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                        a.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                        a.status === 'InProgress' ? 'bg-sky-50 text-sky-700 border-sky-200' :
                        'bg-slate-100 text-slate-600 border-slate-200'
                     }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                            a.status === 'Completed' ? 'bg-emerald-500' : 
                            a.status === 'InProgress' ? 'bg-sky-500 animate-pulse' : 'bg-slate-400'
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
                                className="bg-white border border-slate-200 text-[11px] font-black uppercase tracking-widest px-4 py-2 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all cursor-pointer hover:border-sky-300 shadow-sm disabled:opacity-50"
                            >
                                <option value="Assigned">ASSIGNED</option>
                                <option value="InProgress">IN PROGRESS</option>
                                <option value="Completed">MARK COMPLETED</option>
                            </select>
                        ) : (
                            <div className="flex items-center gap-1 text-emerald-600 font-black text-[10px] uppercase tracking-widest mr-4">
                                <span className="material-symbols-outlined text-[18px]">verified</span>
                                Mission Accomplished
                            </div>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
              {assignments.length === 0 && (
                <tr>
                  <td colSpan="4" className="py-16 text-center">
                    <div className="flex flex-col items-center opacity-30">
                        <span className="material-symbols-outlined text-6xl mb-2">assignment_late</span>
                        <p className="text-sm font-bold uppercase tracking-[0.2em]">No active assignments found</p>
                    </div>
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
