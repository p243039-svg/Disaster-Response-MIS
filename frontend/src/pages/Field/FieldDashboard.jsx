import { useState, useEffect } from 'react';
import API from '../../services/api';
import MyAssignments from './MyAssignments';
import TeamStatus from './TeamStatus';
import ResourceRequest from './ResourceRequest';
import ActivityLog from './ActivityLog';

const FieldDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('My Assignments');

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
        <div className="w-12 h-12 border-4 border-white/5 border-t-amber-500 rounded-full animate-spin"></div>
        <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] animate-pulse">Syncing Tactical Intel...</p>
      </div>
    );
  }

  const tabs = [
    { id: 'My Assignments', component: <MyAssignments embedded={true} /> },
    { id: 'Team Status', component: <TeamStatus embedded={true} /> },
    { id: 'Resource Request', component: <ResourceRequest embedded={true} /> },
    { id: 'Activity Log', component: <ActivityLog embedded={true} /> }
  ];

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6 text-white">
      
      {/* Tactical Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-950 p-8 rounded-3xl shadow-2xl relative overflow-hidden border border-white/5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-600 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-10 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 bg-amber-600/10 text-amber-500 border border-amber-600/20 text-[9px] font-black tracking-widest rounded-full uppercase">Field Unit Alpha</span>
            <span className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-black tracking-widest rounded-full uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Tactical Link Active
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight uppercase">Field Command Center</h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.2em] mt-1 text-[10px] opacity-70">Live Mission Oversight & Logistics</p>
        </div>
      </div>

      {/* Primary Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Assigned In Progress', value: stats?.active_assignments || 0, icon: 'pending_actions', color: 'text-blue-400' },
          { label: 'Critical Open', value: stats?.critical_incidents || 0, icon: 'warning', color: 'text-red-500' },
          { label: 'Resolved Today', value: stats?.resolved_today || 0, icon: 'check_circle', color: 'text-emerald-500' },
          { label: 'My Pending Approvals', value: stats?.pending_requests || 0, icon: 'hourglass_empty', color: 'text-amber-500' }
        ].map((card, i) => (
          <div key={i} className="bg-slate-900/40 border border-white/5 p-6 rounded-3xl backdrop-blur-md relative overflow-hidden group hover:border-white/10 transition-all">
            <div className={`absolute top-0 right-0 w-24 h-24 ${card.color} opacity-5 -mr-8 -mt-8 rounded-full blur-2xl group-hover:opacity-10 transition-opacity`}></div>
            <div className="flex justify-between items-start mb-4">
              <span className={`material-symbols-outlined ${card.color} text-[32px]`}>{card.icon}</span>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Tactical Metric</span>
            </div>
            <h3 className="text-4xl font-black tracking-tighter">{card.value}</h3>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Tabbed Navigation Interface */}
      <div className="space-y-6">
        <div className="flex items-center gap-1 bg-slate-950 p-1.5 rounded-2xl border border-white/5 w-fit shadow-inner">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === tab.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              {tab.id}
            </button>
          ))}
        </div>

        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 backdrop-blur-md shadow-2xl min-h-[500px]">
          {tabs.find(t => t.id === activeTab)?.component}
        </div>
      </div>

    </div>
  );
};

export default FieldDashboard;
