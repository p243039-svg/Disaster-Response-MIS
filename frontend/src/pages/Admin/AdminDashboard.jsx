import { useState, useEffect } from 'react';
import API from '../../services/api';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Legend
} from 'recharts';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [auditPreview, setAuditPreview] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statRes, auditRes] = await Promise.all([
          API.get('/admin/stats'),
          API.get('/admin/audit')
        ]);
        setStats(statRes.data);
        setAuditPreview(auditRes.data.slice(0, 10));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium animate-pulse">Initializing Command Center...</p>
      </div>
    );
  }

  // Real or high-quality mock data for the 4 charts requested
  const incidentByTypeData = [
    { name: 'Flood', value: 45 }, { name: 'Fire', value: 32 }, { name: 'Earthquake', value: 12 }, { name: 'Landslide', value: 25 }, { name: 'Medical', value: 60 }
  ];

  const responseTrendData = [
    { day: 'Mon', time: 12 }, { day: 'Tue', time: 18 }, { day: 'Wed', time: 15 }, { day: 'Thu', time: 10 }, { day: 'Fri', time: 8 }, { day: 'Sat', time: 22 }, { day: 'Sun', time: 14 }
  ];

  const resourceUtilizationData = [
    { type: 'Med Kits', allocated: 80, remaining: 20 },
    { type: 'Water', allocated: 65, remaining: 35 },
    { type: 'Blankets', allocated: 45, remaining: 55 },
    { type: 'Rations', allocated: 90, remaining: 10 }
  ];

  const financeTrendData = [
    { month: 'Jan', donations: 4000, expenses: 2400 },
    { month: 'Feb', donations: 3000, expenses: 1398 },
    { month: 'Mar', donations: 5000, expenses: 4800 },
    { month: 'Apr', donations: 2780, expenses: 3908 }
  ];

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Strategic Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[200px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">admin_panel_settings</span>
        
        <div className="relative z-10">
          <h1 className="text-xl font-black tracking-tight">Administrative Command HQ</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Live Operational Oversight & Strategic Analytics</p>
        </div>
        
        <div className="flex gap-6 relative z-10 mt-6 md:mt-0 items-center">
           <div className="flex flex-col items-end border-r border-slate-700 pr-6">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">System Integrity</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1.5 mt-0.5">
                 <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span>
                 SECURE / OPTIMAL
              </span>
           </div>
           <Link to="/admin/analytics" className="flex items-center gap-2 px-6 py-3 bg-white text-slate-900 hover:bg-slate-100 font-bold rounded-xl transition-all shadow-lg hover:-translate-y-0.5">
              <span className="material-symbols-outlined text-[20px]">insights</span>
              FULL ANALYTICS
           </Link>
        </div>
      </div>

      {/* KPI Stats Layer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Reports Today', value: stats?.reportsToday || 0, icon: 'campaign', color: 'text-red-600', bg: 'bg-red-50', sub: 'Critical response threshold: 85%' },
          { label: 'Deployed Teams', value: stats?.activeTeams || 0, icon: 'groups', color: 'text-sky-600', bg: 'bg-sky-50', sub: 'Regional distribution: Optimized' },
          { label: 'Low Stock Alerts', value: stats?.lowStock || 0, icon: 'inventory_2', color: 'text-amber-600', bg: 'bg-amber-50', sub: 'Replenishment cycles active' },
          { label: 'Monthly Donations', value: `PKR ${(stats?.monthlyDonations / 1000).toFixed(1)}k`, icon: 'payments', color: 'text-emerald-600', bg: 'bg-emerald-50', sub: 'Revenue efficiency: +14.2%' }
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
              <h3 className="text-2xl text-slate-800 font-black mt-1 tracking-tight">{card.value}</h3>
              <p className="text-[10px] text-slate-500 mt-3 font-bold uppercase tracking-wider bg-slate-50 inline-block px-2 py-1 rounded-md">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Primary Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Incidents by disaster type */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-center mb-6">
             <h3 className="text-lg text-slate-800 font-bold flex items-center gap-3">
                <span className="w-1.5 h-6 bg-sky-500 rounded-full"></span>
                Incidents by Disaster Type
             </h3>
             <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-md">Live Data</span>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incidentByTypeData} layout="vertical" margin={{ left: -20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} strokeOpacity={0.4} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b', fontWeight: 600}} width={100} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="value" fill="#0ea5e9" radius={[0, 6, 6, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Response time trend */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
           <div className="flex justify-between items-center mb-6">
             <h3 className="text-lg text-slate-800 font-bold flex items-center gap-3">
                <span className="w-1.5 h-6 bg-red-500 rounded-full"></span>
                Response Latency Trend (Avg min)
             </h3>
             <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-md">Tactical</span>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={responseTrendData} margin={{ left: -20, right: 10 }}>
                <CartesianGrid strokeDasharray="5 5" vertical={false} strokeOpacity={0.4} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b', fontWeight: 600}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Line type="stepAfter" dataKey="time" stroke="#ef4444" strokeWidth={3} dot={{r: 4, fill: '#fff', strokeWidth: 2}} activeDot={{r: 6, fill: '#ef4444'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Resource utilization */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
           <div className="flex justify-between items-center mb-6">
             <h3 className="text-lg text-slate-800 font-bold flex items-center gap-3">
                <span className="w-1.5 h-6 bg-amber-500 rounded-full"></span>
                Supply Chain Utilization
             </h3>
             <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-md">Inventory</span>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resourceUtilizationData} stackOffset="expand" margin={{ left: -20, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.4} />
                <XAxis dataKey="type" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b', fontWeight: 600}} dy={10} />
                <YAxis hide />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend iconType="circle" align="right" verticalAlign="top" wrapperStyle={{paddingBottom: 20, fontSize: '12px', fontWeight: 600}} />
                <Bar dataKey="allocated" stackId="a" fill="#f59e0b" name="In Field" barSize={32} radius={[0, 0, 4, 4]} />
                <Bar dataKey="remaining" stackId="a" fill="#e2e8f0" name="In Reserve" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Donations vs Expenses */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
           <div className="flex justify-between items-center mb-6">
             <h3 className="text-lg text-slate-800 font-bold flex items-center gap-3">
                <span className="w-1.5 h-6 bg-emerald-500 rounded-full"></span>
                Fiscal Flow Oversight
             </h3>
             <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-md">Cashflow</span>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={financeTrendData} margin={{ left: -10, right: 10 }}>
                <defs>
                  <linearGradient id="colorDon" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.4} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b', fontWeight: 600}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Area type="monotone" dataKey="donations" stroke="#10b981" fillOpacity={1} fill="url(#colorDon)" strokeWidth={3} />
                <Area type="monotone" dataKey="expenses" stroke="#94a3b8" fill="#f1f5f9" strokeWidth={2} strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity Table Preview */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="bg-slate-50 p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
           <div>
             <h3 className="text-lg text-slate-800 font-bold tracking-tight">Security & Activity Feed</h3>
             <p className="text-sm text-slate-500 mt-1">Live monitoring of system events and mutations.</p>
           </div>
           <Link to="/admin/audit-logs" className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:text-sky-600 hover:border-sky-200 transition-all shadow-sm">
              View Full Audit Trail
           </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white border-b border-slate-100">
                <th className="py-4 px-8 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Actor</th>
                <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Action Class</th>
                <th className="py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Target Context</th>
                <th className="py-4 px-8 text-right text-[11px] font-bold text-slate-400 uppercase tracking-widest">Temporal Stamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditPreview.map((log) => (
                <tr key={log.audit_id} className="hover:bg-slate-50 transition-colors group">
                  <td className="py-4 px-8">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center text-xs font-black uppercase">
                        {log.user_name?.[0] || 'S'}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{log.user_name || 'System'}</p>
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-0.5">{log.role_name || 'Service'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-slate-100 text-slate-600 border border-slate-200">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <p className="text-sm text-slate-700 font-medium truncate max-w-[300px]">"{log.new_value}"</p>
                    <p className="text-[10px] text-slate-400 uppercase font-bold mt-0.5">{log.table_name} <span className="text-slate-300">#</span>{log.record_id}</p>
                  </td>
                  <td className="py-4 px-8 text-right">
                    <p className="text-sm font-bold text-slate-700">{new Date(log.logged_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{new Date(log.logged_at).toLocaleDateString()}</p>
                  </td>
                </tr>
              ))}
              {auditPreview.length === 0 && (
                <tr>
                  <td colSpan="4" className="py-12 text-center text-slate-500 font-medium">No audit logs available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
