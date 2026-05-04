import { useState, useEffect } from 'react';
import API from '../../services/api';

const ResourceRequest = ({ embedded = false }) => {
  const [requests, setRequests] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ report_id: '', resource_type: 'Food', quantity: 1, unit: 'kg', justification: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      API.get('/field/requests').then(res => setRequests(res.data)).catch(console.error);
      API.get('/field/assignments').then(res => setAssignments(res.data)).catch(console.error);
    } catch (err) { 
      console.error(err); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/field/requests', form);
      setForm({ ...form, quantity: 1, justification: '' });
      await fetchData();
      alert('Request submitted successfully.');
    } catch (err) { 
      console.error(err); 
      alert('Failed to submit request'); 
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
      <div className="w-10 h-10 border-4 border-white/5 border-t-amber-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[9px] animate-pulse">Syncing Logistics...</p>
    </div>
  );

  return (
    <div className={`space-y-6 animate-in fade-in duration-500 ${embedded ? '' : 'max-w-[1600px] mx-auto w-full py-6'}`}>
      
      {!embedded && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-950 p-8 rounded-3xl shadow-2xl relative overflow-hidden text-white border border-white/5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-10 pointer-events-none"></div>
          <div className="relative z-10">
            <p className="text-[10px] text-amber-400 font-black uppercase tracking-[0.2em] mb-1">Logistics & Supply</p>
            <h1 className="text-xl font-black tracking-tight uppercase">Resource Requisition</h1>
            <p className="text-slate-400 font-bold mt-1 text-xs uppercase tracking-widest opacity-80">Secure supply chain portal for field operations</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Form Section */}
        <div className="xl:col-span-5">
            <div className="bg-slate-900/40 border border-white/5 p-8 rounded-3xl backdrop-blur-md shadow-2xl sticky top-6">
                <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-3 mb-8">
                    <span className="w-2 h-2 bg-amber-500 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.5)]"></span>
                    Requisition Terminal
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2.5 ml-1">Linked Mission</label>
                        <select 
                            required 
                            className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-[11px] font-black uppercase tracking-widest text-white focus:border-amber-500 transition-all appearance-none outline-none" 
                            value={form.report_id} 
                            onChange={e => setForm({...form, report_id: e.target.value})}
                        >
                            <option value="" className="bg-slate-900">SELECT TARGET MISSION...</option>
                            {assignments.map(a => (
                                <option key={a.assignment_id} value={a.report_id} className="bg-slate-900">
                                    RPT-{String(a.report_id).padStart(5, '0')} | {a.location}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2.5 ml-1">Resource Class</label>
                            <select 
                                className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-[11px] font-black uppercase tracking-widest text-white focus:border-amber-500 transition-all appearance-none outline-none" 
                                value={form.resource_type} 
                                onChange={e => setForm({...form, resource_type: e.target.value})}
                            >
                                <option value="Food" className="bg-slate-900">FOOD / RATIONS</option>
                                <option value="Water" className="bg-slate-900">CLEAN WATER SUPPLY</option>
                                <option value="Medicine" className="bg-slate-900">MEDICAL / FIRST AID</option>
                                <option value="Shelter Equipment" className="bg-slate-900">EMERGENCY SHELTER</option>
                                <option value="Tools" className="bg-slate-900">RESCUE TOOLS & GEAR</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2.5 ml-1">Quantity</label>
                            <input 
                                type="number" min="1" required 
                                className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-[11px] font-black uppercase tracking-widest text-white focus:border-amber-500 transition-all outline-none" 
                                value={form.quantity} 
                                onChange={e => setForm({...form, quantity: e.target.value})} 
                            />
                        </div>
                        <div>
                            <label className="block text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2.5 ml-1">Unit Type</label>
                            <input 
                                type="text" placeholder="KG, BOXES..." required 
                                className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-[11px] font-black uppercase tracking-widest text-white focus:border-amber-500 transition-all outline-none placeholder:text-slate-600" 
                                value={form.unit} 
                                onChange={e => setForm({...form, unit: e.target.value.toUpperCase()})} 
                            />
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2.5 ml-1">Operational Justification</label>
                        <textarea 
                            required 
                            placeholder="PROVIDE STRATEGIC CONTEXT..." 
                            className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-[11px] font-black uppercase tracking-widest text-white h-32 resize-none focus:border-amber-500 outline-none transition-all placeholder:text-slate-600" 
                            value={form.justification} 
                            onChange={e => setForm({...form, justification: e.target.value})}
                        ></textarea>
                    </div>
                    
                    <button 
                        type="submit" 
                        disabled={submitting}
                        className="w-full bg-amber-600 text-white font-black text-[10px] uppercase tracking-[0.2em] py-4 rounded-2xl shadow-lg shadow-amber-600/20 hover:bg-amber-500 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                        {submitting ? (
                            <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                        ) : (
                            <span className="material-symbols-outlined text-[18px]">rocket_launch</span>
                        )}
                        {submitting ? 'TRANSMITTING...' : 'TRANSMIT REQUISITION'}
                    </button>
                </form>
            </div>
        </div>
        
        {/* History Section */}
        <div className="xl:col-span-7">
            <div className="bg-slate-900/40 border border-white/5 rounded-3xl overflow-hidden min-h-[600px] flex flex-col backdrop-blur-md shadow-2xl">
                <div className="p-8 border-b border-white/5 bg-black/20 flex justify-between items-center">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                        <span className="material-symbols-outlined text-[18px]">history</span>
                        Transmission History
                    </h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-8 space-y-4 scrollbar-thin scrollbar-thumb-white/5">
                    {requests.map(r => (
                        <div key={r.req_id} className="bg-white/5 border border-white/5 p-6 rounded-2xl shadow-inner hover:border-white/10 transition-all group">
                            <div className="flex justify-between items-start mb-6">
                                <div className="flex flex-col">
                                    <span className="text-[11px] font-black text-white uppercase tracking-widest mb-1.5">{r.request_note}</span>
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                       <span className="material-symbols-outlined text-[14px]">pin_drop</span>
                                       ZONE: {r.location || 'TACTICAL RESERVE'}
                                    </span>
                                </div>
                                <span className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-xl border shadow-sm ${
                                    r.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                                    r.status === 'Rejected' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                                    'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                }`}>
                                    {r.status}
                                </span>
                            </div>
                            
                            <div className="flex justify-between items-center pt-5 border-t border-white/5">
                                <div className="flex items-center gap-3">
                                    <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] flex items-center gap-2">
                                        <span className="material-symbols-outlined text-[14px]">schedule</span>
                                        {new Date(r.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </span>
                                </div>
                                
                                {r.status === 'Rejected' && r.response_note && (
                                    <div className="flex items-center gap-3 px-4 py-2 bg-red-500/5 rounded-xl border border-red-500/10">
                                        <span className="material-symbols-outlined text-[14px] text-red-500">warning</span>
                                        <span className="text-[9px] font-black text-red-400 uppercase tracking-widest truncate max-w-[250px]">{r.response_note}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {requests.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-32 opacity-30">
                            <span className="material-symbols-outlined text-6xl mb-4">inventory</span>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em]">Zero requisition transmissions</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceRequest;
