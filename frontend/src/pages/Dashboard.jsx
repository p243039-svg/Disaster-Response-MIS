import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();

  // Redirect based on role
  if (user?.role === 'Admin') return <Navigate to="/admin/dashboard" replace />;
  if (user?.role === 'FinanceOfficer') return <Navigate to="/finance/dashboard" replace />;
  if (user?.role === 'WarehouseManager') return <Navigate to="/warehouse/dashboard" replace />;
  if (user?.role === 'FieldOfficer') return <Navigate to="/field/dashboard" replace />;
  if (user?.role === 'Citizen') return <Navigate to="/citizen/dashboard" replace />;
  if (user?.role === 'EmergencyOperator') return <Navigate to="/operator/dashboard" replace />;

  const [stats, setStats] = useState({
    incidents: 0,
    teams: 0,
    hospitals: 0,
    critical: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [incRes, teamRes, hospRes] = await Promise.all([
          API.get('/emergency'),
          API.get('/rescue'),
          API.get('/hospital/capacity')
        ]);
        
        setStats({
          incidents: incRes.data.length,
          teams: teamRes.data.length,
          hospitals: hospRes.data.length,
          critical: incRes.data.filter(i => i.severity === 'Critical').length
        });
      } catch (err) {
        console.error('General Dashboard Stats Error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-secondary to-secondary-container p-6 rounded-2xl text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-xl font-black tracking-tight leading-tight">Welcome back, {user?.name}</h2>
          <p className="text-[10px] opacity-90 mt-1 uppercase tracking-widest font-black">System Status: Nominal | All modules active</p>
        </div>
        <div className="absolute -right-20 -bottom-20 opacity-10">
          <span className="material-symbols-outlined text-[300px]">shield</span>
        </div>
      </div>

      {/* High-Level KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl shadow-xl hover:border-white/10 transition-all group">
          <div className="flex justify-between items-start mb-6">
            <span className="material-symbols-outlined text-blue-500 text-[32px]">emergency</span>
            <span className="text-[10px] font-black text-blue-500 uppercase bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">Total</span>
          </div>
          <p className="text-3xl font-black text-white tracking-tighter">{stats.incidents}</p>
          <p className="text-[10px] font-black text-slate-500 uppercase mt-2 tracking-widest">Active Incidents</p>
        </div>

        <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl shadow-xl hover:border-white/10 transition-all">
          <div className="flex justify-between items-start mb-6">
            <span className="material-symbols-outlined text-red-500 text-[32px]">warning</span>
            <span className="text-[10px] font-black text-red-500 uppercase bg-red-500/10 px-3 py-1 rounded-full border border-red-500/20">Urgent</span>
          </div>
          <p className="text-3xl font-black text-red-500 tracking-tighter">{stats.critical}</p>
          <p className="text-[10px] font-black text-slate-500 uppercase mt-2 tracking-widest">Critical Priority</p>
        </div>

        <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl shadow-xl hover:border-white/10 transition-all">
          <div className="flex justify-between items-start mb-6">
            <span className="material-symbols-outlined text-emerald-500 text-[32px]">groups</span>
            <span className="text-[10px] font-black text-emerald-500 uppercase bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">Deployed</span>
          </div>
          <p className="text-3xl font-black text-white tracking-tighter">{stats.teams}</p>
          <p className="text-[10px] font-black text-slate-500 uppercase mt-2 tracking-widest">Rescue Units</p>
        </div>

        <div className="bg-slate-900 border border-white/5 p-8 rounded-3xl shadow-xl hover:border-white/10 transition-all">
          <div className="flex justify-between items-start mb-6">
            <span className="material-symbols-outlined text-amber-500 text-[32px]">domain</span>
            <span className="text-[10px] font-black text-amber-500 uppercase bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">Facilities</span>
          </div>
          <p className="text-3xl font-black text-white tracking-tighter">{stats.hospitals}</p>
          <p className="text-[10px] font-black text-slate-500 uppercase mt-2 tracking-widest">Medical Centers</p>
        </div>
      </div>

      {/* Module Quick Access */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900/40 border border-white/5 p-10 rounded-3xl shadow-xl backdrop-blur-md">
          <h3 className="text-xl font-black mb-8 flex items-center gap-3 uppercase tracking-tighter">
            <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
            Quick Navigation
          </h3>
          <div className="grid grid-cols-2 gap-6">
            {user?.role === 'EmergencyOperator' && (
              <a href="/operator/dashboard" className="p-6 bg-white/5 hover:bg-blue-600 hover:text-white border border-white/10 rounded-2xl transition-all text-center group">
                <span className="material-symbols-outlined block mb-3 text-blue-500 group-hover:text-white text-[32px]">emergency_home</span>
                <span className="text-[11px] font-black uppercase tracking-widest">Operator Center</span>
              </a>
            )}
            <a href="/teams" className="p-6 bg-white/5 hover:bg-blue-600 hover:text-white border border-white/10 rounded-2xl transition-all text-center group">
              <span className="material-symbols-outlined block mb-3 text-blue-500 group-hover:text-white text-[32px]">settings_input_antenna</span>
              <span className="text-[11px] font-black uppercase tracking-widest">Field Teams</span>
            </a>
            <a href="/hospital" className="p-6 bg-white/5 hover:bg-blue-600 hover:text-white border border-white/10 rounded-2xl transition-all text-center group">
              <span className="material-symbols-outlined block mb-3 text-blue-500 group-hover:text-white text-[32px]">local_hospital</span>
              <span className="text-[11px] font-black uppercase tracking-widest">Hospital Status</span>
            </a>
            <a href="/reports" className="p-6 bg-white/5 hover:bg-blue-600 hover:text-white border border-white/10 rounded-2xl transition-all text-center group">
              <span className="material-symbols-outlined block mb-3 text-blue-500 group-hover:text-white text-[32px]">analytics</span>
              <span className="text-[11px] font-black uppercase tracking-widest">View Reports</span>
            </a>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-white/5 p-10 rounded-3xl shadow-xl backdrop-blur-md">
          <h3 className="text-xl font-black mb-8 flex items-center gap-3 uppercase tracking-tighter">
            <span className="w-2 h-8 bg-red-600 rounded-full"></span>
            System Broadcasts
          </h3>
          <div className="space-y-6">
            <div className="flex gap-6 p-6 bg-red-500/5 border border-red-500/20 rounded-2xl group hover:bg-red-500/10 transition-all">
              <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center text-red-500 flex-shrink-0 border border-red-500/30">
                <span className="material-symbols-outlined text-[24px]">campaign</span>
              </div>
              <div>
                <p className="text-[13px] font-black text-white uppercase tracking-tight">Regional Alert: Monsoon Rainfall</p>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">High probability of flash flooding in Sector 7. All units on standby for immediate deployment.</p>
              </div>
            </div>
            <div className="flex gap-6 p-6 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl group hover:bg-emerald-500/10 transition-all">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-500 flex-shrink-0 border border-emerald-500/30">
                <span className="material-symbols-outlined text-[24px]">info</span>
              </div>
              <div>
                <p className="text-[13px] font-black text-white uppercase tracking-tight">PIMS Islamabad capacity updated</p>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">25 additional emergency beds have been cleared and are now available for critical triage.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
