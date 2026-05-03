import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();

  // Redirect based on role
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
        <div className="bg-surface border border-outline-variant p-6 rounded-sm shadow-sm hover:shadow-md transition-all group">
          <div className="flex justify-between items-start mb-4">
            <span className="material-symbols-outlined text-secondary text-[32px]">emergency</span>
            <span className="text-[10px] font-bold text-secondary uppercase bg-secondary/10 px-2 py-1 rounded-full">Total</span>
          </div>
          <p className="text-2xl font-black text-on-surface tracking-tight">{stats.incidents}</p>
          <p className="text-[10px] font-bold text-on-surface-variant uppercase mt-1 tracking-widest">Active Incidents</p>
        </div>

        <div className="bg-surface border border-outline-variant p-6 rounded-sm shadow-sm hover:shadow-md transition-all">
          <div className="flex justify-between items-start mb-4">
            <span className="material-symbols-outlined text-error text-[32px]">warning</span>
            <span className="text-[10px] font-bold text-error uppercase bg-error/10 px-2 py-1 rounded-full">Urgent</span>
          </div>
          <p className="text-2xl font-black text-error tracking-tight">{stats.critical}</p>
          <p className="text-[10px] font-bold text-on-surface-variant uppercase mt-1 tracking-widest">Critical Priority</p>
        </div>

        <div className="bg-surface border border-outline-variant p-6 rounded-sm shadow-sm hover:shadow-md transition-all">
          <div className="flex justify-between items-start mb-4">
            <span className="material-symbols-outlined text-emerald-600 text-[32px]">groups</span>
            <span className="text-[10px] font-bold text-emerald-600 uppercase bg-emerald-50/50 px-2 py-1 rounded-full">Deployed</span>
          </div>
          <p className="text-2xl font-black text-on-surface tracking-tight">{stats.teams}</p>
          <p className="text-[10px] font-bold text-on-surface-variant uppercase mt-1 tracking-widest">Rescue Units</p>
        </div>

        <div className="bg-surface border border-outline-variant p-6 rounded-sm shadow-sm hover:shadow-md transition-all">
          <div className="flex justify-between items-start mb-4">
            <span className="material-symbols-outlined text-amber-600 text-[32px]">domain</span>
            <span className="text-[10px] font-bold text-amber-600 uppercase bg-amber-50/50 px-2 py-1 rounded-full">Facilities</span>
          </div>
          <p className="text-2xl font-black text-on-surface tracking-tight">{stats.hospitals}</p>
          <p className="text-[10px] font-bold text-on-surface-variant uppercase mt-1 tracking-widest">Medical Centers</p>
        </div>
      </div>

      {/* Module Quick Access */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-surface-container-lowest border border-outline-variant p-8 rounded-sm shadow-sm">
          <h3 className="text-headline-sm mb-6 flex items-center gap-3">
            <span className="material-symbols-outlined text-secondary">explore</span>
            Quick Navigation
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {user?.role === 'EmergencyOperator' && (
              <a href="/operator/dashboard" className="p-4 bg-surface-container hover:bg-secondary/5 border border-outline-variant rounded-sm transition-all text-center">
                <span className="material-symbols-outlined block mb-2 text-secondary">emergency_home</span>
                <span className="text-[11px] font-bold uppercase">Operator Center</span>
              </a>
            )}
            <a href="/teams" className="p-4 bg-surface-container hover:bg-secondary/5 border border-outline-variant rounded-sm transition-all text-center">
              <span className="material-symbols-outlined block mb-2 text-secondary">settings_input_antenna</span>
              <span className="text-[11px] font-bold uppercase">Field Teams</span>
            </a>
            <a href="/hospital" className="p-4 bg-surface-container hover:bg-secondary/5 border border-outline-variant rounded-sm transition-all text-center">
              <span className="material-symbols-outlined block mb-2 text-secondary">local_hospital</span>
              <span className="text-[11px] font-bold uppercase">Hospital Status</span>
            </a>
            <a href="/reports" className="p-4 bg-surface-container hover:bg-secondary/5 border border-outline-variant rounded-sm transition-all text-center">
              <span className="material-symbols-outlined block mb-2 text-secondary">analytics</span>
              <span className="text-[11px] font-bold uppercase">View Reports</span>
            </a>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant p-8 rounded-sm shadow-sm">
          <h3 className="text-headline-sm mb-6 flex items-center gap-3">
            <span className="material-symbols-outlined text-secondary">notifications_active</span>
            System Broadcasts
          </h3>
          <div className="space-y-4">
            <div className="flex gap-4 p-4 bg-error-container/10 border-l-4 border-error rounded-r-sm">
              <span className="material-symbols-outlined text-error">campaign</span>
              <div>
                <p className="text-body-sm font-bold text-on-surface">Regional Alert: Monsoon Rainfall</p>
                <p className="text-[11px] text-on-surface-variant">High probability of flash flooding in Sector 7. All units on standby.</p>
              </div>
            </div>
            <div className="flex gap-4 p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-r-sm">
              <span className="material-symbols-outlined text-emerald-600">info</span>
              <div>
                <p className="text-body-sm font-bold text-on-surface">PIMS Islamabad capacity updated</p>
                <p className="text-[11px] text-on-surface-variant">25 additional emergency beds have been cleared for admission.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
