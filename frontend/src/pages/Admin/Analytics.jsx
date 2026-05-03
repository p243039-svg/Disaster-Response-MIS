import { useState, useEffect } from 'react';
import API from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  useEffect(() => {
    // Default to last 30 days
    const today = new Date().toISOString().split('T')[0];
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    setDateRange({ from: thirtyDaysAgo, to: today });
    
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const COLORS = ['#0ea5e9', '#ef4444', '#f59e0b', '#10b981', '#64748b'];

  const incidentsBySeverity = [
    { name: 'Critical', value: 15 }, { name: 'High', value: 35 }, { name: 'Medium', value: 40 }, { name: 'Low', value: 10 }
  ];

  const regionalIntensity = [
    { name: 'Lahore', intensity: 85, color: '#0ea5e9' },
    { name: 'Karachi', intensity: 45, color: '#ef4444' },
    { name: 'Islamabad', intensity: 92, color: '#f59e0b' },
    { name: 'Peshawar', intensity: 60, color: '#10b981' },
    { name: 'Quetta', intensity: 72, color: '#0ea5e9' }
  ];

  const wasteSurplusData = [
    { name: 'Med Kits', consumed: 400, waste: 20 },
    { name: 'Rations', consumed: 800, waste: 45 },
    { name: 'Water', consumed: 1200, waste: 120 },
    { name: 'Tents', consumed: 150, waste: 5 }
  ];

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-sky-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse">Initializing Analytics Engine...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">monitoring</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-sky-400 font-bold uppercase tracking-widest mb-1">Strategic Predictive Performance Layer</p>
          <h1 className="text-xl font-black tracking-tight">System-Wide Intelligence</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Real-time throughput & predictive metrics</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 mt-6 md:mt-0 relative z-10 bg-white/10 p-2 rounded-xl backdrop-blur-sm border border-white/10">
           <div className="flex items-center bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 gap-4">
              <div className="flex flex-col">
                 <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-0.5">Start Period</span>
                 <input type="date" className="bg-transparent border-none text-[12px] font-bold outline-none text-white appearance-none focus:ring-0" value={dateRange.from} onChange={e => setDateRange({...dateRange, from: e.target.value})} />
              </div>
              <span className="material-symbols-outlined text-slate-600 text-[18px]">trending_flat</span>
              <div className="flex flex-col border-l border-slate-700 pl-4">
                 <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-0.5">End Period</span>
                 <input type="date" className="bg-transparent border-none text-[12px] font-bold outline-none text-white appearance-none focus:ring-0" value={dateRange.to} onChange={e => setDateRange({...dateRange, to: e.target.value})} />
              </div>
           </div>
           <button className="bg-sky-500 text-slate-900 px-6 py-2 flex items-center justify-center gap-2 hover:bg-sky-600 transition-all font-black text-[11px] uppercase tracking-widest rounded-lg shadow-lg hover:-translate-y-0.5">
              <span className="material-symbols-outlined text-[16px]">sync</span> UPDATE
           </button>
        </div>
      </div>

      <div className="bg-slate-50 px-6 py-4 border border-slate-200 rounded-2xl flex items-center gap-8 overflow-x-auto whitespace-nowrap scrollbar-hide shadow-sm">
         {[
           { label: 'Integrity', val: '99.9% Verified', color: 'text-emerald-600' },
           { label: 'Latency', val: '< 10ms', color: 'text-sky-600' },
           { label: 'Cloud Sync', val: 'Synchronized', color: 'text-emerald-600' },
           { label: 'Engine', val: 'V1.0.4 - Operational', color: 'text-slate-500' }
         ].map((s, i) => (
           <div key={i} className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${s.color.replace('text-', 'bg-')}`}></div>
              <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{s.label}:</span>
              <span className={`text-[11px] font-black uppercase tracking-widest ${s.color}`}>{s.val}</span>
           </div>
         ))}
      </div>

      {/* Primary Intelligence Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Severity Distribution */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl shadow-sm p-8 flex flex-col">
           <h3 className="text-xl font-black text-slate-800 flex items-center gap-3 mb-10 tracking-tight">
              <span className="material-symbols-outlined text-sky-500">donut_large</span>
              Severity Distribution
           </h3>
           <div className="flex-1 h-[320px] relative">
              <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie data={incidentsBySeverity} innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value">
                       {incidentsBySeverity.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                 </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                 <span className="text-4xl font-black text-slate-800 tracking-tight">100%</span>
                 <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Confidence</span>
              </div>
           </div>
           <div className="grid grid-cols-2 gap-4 mt-8">
              {incidentsBySeverity.map((s, i) => (
                <div key={i} className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                   <div className="flex items-center gap-2 mb-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{s.name}</span>
                   </div>
                   <div className="text-2xl font-black text-slate-800 tracking-tight">{s.value} Cases</div>
                </div>
              ))}
           </div>
        </div>

        {/* Regional Intensity Bar Chart */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl shadow-sm p-8 flex flex-col">
           <div className="flex justify-between items-center mb-10">
              <h3 className="text-xl font-black text-slate-800 flex items-center gap-3 tracking-tight">
                 <span className="material-symbols-outlined text-red-500">bar_chart</span>
                 Regional Incident Heatmap (Intensity)
              </h3>
              <span className="px-3 py-1 bg-red-50 text-red-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100 flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>Live Feed</span>
           </div>
           <div className="h-[400px] flex-1">
              <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={regionalIntensity} layout="vertical" margin={{ left: 20, right: 40, top: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} strokeOpacity={0.4} />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#64748b', fontWeight: 700}} label={{ value: 'Intensity Index', position: 'insideBottom', offset: -15, fontSize: 11, fill: '#94a3b8', fontWeight: 700, textAnchor: 'middle' }} />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#475569', fontWeight: 700}} width={90} />
                    <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="intensity" radius={[0, 6, 6, 0]} barSize={28}>
                       {regionalIntensity.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Bar>
                 </BarChart>
              </ResponsiveContainer>
           </div>
           <div className="mt-8 flex justify-between items-center border-t border-slate-100 pt-6">
              <p className="text-[11px] text-slate-400 font-medium italic">Tactical intensity modeling based on weighted multi-source reports.</p>
              <div className="flex gap-6">
                 <div className="flex items-center gap-2"><div className="w-3 h-3 bg-sky-500 rounded-full"></div> <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Baseline</span></div>
                 <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-500 rounded-full"></div> <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Alert Threshold</span></div>
              </div>
           </div>
        </div>
      </div>

      {/* Asset Grid & Strategic Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-3 mb-10 tracking-tight">
               <span className="material-symbols-outlined text-amber-500">inventory_2</span>
               Tactical Asset Utilization
            </h3>
            <div className="h-[350px]">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={wasteSurplusData} margin={{ top: 20 }}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.4} />
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b', fontWeight: 700}} dy={10} />
                     <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                     <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                     <Bar dataKey="consumed" fill="#0ea5e9" radius={[4, 4, 0, 0]} barSize={36} name="Consumed" />
                     <Bar dataKey="waste" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={36} name="Waste" />
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>

         <div className="bg-sky-500 text-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden flex flex-col justify-between">
            <div className="absolute right-0 top-0 p-12 opacity-10 pointer-events-none">
               <span className="material-symbols-outlined text-[200px] text-white">speed</span>
            </div>
            <div className="relative z-10">
               <h3 className="text-2xl font-black flex items-center gap-3 mb-2 tracking-tight">
                  <span className="material-symbols-outlined">bolt</span>
                  Workflow Velocity
               </h3>
               <p className="text-[11px] text-sky-900/70 uppercase tracking-widest font-black mb-10">Real-time throughput metrics</p>
               
               <div className="grid grid-cols-2 gap-8">
                  {[
                    { label: 'Avg Approval', value: '3.8h', icon: 'timer' },
                    { label: 'System Load', value: '42%', icon: 'lan' },
                    { label: 'Success Rate', value: '96.4%', icon: 'check_circle' },
                    { label: 'Active Tasks', value: '18', icon: 'pending_actions' }
                  ].map((kpi, i) => (
                    <div key={i} className="space-y-2">
                       <div className="flex items-center gap-2 text-sky-900/80">
                          <span className="material-symbols-outlined text-[16px]">{kpi.icon}</span>
                          <span className="text-[10px] font-black uppercase tracking-widest">{kpi.label}</span>
                       </div>
                       <div className="text-4xl lg:text-5xl font-black tracking-tight">{kpi.value}</div>
                    </div>
                  ))}
               </div>
            </div>
            
            <div className="relative z-10 pt-8 border-t border-sky-600/30 mt-12 flex justify-between items-center">
               <span className="text-[11px] font-black tracking-widest uppercase text-sky-900/70">Engine: TACTICAL-V4</span>
               <button className="bg-slate-900 text-white hover:bg-slate-800 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg hover:-translate-y-0.5">Download Metrics</button>
            </div>
         </div>
      </div>
    </div>
  );
};
export default Analytics;
