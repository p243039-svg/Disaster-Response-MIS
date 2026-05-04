import { useState, useEffect } from 'react';
import API from '../../services/api';

const HospitalDashboard = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [admittingTo, setAdmittingTo] = useState(null);
  const [admissionForm, setAdmissionForm] = useState({
    patient_name: '',
    condition: 'Stable',
    report_id: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchHospitals();
    const interval = setInterval(fetchHospitals, 60000); // 1 min auto-refresh
    return () => clearInterval(interval);
  }, []);

  const fetchHospitals = async () => {
    setRefreshing(true);
    try {
      const res = await API.get('/hospital');
      setHospitals(res.data);
    } catch (err) { console.error(err); }
    finally { 
        setLoading(false); 
        setRefreshing(false);
    }
  };

  const handleAdmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/hospital/admit', {
        hospital_id: admittingTo.hospital_id,
        ...admissionForm
      });
      setAdmittingTo(null);
      setAdmissionForm({ patient_name: '', condition: 'Stable', report_id: '' });
      fetchHospitals();
      alert('Patient admitted successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Admission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const getOccupancyLevel = (avail, total) => {
    const pct = total > 0 ? ((total - avail) / total) * 100 : 0;
    if (pct > 90) return { color: 'text-red-500', bar: 'bg-red-500', label: 'CRITICAL', shadow: 'shadow-red-500/20' };
    if (pct > 70) return { color: 'text-amber-500', bar: 'bg-amber-500', label: 'SEVERE', shadow: 'shadow-amber-500/20' };
    return { color: 'text-emerald-500', bar: 'bg-emerald-500', label: 'STABLE', shadow: 'shadow-emerald-500/20' };
  };

  if (loading && hospitals.length === 0) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-white/5 border-t-blue-500 rounded-full animate-spin"></div>
      <p className="text-slate-400 font-medium animate-pulse uppercase tracking-[0.2em] text-[10px]">Syncing Facility Data...</p>
    </div>
  );

  const criticalHospitals = hospitals.filter(h => ((h.total_beds - h.available_beds) / h.total_beds) * 100 > 90);

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Tactical Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-950 p-8 rounded-2xl shadow-2xl relative overflow-hidden text-white border border-white/5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-10 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">local_hospital</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-blue-400 font-black uppercase tracking-[0.2em] mb-1">Sector Control</p>
          <h1 className="text-xl font-black tracking-tight">MEDICAL BED CAPACITY</h1>
          <p className="text-slate-400 font-bold mt-1 text-xs uppercase tracking-widest opacity-80">Real-time facility occupancy & redistribution</p>
        </div>
        
        <button onClick={fetchHospitals} disabled={refreshing} className="btn-secondary flex items-center gap-2 mt-6 md:mt-0">
            <span className={`material-symbols-outlined text-[18px] ${refreshing ? 'animate-spin' : ''}`}>sync</span>
            {refreshing ? 'SYNCING...' : 'REFRESH CAPACITY'}
        </button>
      </div>

      {/* Critical Alert Banner */}
      {criticalHospitals.length > 0 && (
        <div className="bg-red-600/10 border border-red-600/30 text-red-100 p-6 rounded-2xl flex items-center justify-between shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-5">
            <div className="w-12 h-12 bg-red-600 text-white rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.4)]">
              <span className="material-symbols-outlined text-2xl font-black">emergency_home</span>
            </div>
            <div>
                <p className="text-[11px] font-black uppercase tracking-[0.2em] mb-1 text-red-400">Tactical Redirection Required</p>
                <p className="text-sm font-bold">{criticalHospitals.length} facilities at &gt;90% capacity. Divert non-critical casualties to Sector B.</p>
            </div>
          </div>
        </div>
      )}

      {/* Hospital Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {hospitals.map(h => {
          const status = getOccupancyLevel(h.available_beds, h.total_beds);
          const occupancyPct = Math.round(((h.total_beds - h.available_beds) / h.total_beds) * 100);
          
          return (
            <div key={h.hospital_id} className="bg-gradient-to-br from-[#1a1c2c] to-[#0f101a] rounded-3xl flex flex-col border border-indigo-500/10 overflow-hidden group hover:border-indigo-500/40 transition-all duration-500 shadow-2xl relative">
              {/* Tactical Accent Line */}
              <div className={`absolute top-0 left-0 w-full h-1.5 ${status.bar} opacity-90 shadow-[0_0_15px_rgba(0,0,0,0.5)]`}></div>
              
              <div className="p-7 flex-1 space-y-7">
                <div className="flex justify-between items-start">
                    <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-inner group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-3xl">domain</span>
                    </div>
                    <span className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest bg-black/40 border border-indigo-500/20 backdrop-blur-md ${status.color}`}>
                        {status.label}: {occupancyPct}%
                    </span>
                </div>
                
                <div>
                    <h3 className="text-[15px] font-black text-white tracking-widest uppercase leading-tight group-hover:text-indigo-400 transition-colors">{h.name}</h3>
                    <p className="text-[10px] text-indigo-300/50 uppercase font-black tracking-[0.2em] mt-2 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px]">location_on</span>
                        {h.location}
                    </p>
                </div>

                <div className="space-y-4 bg-black/30 p-6 rounded-2xl border border-indigo-500/10 shadow-inner">
                    <div className="flex justify-between items-end">
                        <span className="text-[9px] font-black text-indigo-300/40 uppercase tracking-[0.2em]">Operational Load</span>
                        <span className={`text-2xl font-black tracking-tighter ${status.color}`}>
                           {h.available_beds} 
                           <span className="text-[11px] text-indigo-500/40 font-black ml-1 uppercase">/ {h.total_beds}</span>
                        </span>
                    </div>
                    <div className="w-full h-2 bg-black/50 rounded-full overflow-hidden shadow-inner border border-indigo-500/10">
                        <div 
                          className={`h-full transition-all duration-1000 ${status.bar}`}
                          style={{ width: `${occupancyPct}%` }}
                        ></div>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 text-center group-hover:bg-indigo-500/10 transition-colors">
                        <p className="text-[8px] text-indigo-300/40 font-black uppercase tracking-widest mb-1.5">Critical</p>
                        <p className="text-sm font-black text-red-500">{h.critical_count || 0}</p>
                    </div>
                    <div className="p-3 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 text-center group-hover:bg-indigo-500/10 transition-colors">
                        <p className="text-[8px] text-indigo-300/40 font-black uppercase tracking-widest mb-1.5">Severe</p>
                        <p className="text-sm font-black text-amber-500">{h.severe_count || 0}</p>
                    </div>
                    <div className="p-3 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 text-center group-hover:bg-indigo-500/10 transition-colors">
                        <p className="text-[8px] text-indigo-300/40 font-black uppercase tracking-widest mb-1.5">Stable</p>
                        <p className="text-sm font-black text-emerald-500">{h.stable_count || 0}</p>
                    </div>
                </div>
              </div>

              <div className="p-4 bg-black/40 border-t border-white/5 flex gap-2">
                <button 
                  disabled={h.available_beds <= 0}
                  onClick={() => setAdmittingTo(h)}
                  className="flex-1 btn-primary py-2.5 !text-[10px]"
                >
                    ASSIGN PATIENT
                </button>
                <button 
                  onClick={async () => {
                      const newTotal = prompt('Enter new total bed capacity:', h.total_beds);
                      if (newTotal) {
                          try {
                              await API.put(`/hospital/${h.hospital_id}/beds`, { total_beds: parseInt(newTotal) });
                              fetchHospitals();
                          } catch (err) { 
                              alert('Update failed: ' + (err.response?.data?.message || err.message)); 
                          }
                      }
                  }}
                  className="w-10 h-10 flex items-center justify-center rounded-xl border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white transition-all"
                >
                    <span className="material-symbols-outlined text-[18px]">edit_square</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Admission Modal */}
      {admittingTo && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#0f172a] max-w-md w-full rounded-3xl relative animate-in zoom-in-95 duration-200 shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10 overflow-hidden">
            <div className="bg-blue-600 p-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl opacity-20 -mr-16 -mt-16"></div>
               <div className="relative z-10 flex justify-between items-start">
                  <div>
                    <p className="text-[10px] text-blue-100 font-black uppercase tracking-[0.2em] mb-1">Casuality Intake</p>
                    <h3 className="text-2xl font-black text-white tracking-tight leading-tight">Admit Patient</h3>
                    <p className="text-[11px] text-blue-100 font-black uppercase tracking-widest mt-1 opacity-80">Ref: {admittingTo.name}</p>
                  </div>
                  <button onClick={() => setAdmittingTo(null)} className="text-white hover:rotate-90 transition-transform">
                    <span className="material-symbols-outlined">close</span>
                  </button>
               </div>
            </div>

            <form onSubmit={handleAdmit} className="p-8 space-y-6">
                <div className="space-y-4">
                    <div>
                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 pl-1">Patient Identity *</label>
                        <input 
                          type="text" required value={admissionForm.patient_name}
                          onChange={e => setAdmissionForm({...admissionForm, patient_name: e.target.value})}
                          className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all placeholder:text-slate-600" 
                          placeholder="ENTER FULL NAME"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 pl-1">Condition Status *</label>
                            <select 
                              value={admissionForm.condition}
                              onChange={e => setAdmissionForm({...admissionForm, condition: e.target.value})}
                              className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-blue-500 transition-all appearance-none"
                            >
                                <option value="Stable" className="bg-slate-900">STABLE</option>
                                <option value="Severe" className="bg-slate-900">SEVERE</option>
                                <option value="Critical" className="bg-slate-900">CRITICAL</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 pl-1">Tactical ID (Opt)</label>
                            <input 
                              type="text" value={admissionForm.report_id}
                              onChange={e => setAdmissionForm({...admissionForm, report_id: e.target.value})}
                              className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-600" 
                              placeholder="RPT-XXXXX"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex gap-4 pt-4">
                    <button type="submit" disabled={submitting} className="w-full btn-primary !py-4 shadow-blue-600/20">
                        {submitting ? 'ADMITTING...' : 'CONFIRM ADMISSION'}
                    </button>
                </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default HospitalDashboard;
