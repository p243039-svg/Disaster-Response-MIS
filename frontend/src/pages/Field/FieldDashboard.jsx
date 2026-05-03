import { useState, useEffect } from 'react';
import API from '../../services/api';
import { Link } from 'react-router-dom';

const FieldDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await API.get('/field/dashboard');
        setStats(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-amber-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium animate-pulse">Syncing Field Data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Strategic Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">explore</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest mb-1">Mobile Unit Interface</p>
          <h1 className="text-xl font-black tracking-tight">Field Officer Command Center</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Live Operational Oversight & Mission Control</p>
        </div>
        
        <div className="flex gap-4 relative z-10 mt-6 md:mt-0">
           <Link to="/field/assignments" className="flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-900 font-black tracking-widest uppercase text-xs rounded-xl transition-all shadow-lg hover:-translate-y-0.5">
              <span className="material-symbols-outlined text-[20px]">assignment</span>
              My Assignments
           </Link>
           <Link to="/field/request-resource" className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all backdrop-blur-sm hover:-translate-y-0.5">
              <span className="material-symbols-outlined text-[20px]">add_box</span>
              Request Resources
           </Link>
        </div>
      </div>

      {/* KPI Stats Layer */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Active Assignments', value: stats?.active_assignments || 0, icon: 'assignment_late', color: 'text-red-600', bg: 'bg-red-50', sub: 'Current mission parameters' },
          { label: 'Pending Requests', value: stats?.pending_requests || 0, icon: 'pending_actions', color: 'text-amber-600', bg: 'bg-amber-50', sub: 'Awaiting warehouse approval' },
          { label: 'Team Status', value: stats?.team_status || 'Unknown', icon: 'group_work', color: 'text-sky-600', bg: 'bg-sky-50', sub: 'Squad availability' }
        ].map((card, i) => (
          <div key={i} className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden relative flex flex-col justify-between">
            <div className="flex justify-between items-start mb-6">
              <div className={`w-14 h-14 rounded-full ${card.bg} flex items-center justify-center`}>
                <span className={`material-symbols-outlined text-[28px] ${card.color}`}>{card.icon}</span>
              </div>
              <span className="material-symbols-outlined text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">arrow_outward</span>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 uppercase tracking-widest font-bold">{card.label}</p>
              <h3 className="text-4xl text-slate-800 font-black mt-1 tracking-tight">{card.value}</h3>
              <p className="text-[10px] text-slate-500 mt-3 font-bold uppercase tracking-wider bg-slate-50 inline-block px-2 py-1 rounded-md">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Operational Guidelines */}
         <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm relative overflow-hidden">
            <span className="material-symbols-outlined absolute right-[-20px] bottom-[-20px] text-[120px] text-slate-100 pointer-events-none">policy</span>
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-4 relative z-10">
               <span className="material-symbols-outlined text-amber-500">gavel</span>
               Standard Operating Procedures
            </h3>
            <ul className="space-y-4 relative z-10">
               <li className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-emerald-500 mt-0.5">check_circle</span>
                  <p className="text-sm text-slate-600 leading-relaxed">Always confirm assignment acceptance prior to deployment.</p>
               </li>
               <li className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-emerald-500 mt-0.5">check_circle</span>
                  <p className="text-sm text-slate-600 leading-relaxed">Update incident status upon arrival and completion to maintain ECC accuracy.</p>
               </li>
               <li className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-emerald-500 mt-0.5">check_circle</span>
                  <p className="text-sm text-slate-600 leading-relaxed">Log resource utilization immediately after distribution.</p>
               </li>
            </ul>
         </div>

         {/* Quick Actions */}
         <div className="bg-sky-50 border border-sky-100 p-8 rounded-2xl shadow-sm relative overflow-hidden flex flex-col justify-center">
            <h3 className="text-xl font-bold text-sky-900 flex items-center gap-2 mb-2 relative z-10">
               <span className="material-symbols-outlined text-sky-600">bolt</span>
               Quick Directives
            </h3>
            <p className="text-sm text-sky-700/80 mb-6 relative z-10">Access your most frequently used field tools.</p>
            
            <div className="grid grid-cols-2 gap-4 relative z-10">
               <Link to="/field/log" className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-all text-center border border-sky-100 group">
                  <div className="w-10 h-10 bg-sky-100 text-sky-600 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                     <span className="material-symbols-outlined">history</span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-700 uppercase tracking-widest">Activity Log</p>
               </Link>
               <Link to="/field/team" className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-all text-center border border-sky-100 group">
                  <div className="w-10 h-10 bg-sky-100 text-sky-600 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                     <span className="material-symbols-outlined">groups</span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-700 uppercase tracking-widest">My Squad</p>
               </Link>
            </div>
         </div>
      </div>
    </div>
  );
};
export default FieldDashboard;
