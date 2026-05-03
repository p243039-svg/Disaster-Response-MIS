import { useState, useEffect } from 'react';
import API from '../../services/api';

const ActivityLog = () => {
  const [logs, setLogs] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ assignment_id: '', action_taken: '', resources_consumed: [{ type: '', quantity: 1 }] });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [logRes, assignRes] = await Promise.all([
        API.get('/field/logs'),
        API.get('/field/assignments')
      ]);
      setLogs(logRes.data);
      setAssignments(assignRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/field/logs', form);
      setForm({ assignment_id: '', action_taken: '', resources_consumed: [{ type: '', quantity: 1 }] });
      await fetchData();
      alert('Activity successfully logged.');
    } catch (err) { 
      alert('Failed to log activity'); 
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse tracking-widest uppercase text-[10px]">Loading Activity Ledger...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-600 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">history_edu</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-1">Operational Audit</p>
          <h1 className="text-xl font-black tracking-tight">Field Action Feed</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Official ledger of tactical actions and deployments</p>
        </div>

        <div className="flex gap-4 mt-6 md:mt-0 relative z-10">
            <div className="bg-white/10 px-6 py-3 rounded-xl border border-white/10 backdrop-blur-md">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Total Entries</p>
                <p className="text-2xl font-black">{logs.length}</p>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Input Section */}
        <div className="lg:col-span-4">
            <div className="bg-white p-8 border border-slate-200 rounded-2xl shadow-sm sticky top-6">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2 mb-8">
                    <span className="w-2 h-2 bg-emerald-600 rounded-full"></span>
                    Log New Action
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Assignment Ref</label>
                        <select 
                            required 
                            className="w-full border border-slate-200 p-3.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-50 focus:border-emerald-400 outline-none transition-all" 
                            value={form.assignment_id} 
                            onChange={e => setForm({...form, assignment_id: e.target.value})}
                        >
                            <option value="">Select Target Mission</option>
                            {assignments.map(a => (
                                <option key={a.assignment_id} value={a.assignment_id}>
                                    ID #{a.report_id} - {a.location}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div>
                        <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Tactical Action Description</label>
                        <textarea 
                            required 
                            placeholder="Detail the operational steps taken..." 
                            className="w-full border border-slate-200 p-3.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-50 h-40 resize-none focus:border-emerald-400 outline-none transition-all" 
                            value={form.action_taken} 
                            onChange={e => setForm({...form, action_taken: e.target.value})}
                        ></textarea>
                    </div>
                    
                    <button 
                        type="submit" 
                        disabled={submitting}
                        className="w-full bg-slate-900 text-white font-black text-xs uppercase tracking-widest py-4 rounded-xl shadow-lg hover:bg-slate-800 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {submitting ? (
                            <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                        ) : (
                            <span className="material-symbols-outlined text-[18px]">add_task</span>
                        )}
                        {submitting ? 'RECORDING...' : 'SAVE TO LEDGER'}
                    </button>
                </form>
            </div>
        </div>

        {/* Timeline Section */}
        <div className="lg:col-span-8">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col min-h-[700px]">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 bg-emerald-600 rounded-full"></span>
                        Historical Timeline
                    </h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50/30 relative">
                    <div className="absolute left-[47px] top-8 bottom-8 w-0.5 bg-slate-200 z-0"></div>
                    
                    {logs.map((log, i) => (
                        <div key={log.log_id} className="relative z-10 flex gap-8 group">
                            <div className="flex flex-col items-center">
                                <div className="w-10 h-10 rounded-xl bg-white border-2 border-emerald-500 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                                    <span className="material-symbols-outlined text-[18px] text-emerald-600 font-bold">verified</span>
                                </div>
                            </div>
                            
                            <div className="flex-1 border border-slate-100 p-6 rounded-2xl bg-white shadow-sm hover:shadow-md transition-all">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="px-3 py-1 bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-500">
                                        Mission Ref: {log.record_id}
                                    </span>
                                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                        <span className="material-symbols-outlined text-[14px]">schedule</span>
                                        {new Date(log.logged_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                                    </div>
                                </div>
                                <p className="text-sm text-slate-700 font-medium leading-relaxed bg-slate-50/50 p-4 rounded-xl border border-slate-50">
                                    {log.new_value}
                                </p>
                            </div>
                        </div>
                    ))}
                    
                    {logs.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-24 opacity-20">
                            <span className="material-symbols-outlined text-6xl mb-2">history_toggle_off</span>
                            <p className="text-sm font-black uppercase tracking-widest">No timeline activity found</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityLog;
