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

  const getOccupancyStyles = (avail, total) => {
    const pct = total > 0 ? ((total - avail) / total) * 100 : 0;
    if (pct > 90) return { bar: 'bg-red-500', text: 'text-red-600', bg: 'bg-red-50 border-red-200', badge: 'bg-red-500 text-white' };
    if (pct > 70) return { bar: 'bg-amber-500', text: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', badge: 'bg-amber-500 text-white' };
    return { bar: 'bg-emerald-500', text: 'text-emerald-600', bg: 'bg-slate-50 border-slate-200', badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200' };
  };

  if (loading && hospitals.length === 0) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-red-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse">Loading Facility Data...</p>
    </div>
  );

  const criticalHospitals = hospitals.filter(h => ((h.total_beds - h.available_beds) / h.total_beds) * 100 > 90);

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">local_hospital</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest mb-1">Medical Logistics</p>
          <h1 className="text-xl font-black tracking-tight">Hospital Bed Dashboard</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Real-time occupancy tracking and casualty distribution</p>
        </div>
        
        <button onClick={fetchHospitals} disabled={refreshing} className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold tracking-widest uppercase text-xs rounded-xl transition-all shadow-lg hover:-translate-y-0.5 mt-6 md:mt-0 relative z-10">
            <span className={`material-symbols-outlined text-[18px] ${refreshing ? 'animate-spin' : ''}`}>sync</span>
            {refreshing ? 'SYNCING...' : 'REFRESH CAPACITY'}
        </button>
      </div>

      {/* Critical Alert Banner */}
      {criticalHospitals.length > 0 && (
        <div className="bg-red-500 text-white p-6 rounded-2xl flex items-center justify-between animate-pulse shadow-lg shadow-red-500/20">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl font-bold">warning</span>
            </div>
            <div>
                <p className="text-sm font-black uppercase tracking-widest mb-1">Critical Occupancy Alert</p>
                <p className="text-sm font-medium">{criticalHospitals.length} facilities are operating at over 90% capacity. Divert non-critical cases immediately.</p>
            </div>
          </div>
          <div className="flex -space-x-3 hidden md:flex">
              {criticalHospitals.map(h => (
                  <div key={h.hospital_id} className="w-10 h-10 rounded-full bg-white text-red-600 border-2 border-red-500 flex items-center justify-center text-xs font-black shadow-sm" title={h.name}>
                      {h.name[0]}
                  </div>
              ))}
          </div>
        </div>
      )}

      {/* Hospital Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {hospitals.map(h => {
          const occStyles = getOccupancyStyles(h.available_beds, h.total_beds);
          const occupancyPct = Math.round(((h.total_beds - h.available_beds) / h.total_beds) * 100);
          
          return (
            <div key={h.hospital_id} className={`bg-white rounded-2xl flex flex-col border overflow-hidden group hover:shadow-xl transition-all duration-300 ${occStyles.bg}`}>
              <div className="p-6 flex-1 space-y-5">
                <div className="flex justify-between items-start">
                    <div className={`w-12 h-12 bg-white rounded-xl border border-slate-100 flex items-center justify-center shadow-sm ${occStyles.text}`}>
                        <span className="material-symbols-outlined text-3xl">local_hospital</span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest shadow-sm ${occStyles.badge}`}>
                        {occupancyPct}% FULL
                    </span>
                </div>
                
                <div>
                    <h3 className="text-lg font-black text-slate-800 tracking-tight truncate" title={h.name}>{h.name}</h3>
                    <p className="text-[11px] text-slate-500 uppercase font-bold tracking-widest mt-1 flex items-center gap-1 truncate">
                        <span className="material-symbols-outlined text-[14px]">location_on</span>
                        {h.location}
                    </p>
                </div>

                <div className="space-y-2 bg-white/60 p-4 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-end">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">AVAILABLE CAPACITY</span>
                        <span className={`text-xl font-black tracking-tight ${occStyles.text}`}>{h.available_beds} <span className="text-sm text-slate-400 font-medium">/ {h.total_beds}</span></span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                        <div 
                          className={`h-full transition-all duration-700 ${occStyles.bar}`}
                          style={{ width: `${occupancyPct}%` }}
                        ></div>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 bg-white/60 rounded-xl border border-slate-100">
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Critical</p>
                        <p className="text-lg font-black text-red-500">{h.critical_count || 0}</p>
                    </div>
                    <div className="p-2 bg-white/60 rounded-xl border border-slate-100">
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Severe</p>
                        <p className="text-lg font-black text-amber-500">{h.severe_count || 0}</p>
                    </div>
                    <div className="p-2 bg-white/60 rounded-xl border border-slate-100">
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Stable</p>
                        <p className="text-lg font-black text-emerald-500">{h.stable_count || 0}</p>
                    </div>
                </div>
              </div>

              <div className="p-4 bg-white/80 border-t border-slate-100 flex gap-3 backdrop-blur-sm">
                <button 
                  disabled={h.available_beds <= 0}
                  onClick={() => setAdmittingTo(h)}
                  className="flex-1 bg-slate-900 text-white font-black text-[10px] uppercase tracking-widest py-3 rounded-xl shadow-lg hover:bg-slate-800 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:hover:translate-y-0"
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
                  className="w-12 flex items-center justify-center border border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-600 rounded-xl transition-all"
                  title="Update Total Beds"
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white max-w-md w-full rounded-3xl relative animate-in zoom-in-95 duration-200 shadow-2xl border border-slate-200">
            <button onClick={() => setAdmittingTo(null)} className="absolute right-6 top-6 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors">
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
            <form onSubmit={handleAdmit} className="p-8 space-y-6">
                <div className="text-center">
                    <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100 shadow-sm">
                        <span className="material-symbols-outlined text-4xl">person_add</span>
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">Admit Patient</h3>
                    <p className="text-[11px] text-slate-400 uppercase tracking-widest font-bold mt-1">Facility: {admittingTo.name}</p>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Patient Full Name *</label>
                        <input 
                          type="text" required value={admissionForm.patient_name}
                          onChange={e => setAdmissionForm({...admissionForm, patient_name: e.target.value})}
                          className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 transition-all placeholder:text-slate-400" 
                          placeholder="John Doe"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Condition *</label>
                            <select 
                              value={admissionForm.condition}
                              onChange={e => setAdmissionForm({...admissionForm, condition: e.target.value})}
                              className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 transition-all"
                            >
                                <option value="Stable">Stable</option>
                                <option value="Severe">Severe / Serious</option>
                                <option value="Critical">Critical</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Incident Ref (Opt)</label>
                            <input 
                              type="text" value={admissionForm.report_id}
                              onChange={e => setAdmissionForm({...admissionForm, report_id: e.target.value})}
                              className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 transition-all placeholder:text-slate-400" 
                              placeholder="RPT-00000"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex gap-4 pt-4 border-t border-slate-100">
                    <button type="button" onClick={() => setAdmittingTo(null)} className="px-6 py-3 bg-white border border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all flex-1">CANCEL</button>
                    <button type="submit" disabled={submitting} className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-red-500/20 hover:-translate-y-0.5 flex-1 disabled:opacity-50 disabled:hover:translate-y-0">
                        {submitting ? 'PROCESSING...' : 'CONFIRM ADMIT'}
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
