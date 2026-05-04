import { useState, useEffect } from 'react';
import API from '../../services/api';

const ActivityLog = ({ embedded = false }) => {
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
    <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
      <div className="w-10 h-10 border-4 border-white/5 border-t-emerald-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[9px] animate-pulse">Syncing Tactical Ledger...</p>
    </div>
  );

  return (
    <div className={`space-y-6 animate-in fade-in duration-500 ${embedded ? '' : 'max-w-[1600px] mx-auto w-full py-6'}`}>
      
      {!embedded && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-950 p-8 rounded-3xl shadow-2xl relative overflow-hidden text-white border border-white/5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-10 pointer-events-none"></div>
          <div className="relative z-10">
            <p className="text-[10px] text-emerald-400 font-black uppercase tracking-[0.2em] mb-1">Operational Audit</p>
            <h1 className="text-xl font-black tracking-tight uppercase">Activity Ledger</h1>
            <p className="text-slate-400 font-bold mt-1 text-xs uppercase tracking-widest opacity-80">Official record of field operations</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Input Section */}
        <div className="xl:col-span-4">
            <div className="bg-slate-900/40 border border-white/5 p-8 rounded-3xl backdrop-blur-md shadow-2xl sticky top-6">
                <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-3 mb-8">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                    Log Tactical Action
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2.5 ml-1">Mission Context</label>
                        <select 
                            required 
                            className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-[11px] font-black uppercase tracking-widest text-white focus:border-emerald-500 transition-all appearance-none outline-none" 
                            value={form.assignment_id} 
                            onChange={e => setForm({...form, assignment_id: e.target.value})}
                        >
                            <option value="" className="bg-slate-900">SELECT TARGET MISSION...</option>
                            {assignments.map(a => (
                                <option key={a.assignment_id} value={a.assignment_id} className="bg-slate-900">
                                    ID #{a.report_id} - {a.location}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div>
                        <label className="block text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2.5 ml-1">Operational Summary</label>
                        <textarea 
                            required 
                            placeholder="DETAIL FIELD ACTIONS..." 
                            className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-[11px] font-black uppercase tracking-widest text-white h-48 resize-none focus:border-emerald-500 outline-none transition-all placeholder:text-slate-600" 
                            value={form.action_taken} 
                            onChange={e => setForm({...form, action_taken: e.target.value})}
                        ></textarea>
                    </div>
                    
                    <button 
                        type="submit" 
                        disabled={submitting}
                        className="w-full bg-emerald-600 text-white font-black text-[10px] uppercase tracking-[0.2em] py-4 rounded-2xl shadow-lg shadow-emerald-600/20 hover:bg-emerald-500 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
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
        <div className="xl:col-span-8">
            <div className="bg-slate-900/40 border border-white/5 rounded-3xl overflow-hidden min-h-[700px] flex flex-col backdrop-blur-md shadow-2xl">
                <div className="p-8 border-b border-white/5 bg-black/20 flex justify-between items-center">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                        <span className="material-symbols-outlined text-[18px]">timeline</span>
                        Mission Timeline
                    </h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-8 space-y-8 relative scrollbar-thin scrollbar-thumb-white/5">
                    <div className="absolute left-[47px] top-8 bottom-8 w-px bg-white/5 z-0"></div>
                    
                    {logs.map((log, i) => (
                        <div key={log.log_id} className="relative z-10 flex gap-8 group">
                            <div className="flex flex-col items-center">
                                <div className="w-10 h-10 rounded-xl bg-slate-900 border border-emerald-500/30 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:border-emerald-500 transition-all">
                                    <span className="material-symbols-outlined text-[18px] text-emerald-500">verified</span>
                                </div>
                            </div>
                            
                            <div className="flex-1 border border-white/5 p-6 rounded-2xl bg-white/5 shadow-inner hover:border-white/10 transition-all">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="px-3 py-1 bg-black/40 border border-white/5 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-500">
                                        RECORDS: #{log.record_id}
                                    </span>
                                    <div className="flex items-center gap-2 text-[9px] font-black text-slate-600 uppercase tracking-widest">
                                        <span className="material-symbols-outlined text-[14px]">schedule</span>
                                        {new Date(log.logged_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                                    </div>
                                </div>
                                <p className="text-[11px] text-slate-300 font-bold leading-relaxed bg-black/20 p-5 rounded-2xl border border-white/5 italic">
                                    "{log.new_value}"
                                </p>
                            </div>
                        </div>
                    ))}
                    
                    {logs.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-32 opacity-20">
                            <span className="material-symbols-outlined text-6xl mb-4">history_toggle_off</span>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em]">Zero timeline activity detected</p>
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
