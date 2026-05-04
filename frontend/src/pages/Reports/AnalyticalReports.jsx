import { useState, useEffect } from 'react';
import API from '../../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
  AreaChart, Area
} from 'recharts';

const AnalyticalReports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await API.get('/emergency/stats');
        console.log('[AnalyticalReports] data received:', res.data);
        setStats(res.data);
      } catch (err) {
        const msg = err.response?.data?.message || err.message || 'Unknown error';
        console.error('[AnalyticalReports] fetch failed:', msg, err);
        setError(msg);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const exportCSV = () => {
    if (!stats) return;
    const rows = [
      ['SYSTEM REPORT — ANALYTICAL INTELLIGENCE'],
      [],
      ['METRIC', 'VALUE'],
      ['Total Incidents', stats.total],
      ['Active Missions', stats.activeMissions],
      ['Avg Response Time (min)', stats.avgResponseTime],
      ['Resource Allocations', stats.resourceCount],
      ['Registered Personnel', stats.totalUsers],
      [],
      ['INCIDENT TYPE', 'COUNT'],
      ...(stats.byType || []).map(t => [t.disaster_type, t.total]),
      [],
      ['SEVERITY', 'COUNT'],
      ...(stats.bySeverity || []).map(s => [s.severity, s.total]),
      [],
      ['STATUS', 'COUNT'],
      ...(stats.byStatus || []).map(s => [s.status, s.total]),
      [],
      ['LOCATION', 'INCIDENT COUNT'],
      ...(stats.byLocation || []).map(l => [l.location, l.total]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `system_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
      <div className="w-14 h-14 border-4 border-white/5 border-t-blue-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-black uppercase tracking-[0.25em] text-[10px] animate-pulse">Processing Intelligence Terminal...</p>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-white py-12">
      <div className="w-20 h-20 bg-red-500/10 rounded-[2rem] flex items-center justify-center border border-red-500/20">
        <span className="material-symbols-outlined text-4xl text-red-500">error</span>
      </div>
      <div className="text-center max-w-xl">
        <h2 className="text-2xl font-black uppercase tracking-tighter mb-3">Data Fetch Failed</h2>
        <p className="text-red-400 font-black text-sm uppercase tracking-widest bg-red-500/10 border border-red-500/20 rounded-2xl px-6 py-4">{error}</p>
        <p className="text-slate-500 font-bold text-xs mt-4 uppercase tracking-widest">Check the browser console (F12) for full details</p>
      </div>
      <button onClick={() => window.location.reload()} className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-widest rounded-2xl transition-all hover:-translate-y-1">
        Retry Connection
      </button>
    </div>
  );

  /* ─── Derived data ─── */
  const typeData     = (stats?.byType     || []).map(t => ({ name: t.disaster_type, value: Number(t.total) }));
  const severityData = (stats?.bySeverity || []).map(s => ({ name: s.severity,      value: Number(s.total) }));
  const statusData   = (stats?.byStatus   || []).map(s => ({ name: s.status,        value: Number(s.total) }));
  const locationData = (stats?.byLocation || []).slice(0, 5).map(l => ({ name: l.location, value: Number(l.total) }));
  const trendData    = (stats?.timeSeries || []).map(t => ({
    date: new Date(t.date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    incidents: Number(t.count),
  }));

  const COLORS = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6', '#06b6d4'];
  const SEV_COLORS = { Critical: '#ef4444', High: '#f97316', Medium: '#f59e0b', Low: '#10b981' };

  const Tip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-[#0f172a] border border-white/10 px-5 py-4 rounded-2xl shadow-2xl backdrop-blur-md">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 border-b border-white/5 pb-2">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="text-sm font-black text-white">
            {p.value} <span style={{ color: p.color || '#60a5fa' }} className="text-xs">{p.name || 'Records'}</span>
          </p>
        ))}
      </div>
    );
  };

  const EmptyChart = ({ msg = 'No data available' }) => (
    <div className="flex flex-col items-center justify-center h-full gap-4 opacity-30">
      <span className="material-symbols-outlined text-5xl text-slate-600">bar_chart_off</span>
      <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-600">{msg}</p>
    </div>
  );

  const kpis = [
    { label: 'Total Reports',     value: stats?.total          || 0,    icon: 'monitoring',   accent: '#3b82f6', sub: 'All-time intake'       },
    { label: 'Active Missions',   value: stats?.activeMissions || 0,    icon: 'my_location',  accent: '#f59e0b', sub: 'Assigned + In-Progress' },
    { label: 'Avg Response',      value: `${stats?.avgResponseTime || 0}m`, icon: 'timer',    accent: '#10b981', sub: 'Report → Resolution'    },
    { label: 'Resource Allocations', value: stats?.resourceCount || 0,  icon: 'inventory_2', accent: '#8b5cf6', sub: 'Total deployed assets'  },
  ];

  return (
    <div className="space-y-8 max-w-[1700px] mx-auto w-full py-6 text-white animate-in fade-in duration-500">

      {/* ── HEADER ── */}
      <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-950 p-10 rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-700 rounded-full blur-[180px] opacity-8 translate-x-1/3 -translate-y-1/2" />
          <div className="absolute bottom-0 left-1/3 w-[300px] h-[300px] bg-indigo-700 rounded-full blur-[120px] opacity-5 translate-y-1/2" />
        </div>
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="px-4 py-1.5 bg-blue-600/10 text-blue-400 border border-blue-600/20 text-[10px] font-black tracking-[0.2em] rounded-full uppercase">Strategic Intelligence Unit</span>
            <span className="flex items-center gap-2 px-4 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black tracking-[0.2em] rounded-full uppercase">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Tactical Sync
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">System Report</h1>
          <p className="text-slate-400 font-bold mt-3 text-sm uppercase tracking-[0.25em] opacity-60">Cross-module intelligence · Operational metrics · Incident analytics</p>
        </div>
        <div className="relative z-10 mt-8 md:mt-0">
          <button
            onClick={exportCSV}
            className="flex items-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black text-[11px] uppercase tracking-[0.2em] rounded-2xl transition-all shadow-2xl shadow-blue-600/30 hover:-translate-y-1"
          >
            <span className="material-symbols-outlined text-xl">download</span>
            Export CSV Report
          </button>
        </div>
      </div>

      {/* ── KPI ROW ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((k, i) => (
          <div key={i} className="group relative bg-slate-900 border border-white/5 rounded-3xl p-8 overflow-hidden backdrop-blur-md hover:border-white/10 transition-all shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-10 transition-opacity duration-700" style={{ background: k.accent, transform: 'translate(30%,-30%)' }} />
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 border transition-transform duration-500 group-hover:scale-110"
              style={{ background: `${k.accent}18`, borderColor: `${k.accent}30`, color: k.accent }}>
              <span className="material-symbols-outlined text-3xl">{k.icon}</span>
            </div>
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{k.label}</p>
            <h3 className="text-4xl font-black tracking-tighter text-white leading-none mb-4">{k.value}</h3>
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* ── CHARTS ROW 1: Bar (8) + Donut (4) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Incident Volume by Type */}
        <div className="lg:col-span-8 bg-slate-900 border border-white/5 rounded-3xl p-10 backdrop-blur-md shadow-2xl">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-xl font-black tracking-tighter uppercase flex items-center gap-4">
              <span className="w-2 h-10 rounded-full bg-blue-600 shadow-[0_0_12px_rgba(37,99,235,0.5)]" />
              Incident Volume by Type
            </h3>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] bg-white/5 px-4 py-2 rounded-xl border border-white/5">{typeData.length} types</span>
          </div>
          {/* CRITICAL FIX: explicit pixel height, not min-h */}
          <div style={{ height: 320 }}>
            {typeData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeData} margin={{ top: 5, right: 10, left: -10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 900 }} dy={12} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#475569', fontWeight: 900 }} />
                  <Tooltip content={<Tip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={50}>
                    {typeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <EmptyChart msg="Awaiting incident classification data" />}
          </div>
        </div>

        {/* Status Donut */}
        <div className="lg:col-span-4 bg-slate-900 border border-white/5 rounded-3xl p-10 backdrop-blur-md shadow-2xl">
          <h3 className="text-xl font-black tracking-tighter uppercase flex items-center gap-4 mb-10">
            <span className="w-2 h-10 rounded-full bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.5)]" />
            Status Matrix
          </h3>
          <div style={{ height: 320 }}>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="42%" innerRadius={75} outerRadius={115} paddingAngle={6} dataKey="value" stroke="none">
                    {statusData.map((_, i) => <Cell key={i} fill={COLORS[(i + 2) % COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={<Tip />} />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: '9px', fontWeight: 900, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.15em', paddingTop: '20px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : <EmptyChart msg="Awaiting status triage" />}
          </div>
        </div>
      </div>

      {/* ── CHARTS ROW 2: Area Timeline (full width) ── */}
      <div className="bg-slate-900 border border-white/5 rounded-3xl p-10 backdrop-blur-md shadow-2xl">
        <div className="flex justify-between items-center mb-10">
          <h3 className="text-xl font-black tracking-tighter uppercase flex items-center gap-4">
            <span className="w-2 h-10 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]" />
            Tactical Intensity — Last 30 Days
          </h3>
          <span className="flex items-center gap-2 text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] bg-emerald-500/5 px-5 py-2.5 rounded-full border border-emerald-500/10">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
            Live Stream
          </span>
        </div>
        <div style={{ height: 340 }}>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 5, right: 20, left: -10, bottom: 20 }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff06" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 900 }} dy={12} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#475569', fontWeight: 900 }} />
                <Tooltip content={<Tip />} />
                <Area type="monotone" dataKey="incidents" name="Incidents" stroke="#10b981" strokeWidth={4} fill="url(#areaGrad)" dot={false} activeDot={{ r: 6, fill: '#10b981', strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-4 opacity-30">
              <span className="material-symbols-outlined text-5xl text-slate-600">show_chart</span>
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-600">Timeline stream initializing...</p>
            </div>
          )}
        </div>
      </div>

      {/* ── CHARTS ROW 3: Severity (5) + Hotspots (7) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Severity Breakdown — horizontal bars */}
        <div className="lg:col-span-5 bg-slate-900 border border-white/5 rounded-3xl p-10 backdrop-blur-md shadow-2xl">
          <h3 className="text-xl font-black tracking-tighter uppercase flex items-center gap-4 mb-10">
            <span className="w-2 h-10 rounded-full bg-red-600 shadow-[0_0_12px_rgba(239,68,68,0.5)]" />
            Severity Breakdown
          </h3>
          {severityData.length > 0 ? (
            <div className="space-y-5">
              {severityData.map((s, i) => {
                const max = Math.max(...severityData.map(x => x.value));
                const pct = max > 0 ? (s.value / max) * 100 : 0;
                const color = SEV_COLORS[s.name] || COLORS[i % COLORS.length];
                return (
                  <div key={i}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[11px] font-black text-slate-300 uppercase tracking-[0.15em]">{s.name}</span>
                      <span className="text-[12px] font-black text-white">{s.value}</span>
                    </div>
                    <div className="h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{ width: `${pct}%`, background: color, boxShadow: `0 0 12px ${color}60` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 gap-4 opacity-30">
              <span className="material-symbols-outlined text-4xl text-slate-600">warning_off</span>
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-600">No severity data</p>
            </div>
          )}
        </div>

        {/* Geographic Hotspots */}
        <div className="lg:col-span-7 bg-slate-900 border border-white/5 rounded-3xl p-10 backdrop-blur-md shadow-2xl">
          <h3 className="text-xl font-black tracking-tighter uppercase flex items-center gap-4 mb-10">
            <span className="w-2 h-10 rounded-full bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.5)]" />
            Geographic Intensity Sectors
          </h3>
          {locationData.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {locationData.map((loc, i) => (
                <div key={i} className="group relative p-6 bg-black/40 border border-white/5 rounded-[1.5rem] overflow-hidden hover:border-indigo-500/30 transition-all duration-500 shadow-inner">
                  <div className="absolute inset-0 bg-indigo-600 opacity-0 group-hover:opacity-5 transition-opacity rounded-[1.5rem]" />
                  <div className="w-12 h-12 bg-indigo-600/10 rounded-xl flex items-center justify-center mb-5 border border-indigo-500/20 group-hover:bg-indigo-600 group-hover:border-indigo-400 transition-all duration-500">
                    <span className="material-symbols-outlined text-2xl text-indigo-400 group-hover:text-white transition-colors">location_searching</span>
                  </div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] truncate mb-2">{loc.name}</p>
                  <p className="text-3xl font-black text-white tracking-tighter leading-none mb-1">{loc.value}</p>
                  <p className="text-[9px] font-black text-slate-700 uppercase tracking-[0.25em]">Events</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 gap-4 opacity-30">
              <span className="material-symbols-outlined text-4xl text-slate-600">map</span>
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-600">Geographic intelligence initializing</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default AnalyticalReports;
