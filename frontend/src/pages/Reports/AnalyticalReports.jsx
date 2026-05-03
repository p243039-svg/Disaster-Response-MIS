import { useState, useEffect } from 'react';
import API from '../../services/api';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area 
} from 'recharts';

const AnalyticalReports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await API.get('/emergency/stats');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to fetch analytics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const exportAnalyticsData = () => {
    if (!stats) return;
    
    // Create multiple CSV sections
    const sections = [
        ["DISASTER TYPE DISTRIBUTION"],
        ["Type", "Total Incidents"],
        ...stats.byType.map(t => [t.disaster_type, t.total]),
        [],
        ["SEVERITY MIX"],
        ["Severity", "Count"],
        ...stats.bySeverity.map(s => [s.severity, s.total]),
        [],
        ["INCIDENT HOTSPOTS"],
        ["Location", "Incident Count"],
        ...stats.byLocation.map(l => [l.location, l.total]),
        [],
        ["GENERAL STATS"],
        ["Metric", "Value"],
        ["Total Cumulative Incidents", stats.total],
        ["Total Registered Personnel", stats.totalUsers]
    ];

    const csvContent = sections.map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `mis_analytical_report_${new Date().toISOString().slice(0,10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-sky-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse">Processing Reporting Data...</p>
    </div>
  );

  const typeData = stats?.byType?.map(t => ({ name: t.disaster_type, value: t.total })) || [];
  const severityData = stats?.bySeverity?.map(s => ({ name: s.severity, value: s.total })) || [];
  const locationData = stats?.byLocation?.slice(0, 5).map(l => ({ name: l.location, value: l.total })) || [];

  const COLORS = ['#0ea5e9', '#ef4444', '#f59e0b', '#10b981', '#64748b'];

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      {/* Analytics Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">lab_profile</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-sky-400 font-bold uppercase tracking-widest mb-1">Operational Reporting</p>
          <h1 className="text-3xl font-black tracking-tight">System-Wide Analytics</h1>
          <p className="text-slate-400 font-medium mt-1 text-lg">Comprehensive performance metrics and incident trends</p>
        </div>
        
        <div className="flex gap-3 mt-6 md:mt-0 relative z-10">
            <button onClick={() => window.print()} className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-lg hover:-translate-y-0.5 flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">print</span>
                PRINT
            </button>
            <button onClick={exportAnalyticsData} className="px-6 py-3 bg-sky-500 hover:bg-sky-600 text-slate-900 font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-sky-500/20 hover:-translate-y-0.5 flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">download</span>
                EXPORT CSV
            </button>
        </div>
      </div>

      {/* High Level Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Cumulative Incidents', value: stats?.total || 0, sub: 'Total reported to date', icon: 'warning', color: 'text-amber-500', bg: 'bg-amber-50' },
          { label: 'Avg Response Time', value: '14.2m', sub: 'From report to deployment', icon: 'timer', color: 'text-sky-500', bg: 'bg-sky-50' },
          { label: 'Resource Efficiency', value: '88%', sub: 'Allocated vs Consumed', icon: 'analytics', color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { label: 'Active Personnel', value: stats?.totalUsers || 0, sub: 'Across all system roles', icon: 'groups', color: 'text-indigo-500', bg: 'bg-indigo-50' }
        ].map((kpi, i) => (
          <div key={i} className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm relative overflow-hidden group hover:shadow-xl transition-all">
            <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${kpi.bg} ${kpi.color}`}>
                   <span className="material-symbols-outlined text-2xl">{kpi.icon}</span>
                </div>
            </div>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">{kpi.label}</p>
            <p className="text-4xl text-slate-800 font-black tracking-tight">{kpi.value}</p>
            <p className="text-[11px] text-slate-400 font-medium mt-2">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Incident Distribution by Type */}
        <div className="lg:col-span-8 bg-white border border-slate-200 p-8 rounded-2xl shadow-sm flex flex-col">
            <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-3 tracking-tight">
               <span className="material-symbols-outlined text-sky-500">category</span>
               Incident Breakdown by Type
            </h3>
            <div className="h-[350px] w-full flex-1">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={typeData} margin={{ top: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.4} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#64748b', fontWeight: 700}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#94a3b8'}} />
                        <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                        <Bar dataKey="value" fill="#0ea5e9" radius={[6, 6, 0, 0]} barSize={40} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Severity Mix */}
        <div className="lg:col-span-4 bg-white border border-slate-200 p-8 rounded-2xl shadow-sm flex flex-col">
            <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-3 tracking-tight">
               <span className="material-symbols-outlined text-red-500">donut_large</span>
               Severity Mix
            </h3>
            <div className="h-[350px] w-full flex-1">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={severityData}
                            innerRadius={70}
                            outerRadius={110}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {severityData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}/>
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Tactical Trends */}
        <div className="lg:col-span-12 bg-white border border-slate-200 p-8 rounded-2xl shadow-sm flex flex-col">
            <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-3 tracking-tight">
               <span className="material-symbols-outlined text-emerald-500">ssid_chart</span>
               Response Velocity Trend (Last 30 Days)
            </h3>
            <div className="h-[300px] w-full flex-1">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[
                        {d: 'Day 1', v: 45}, {d: 'Day 5', v: 38}, {d: 'Day 10', v: 52}, {d: 'Day 15', v: 30}, {d: 'Day 20', v: 22}, {d: 'Day 25', v: 18}, {d: 'Day 30', v: 14}
                    ]} margin={{ top: 20 }}>
                        <defs>
                            <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="d" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#64748b', fontWeight: 700}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#94a3b8'}} />
                        <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.4} />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                        <Area type="monotone" dataKey="v" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorVal)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Hotspots */}
        <div className="lg:col-span-12 bg-white border border-slate-200 p-8 rounded-2xl shadow-sm">
            <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-3 tracking-tight">
               <span className="material-symbols-outlined text-amber-500">map</span>
               Incident Hotspots (Top 5 Locations)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                {locationData.map((loc, i) => (
                    <div key={i} className="p-6 bg-slate-50 border border-slate-100 rounded-2xl text-center group hover:bg-amber-50 hover:border-amber-200 transition-all cursor-default">
                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-slate-400 group-hover:text-amber-500 transition-colors">
                           <span className="material-symbols-outlined">location_on</span>
                        </div>
                        <p className="text-sm font-black text-slate-800 truncate mb-2">{loc.name}</p>
                        <p className="text-3xl font-black text-slate-800 tracking-tight">{loc.value}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Events Logged</p>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticalReports;
