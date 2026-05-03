import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';

const CitizenDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ active: 0, resolved: 0, critical: 0 });

  useEffect(() => {
    const fetchMyReports = async () => {
      try {
        const res = await API.get('/emergency/my');
        setReports(res.data);
        setStats({
          active: res.data.filter(r => r.status !== 'Resolved').length,
          resolved: res.data.filter(r => r.status === 'Resolved').length,
          critical: res.data.filter(r => r.severity === 'Critical').length
        });
      } catch (err) {
        console.error('Dashboard Sync Error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyReports();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="w-16 h-16 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin shadow-xl shadow-blue-600/10"></div>
        <p className="text-slate-500 font-black uppercase tracking-widest text-[11px]">Syncing Mission Control...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 space-y-10 animate-in fade-in duration-700">
      
      {/* Dynamic Welcome Section */}
      <div className="relative group overflow-hidden bg-slate-950 rounded-3xl p-6 md:p-10 border border-white/5 shadow-2xl">
         <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-blue-600/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-600/20 transition-all duration-1000"></div>
         
         <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-2">
               <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                  <span className="text-[8px] font-black text-blue-400 uppercase tracking-widest">Network Active</span>
               </div>
               <h1 className="text-xl font-black text-white tracking-tight">
                  Welcome back, <span className="text-blue-500">{user?.name}</span>
               </h1>
               <p className="text-slate-400 text-xs font-medium max-w-xs">Manage your emergency reports and monitor status in real-time.</p>
            </div>

            <div className="flex gap-3">
               <button onClick={() => navigate('/citizen/report')} className="flex items-center gap-3 px-6 py-3.5 bg-red-600 hover:bg-red-500 text-white rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-lg shadow-red-600/20 group">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
                  <span className="font-black text-[10px] uppercase tracking-widest">Report Now</span>
               </button>
               <button onClick={() => navigate('/citizen/my-reports')} className="flex items-center gap-3 px-6 py-3.5 bg-white/5 border border-white/10 text-white rounded-2xl hover:bg-white/10 transition-all hover:scale-105 active:scale-95">
                  <span className="material-symbols-outlined text-[20px]">history</span>
                  <span className="font-black text-[10px] uppercase tracking-widest">History</span>
               </button>
            </div>
         </div>
      </div>

      {/* Real-time Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
            <div className="relative z-10 flex items-center justify-between">
               <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Reports</p>
                  <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.active}</p>
               </div>
               <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <span className="material-symbols-outlined text-[18px]">sensors</span>
               </div>
            </div>
         </div>

         <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
            <div className="relative z-10 flex items-center justify-between">
               <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Resolved Cases</p>
                  <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.resolved}</p>
               </div>
               <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all">
                  <span className="material-symbols-outlined text-[18px]">task_alt</span>
               </div>
            </div>
         </div>

         <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
            <div className="relative z-10 flex items-center justify-between">
               <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Critical Alerts</p>
                  <p className="text-2xl font-black text-red-600 mt-0.5">{stats.critical}</p>
               </div>
               <div className="w-10 h-10 bg-red-50 text-red-500 rounded-xl flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-all">
                  <span className="material-symbols-outlined text-[18px]">warning</span>
               </div>
            </div>
         </div>
      </div>

      {/* Recent Activity Summary */}
      <div className="bg-white border border-slate-200 rounded-[3rem] overflow-hidden shadow-2xl shadow-slate-200/50">
         <div className="p-10 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Recent Intelligence</h2>
            <Link to="/citizen/my-reports" className="text-blue-600 font-black text-xs uppercase tracking-widest flex items-center gap-2 group">
               View All Reports
               <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </Link>
         </div>

         <div className="p-4 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {reports.slice(0, 4).map(r => (
                  <div key={r.report_id} onClick={() => navigate('/citizen/my-reports')} className="p-6 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-white hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 transition-all group cursor-pointer">
                     <div className="flex items-center justify-between mb-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${r.severity === 'Critical' ? 'bg-red-100 text-red-600' : 'bg-white text-slate-400 group-hover:text-blue-500'} transition-colors`}>
                           <span className="material-symbols-outlined">{r.disaster_type === 'Fire' ? 'local_fire_department' : r.disaster_type === 'Flood' ? 'water_damage' : 'emergency'}</span>
                        </div>
                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                           r.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-white text-blue-500 border-blue-100'
                        }`}>
                           {r.status}
                        </span>
                     </div>
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">RPT-{String(r.report_id).padStart(5, '0')}</p>
                     <h4 className="text-lg font-black text-slate-800 tracking-tight">{r.disaster_type} Incident</h4>
                     <div className="flex items-center gap-2 mt-2 text-slate-500">
                        <span className="material-symbols-outlined text-[16px]">location_on</span>
                        <span className="text-xs font-bold truncate">{r.location}</span>
                     </div>
                  </div>
               ))}
               {reports.length === 0 && (
                  <div className="col-span-2 py-16 text-center">
                     <p className="text-slate-400 font-black uppercase tracking-widest text-[11px]">No recent data available</p>
                  </div>
               )}
            </div>
         </div>
      </div>

      {/* Safety Protocol Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-sky-600 rounded-[3rem] p-10 md:p-16 text-white relative overflow-hidden group">
         <span className="material-symbols-outlined absolute right-[-50px] bottom-[-50px] text-[300px] opacity-10 group-hover:scale-110 transition-transform duration-1000">verified_user</span>
         <div className="relative z-10 max-w-2xl">
            <h3 className="text-3xl md:text-4xl font-black tracking-tight leading-none">Your safety is our <br/>absolute priority.</h3>
            <p className="mt-6 text-blue-50 text-lg font-medium opacity-80 leading-relaxed">NexMIS provides real-time tracking for every alert you submit. If you're in immediate danger, always utilize direct voice communication with local emergency responders.</p>
            <div className="mt-10 flex flex-wrap gap-4">
               <div className="px-6 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 flex items-center gap-3">
                  <span className="text-xs font-black uppercase tracking-widest">Police</span>
                  <span className="text-xl font-black">15</span>
               </div>
               <div className="px-6 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 flex items-center gap-3">
                  <span className="text-xs font-black uppercase tracking-widest">Rescue</span>
                  <span className="text-xl font-black">1122</span>
               </div>
            </div>
         </div>
      </div>

    </div>
  );
};

export default CitizenDashboard;
