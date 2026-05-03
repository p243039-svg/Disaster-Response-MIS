import { useState, useEffect } from 'react';
import API from '../../services/api';

const ResourceRequest = () => {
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
      // Load both independently so one failure doesn't block the other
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
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-amber-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse tracking-widest uppercase text-[10px]">Loading Requisitions...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">inventory_2</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest mb-1">Logistics Management</p>
          <h1 className="text-xl font-black tracking-tight">Resource Requisition</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Secure supply chain portal for field operations</p>
        </div>

        <div className="flex gap-4 mt-6 md:mt-0 relative z-10">
            <div className="bg-white/10 px-6 py-3 rounded-xl border border-white/10 backdrop-blur-md">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Pending Req.</p>
                <p className="text-2xl font-black">{requests.filter(r => r.status === 'Pending').length}</p>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Form Section */}
        <div className="lg:col-span-5">
            <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm sticky top-6">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2 mb-8">
                    <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
                    Requisition Form
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Linked Assignment</label>
                        <select 
                            required 
                            className="w-full border border-slate-200 p-3.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none transition-all" 
                            value={form.report_id} 
                            onChange={e => setForm({...form, report_id: e.target.value})}
                        >
                            <option value="">Select Target Mission</option>
                            {assignments.map(a => (
                                <option key={a.assignment_id} value={a.report_id}>
                                    ID #{a.report_id} - {a.location}
                                </option>
                            ))}
                            {assignments.length === 0 && <option disabled>No missions found</option>}
                        </select>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Resource Category</label>
                            <select 
                                className="w-full border border-slate-200 p-3.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none transition-all" 
                                value={form.resource_type} 
                                onChange={e => setForm({...form, resource_type: e.target.value})}
                            >
                                <option value="Food">Food / Rations</option>
                                <option value="Water">Clean Water Supply</option>
                                <option value="Medicine">Medical / First Aid</option>
                                <option value="Shelter Equipment">Emergency Shelter</option>
                                <option value="Tools">Rescue Tools & Gear</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Quantity</label>
                            <input 
                                type="number" min="1" required 
                                className="w-full border border-slate-200 p-3.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-50 focus:border-amber-400 outline-none transition-all" 
                                value={form.quantity} 
                                onChange={e => setForm({...form, quantity: e.target.value})} 
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Unit</label>
                            <input 
                                type="text" placeholder="kg, boxes, units" required 
                                className="w-full border border-slate-200 p-3.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-50 focus:border-amber-400 outline-none transition-all" 
                                value={form.unit} 
                                onChange={e => setForm({...form, unit: e.target.value})} 
                            />
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Need Justification</label>
                        <textarea 
                            required 
                            placeholder="Provide operational context for this request..." 
                            className="w-full border border-slate-200 p-3.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-50 h-32 resize-none focus:border-amber-400 outline-none transition-all" 
                            value={form.justification} 
                            onChange={e => setForm({...form, justification: e.target.value})}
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
                            <span className="material-symbols-outlined text-[18px]">send</span>
                        )}
                        {submitting ? 'PROCESSING...' : 'SUBMIT REQUISITION'}
                    </button>
                </form>
            </div>
        </div>
        
        {/* History Section */}
        <div className="lg:col-span-7">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden min-h-[600px] flex flex-col">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 bg-slate-400 rounded-full"></span>
                        Request History
                    </h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30">
                    {requests.map(r => (
                        <div key={r.req_id} className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex flex-col">
                                    <span className="text-sm font-black text-slate-800 tracking-tight">{r.request_note}</span>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Incident: {r.location || 'Tactical Reserve'}</span>
                                </div>
                                <span className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-widest rounded-lg border shadow-sm ${
                                    r.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                                    r.status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200' : 
                                    'bg-amber-50 text-amber-700 border-amber-200'
                                }`}>
                                    {r.status}
                                </span>
                            </div>
                            
                            <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center">
                                        <span className="material-symbols-outlined text-[14px] text-slate-400">calendar_today</span>
                                    </div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                        {new Date(r.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </span>
                                </div>
                                
                                {r.status === 'Rejected' && r.response_note && (
                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50/50 rounded-lg border border-red-100/50">
                                        <span className="material-symbols-outlined text-[14px] text-red-400">info</span>
                                        <span className="text-[10px] font-bold text-red-600 truncate max-w-[200px]">{r.response_note}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {requests.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 opacity-20">
                            <span className="material-symbols-outlined text-6xl mb-2">history</span>
                            <p className="text-sm font-black uppercase tracking-widest">No requisitions found</p>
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
