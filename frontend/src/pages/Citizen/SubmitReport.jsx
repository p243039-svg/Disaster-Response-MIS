import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const SubmitReport = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    location: '',
    disaster_type: '',
    severity: '',
    description: '',
    citizen_name: user?.name || '',
    reporter_contact: user?.phone || ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [reportId, setReportId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.description.length < 20) {
      setError('Please provide a more detailed description (min 20 characters).');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await API.post('/emergency', form);
      setReportId(`RPT-${String(res.data.report_id).padStart(5, '0')}`);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 animate-in zoom-in-95 duration-500">
        <div className="w-24 h-24 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(16,185,129,0.2)]">
          <span className="material-symbols-outlined text-6xl" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
        </div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight text-center">Report Transmitted</h1>
        <p className="text-slate-500 text-lg mt-3 text-center max-w-md">Your emergency report has been received by the Command Center. Support is being coordinated.</p>
        
        <div className="mt-10 p-8 bg-white border border-slate-200 rounded-3xl shadow-xl shadow-slate-200/50 text-center w-full max-w-sm">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Tracking Reference</p>
           <p className="text-4xl font-black text-blue-600 tracking-wider font-mono">{reportId}</p>
        </div>

        <div className="mt-12 flex gap-4">
           <button onClick={() => navigate('/citizen/dashboard')} className="px-8 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-900/20">
              Go to Dashboard
           </button>
           <button onClick={() => setSubmitted(false)} className="px-8 py-4 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 transition-all active:scale-95">
              New Report
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 animate-in fade-in duration-500">
      <div className="mb-10">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Submit Emergency Report</h1>
        <p className="text-slate-500 mt-2 text-lg font-medium">Coordinate directly with emergency services by providing accurate details.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-2xl shadow-slate-200/60 overflow-hidden">
        <div className="flex flex-col lg:flex-row">
           
           {/* Form Section */}
           <div className="flex-1 p-8 md:p-12">
              <form onSubmit={handleSubmit} className="space-y-8">
                {error && (
                  <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-sm font-bold rounded-2xl flex items-center gap-3 animate-pulse">
                    <span className="material-symbols-outlined">error</span>
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Current Location *</label>
                    <div className="relative group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 group-focus-within:text-blue-500 transition-colors">location_on</span>
                      <input 
                        type="text" required value={form.location} 
                        onChange={e => setForm({...form, location: e.target.value})}
                        placeholder="Street, City or Landmark"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Disaster Category *</label>
                    <div className="relative group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 group-focus-within:text-blue-500 transition-colors">category</span>
                      <select 
                        required value={form.disaster_type} 
                        onChange={e => setForm({...form, disaster_type: e.target.value})}
                        className="w-full pl-12 pr-10 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold outline-none appearance-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                      >
                        <option value="">Select Incident Type</option>
                        <option value="Flood">Flood / Water Surge</option>
                        <option value="Earthquake">Earthquake / Tremors</option>
                        <option value="Fire">Fire Outbreak</option>
                        <option value="Landslide">Landslide / Erosion</option>
                        <option value="Medical">Mass Medical Emergency</option>
                        <option value="Other">Other Emergency</option>
                      </select>
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 pointer-events-none">expand_more</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Severity Assessment *</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {['Low', 'Medium', 'High', 'Critical'].map(s => (
                      <label key={s} className={`relative flex flex-col items-center justify-center p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                        form.severity === s 
                          ? (s === 'Critical' ? 'bg-red-50 border-red-500 text-red-600' : 'bg-blue-50 border-blue-500 text-blue-600')
                          : 'bg-white border-slate-100 hover:border-slate-300 text-slate-500'
                      }`}>
                        <input type="radio" name="severity" value={s} required className="hidden" onChange={e => setForm({...form, severity: e.target.value})} />
                        <span className={`text-xs font-black uppercase tracking-tighter ${form.severity === s ? 'scale-110' : ''} transition-transform`}>{s}</span>
                        {s === 'Critical' && <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full animate-ping opacity-20"></span>}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Detailed Situation *</label>
                  <textarea 
                    required minLength={20} value={form.description} 
                    onChange={e => setForm({...form, description: e.target.value})}
                    placeholder="Describe the current situation, number of people at risk, and what resources are needed immediately..."
                    className="w-full p-6 bg-slate-50 border border-slate-200 rounded-3xl text-sm font-medium outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all h-40 resize-none leading-relaxed"
                  />
                </div>

                <div className="pt-4">
                  <button 
                    type="submit" disabled={loading}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-5 rounded-[1.5rem] flex items-center justify-center gap-3 active:scale-[0.98] transition-all shadow-xl shadow-red-600/20 disabled:opacity-60 text-lg tracking-tight"
                  >
                    <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                    {loading ? 'TRANSMITTING...' : 'TRANSMIT EMERGENCY ALERT'}
                  </button>
                  <p className="text-center text-slate-400 text-[10px] mt-4 font-bold uppercase tracking-widest">Authorized emergency communication only</p>
                </div>
              </form>
           </div>

           {/* Sidebar Info Section */}
           <div className="lg:w-80 bg-slate-50 p-8 md:p-12 flex flex-col justify-between border-l border-slate-100">
              <div className="space-y-8">
                 <div className="space-y-3">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-blue-600">
                       <span className="material-symbols-outlined">verified_user</span>
                    </div>
                    <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">Verified Reporting</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-medium">Your account details will be attached to this report to prevent fraudulent alerts.</p>
                 </div>

                 <div className="space-y-3">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-amber-600">
                       <span className="material-symbols-outlined">support_agent</span>
                    </div>
                    <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">24/7 Response</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-medium">Operators are standing by to triage your report and deploy rescue teams.</p>
                 </div>

                 <div className="p-6 bg-slate-900 rounded-[2rem] text-white">
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-4">Direct Lines</p>
                    <div className="space-y-4">
                       <div className="flex justify-between items-center border-b border-white/10 pb-3">
                          <span className="text-xs font-bold text-slate-400">Rescue</span>
                          <span className="text-lg font-black text-white">1122</span>
                       </div>
                       <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-400">Fire</span>
                          <span className="text-lg font-black text-white">16</span>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="mt-12">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">NexusMIS Integrity</p>
                 <div className="flex gap-2 mt-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span className="w-2 h-2 rounded-full bg-slate-200"></span>
                    <span className="w-2 h-2 rounded-full bg-slate-200"></span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SubmitReport;
