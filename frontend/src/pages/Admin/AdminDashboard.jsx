import { useState, useEffect, useRef } from 'react';
import API from '../../services/api';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Legend, PieChart, Pie, Cell
} from 'recharts';
import { Link } from 'react-router-dom';

// Import sub-components or logic
// For brevity and to keep the file manageable, we will integrate the logic directly
// but styled to match the new dashboard aesthetic.

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Data for different tabs
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [selectedRole, setSelectedRole] = useState(null);

  const fetchDashboardData = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    
    try {
      const [statRes, auditRes, userRes, roleRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/audit'),
        API.get('/admin/users'),
        API.get('/admin/roles')
      ]);
      
      setStats(statRes.data);
      setAuditLogs(auditRes.data);
      setUsers(userRes.data);
      setRoles(roleRes.data);
      
      if (roleRes.data.length > 0 && !selectedRole) {
        setSelectedRole(roleRes.data[0]);
        const parsed = roleRes.data[0].permissions ? JSON.parse(roleRes.data[0].permissions) : {};
        setPermissions(parsed);
      }
      
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching admin dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => fetchDashboardData(true), 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-white/5 border-t-sky-500 rounded-full animate-spin"></div>
        <p className="text-slate-400 font-medium animate-pulse uppercase tracking-[0.2em] text-[10px]">Initializing Command Center...</p>
      </div>
    );
  }

  // Chart Data (Mock/Calculated)
  const incidentByTypeData = [
    { name: 'Flood', value: 45 }, { name: 'Fire', value: 32 }, { name: 'Earthquake', value: 12 }, { name: 'Landslide', value: 25 }, { name: 'Medical', value: 60 }
  ];

  const resourceAllocationData = [
    { name: 'Allocated', value: 75 }, { name: 'Reserve', value: 25 }
  ];
  const COLORS = ['#3b82f6', '#1e293b'];

  const tabs = [
    { id: 'Overview', icon: 'dashboard' },
    { id: 'Users', icon: 'manage_accounts' },
    { id: 'Analytics', icon: 'insights' },
    { id: 'Audit Log', icon: 'receipt_long' },
    { id: 'Permissions', icon: 'shield_person' }
  ];

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-4">
      
      {/* Dynamic Header & Live Counters */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
         {/* Command Header */}
         <div className="xl:col-span-2 bg-slate-950 p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between min-h-[160px] shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-10 pointer-events-none"></div>
            <div className="relative z-10 flex justify-between items-start">
               <div>
                  <h1 className="text-xl font-black text-white tracking-tight">CENTRAL COMMAND</h1>
                  <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] mt-1">Operational Strategic Oversight</p>
               </div>
               <div className={`flex items-center gap-2 px-3 py-1 rounded-full border border-white/5 text-[9px] font-black uppercase tracking-widest ${refreshing ? 'bg-sky-500/10 text-sky-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${refreshing ? 'bg-sky-400 animate-spin' : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'}`}></span>
                  {refreshing ? 'Syncing...' : 'Live System'}
               </div>
            </div>
            <div className="relative z-10 flex items-center gap-4 mt-4">
               <div className="flex flex-col">
                  <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Last Update</span>
                  <span className="text-xs font-bold text-white mt-0.5">{lastUpdated.toLocaleTimeString()}</span>
               </div>
               <div className="w-px h-6 bg-white/10"></div>
               <div className="flex flex-col">
                  <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Integrity</span>
                  <span className="text-xs font-bold text-emerald-400 mt-0.5 uppercase">Optimal</span>
               </div>
            </div>
         </div>

         {/* Mini Live Counters */}
         <div className="xl:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
               { label: 'Total Users', value: stats?.totalUsers || 0, icon: 'group', color: 'text-sky-400' },
               { label: 'Active Incidents', value: stats?.activeIncidents || 0, icon: 'warning', color: 'text-red-400' },
               { label: 'Units Deployed', value: stats?.activeTeams || 0, icon: 'local_police', color: 'text-amber-400' },
               { label: 'Resource Stock', value: stats?.totalResources || 0, icon: 'inventory_2', color: 'text-emerald-400' }
            ].map((c, i) => (
               <div key={i} className="bg-slate-900 border border-white/5 p-4 rounded-2xl flex flex-col justify-between shadow-lg hover:border-white/10 transition-all">
                  <span className={`material-symbols-outlined text-[20px] ${c.color}`}>{c.icon}</span>
                  <div className="mt-4">
                     <p className="text-[18px] font-black text-white leading-none">{c.value}</p>
                     <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest mt-1.5">{c.label}</p>
                  </div>
               </div>
            ))}
         </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-1 bg-slate-900/50 p-1.5 rounded-xl border border-white/5 w-fit shadow-inner">
         {tabs.map(t => (
            <button 
               key={t.id}
               onClick={() => setActiveTab(t.id)}
               className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === t.id ? 'bg-blue-600 text-white shadow-[0_4px_15px_rgba(37,99,235,0.4)]' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
               <span className="material-symbols-outlined text-[18px]">{t.icon}</span>
               {t.id}
            </button>
         ))}
      </div>

      {/* Tab Content */}
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
         
         {/* OVERVIEW TAB */}
         {activeTab === 'Overview' && (
            <div className="space-y-6">
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Incident Bar Chart */}
                  <div className="lg:col-span-2 bg-slate-900 border border-white/5 p-6 rounded-2xl shadow-xl">
                     <div className="flex justify-between items-center mb-8">
                        <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-3">
                           <span className="w-1 h-4 bg-sky-500 rounded-full"></span>
                           Regional Incident Profile
                        </h3>
                     </div>
                     <div className="h-[280px]">
                        <ResponsiveContainer width="100%" height="100%">
                           <BarChart data={incidentByTypeData} layout="vertical" margin={{ left: -20, right: 20 }}>
                              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} strokeOpacity={0.05} />
                              <XAxis type="number" hide />
                              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b', fontWeight: 600}} width={80} />
                              <Tooltip cursor={{fill: 'rgba(255,255,255,0.03)'}} contentStyle={{ backgroundColor: '#07090e', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', fontSize: '10px' }} />
                              <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                           </BarChart>
                        </ResponsiveContainer>
                     </div>
                  </div>

                  {/* Resource Pie Chart */}
                  <div className="bg-slate-900 border border-white/5 p-6 rounded-2xl shadow-xl flex flex-col">
                     <h3 className="text-xs font-black text-white uppercase tracking-widest mb-8 flex items-center gap-3">
                        <span className="w-1 h-4 bg-emerald-500 rounded-full"></span>
                        Resource Readiness
                     </h3>
                     <div className="flex-1 flex flex-col items-center justify-center">
                        <div className="h-[200px] w-full">
                           <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                 <Pie data={resourceAllocationData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                    {resourceAllocationData.map((entry, index) => (
                                       <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                 </Pie>
                                 <Tooltip contentStyle={{ backgroundColor: '#07090e', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '10px' }} />
                              </PieChart>
                           </ResponsiveContainer>
                        </div>
                        <div className="mt-4 flex gap-6">
                           <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active</span>
                           </div>
                           <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-slate-800"></span>
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Reserve</span>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Recent Security Feed */}
               <div className="bg-slate-900 border border-white/5 rounded-2xl shadow-2xl overflow-hidden">
                  <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/5">
                     <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Live Security Audit</h3>
                     <button onClick={() => setActiveTab('Audit Log')} className="text-[9px] font-black text-sky-400 uppercase tracking-widest hover:text-white transition-colors">Full Logs</button>
                  </div>
                  <div className="overflow-x-auto">
                     <table className="w-full text-left">
                        <thead>
                           <tr className="border-b border-white/5">
                              <th className="py-3 px-6 text-[9px] font-black text-slate-500 uppercase tracking-widest">Operator</th>
                              <th className="py-3 px-6 text-[9px] font-black text-slate-500 uppercase tracking-widest">Action</th>
                              <th className="py-3 px-6 text-[9px] font-black text-slate-500 uppercase tracking-widest">Timestamp</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                           {auditLogs.slice(0, 5).map(log => (
                              <tr key={log.audit_id} className="hover:bg-white/5 transition-colors">
                                 <td className="py-3 px-6">
                                    <div className="flex items-center gap-3">
                                       <div className="w-6 h-6 rounded bg-sky-500/10 text-sky-400 flex items-center justify-center text-[9px] font-black">{log.user_name?.[0]}</div>
                                       <span className="text-[11px] font-bold text-slate-300">{log.user_name}</span>
                                    </div>
                                 </td>
                                 <td className="py-3 px-6 text-[10px] font-black text-white uppercase tracking-tighter">{log.action}</td>
                                 <td className="py-3 px-6 text-[10px] font-bold text-slate-500">{new Date(log.logged_at).toLocaleTimeString()}</td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               </div>
            </div>
         )}

         {/* USERS TAB */}
         {activeTab === 'Users' && (
            <div className="bg-slate-900 border border-white/5 rounded-2xl shadow-2xl p-6">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest">Personnel Directory</h3>
                  <button className="btn-primary">Provision User</button>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full text-left">
                     <thead>
                        <tr className="border-b border-white/5">
                           <th className="py-4 px-6 text-[9px] font-black text-slate-500 uppercase tracking-widest">Identity</th>
                           <th className="py-4 px-6 text-[9px] font-black text-slate-500 uppercase tracking-widest">Role</th>
                           <th className="py-4 px-6 text-[9px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                           <th className="py-4 px-6 text-[9px] font-black text-slate-500 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-white/5">
                        {users.map(u => (
                           <tr key={u.user_id} className="hover:bg-white/5 transition-colors">
                              <td className="py-4 px-6">
                                 <p className="text-xs font-bold text-white">{u.name}</p>
                                 <p className="text-[10px] text-slate-500">{u.email}</p>
                              </td>
                              <td className="py-4 px-6 text-[10px] font-black text-sky-400 uppercase tracking-widest">{u.role}</td>
                              <td className="py-4 px-6">
                                 <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${u.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                                    {u.is_active ? 'ACTIVE' : 'SUSPENDED'}
                                 </span>
                              </td>
                              <td className="py-4 px-6 text-right">
                                 <button className="text-slate-500 hover:text-white transition-colors"><span className="material-symbols-outlined text-[18px]">edit_note</span></button>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
         )}

         {/* ANALYTICS TAB */}
         {activeTab === 'Analytics' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="bg-slate-900 border border-white/5 p-6 rounded-2xl shadow-xl">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest mb-8">Resource Demand Matrix</h3>
                  <div className="h-[300px]">
                     <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={incidentByTypeData}>
                           <defs>
                              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                 <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                 <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                              </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
                           <XAxis dataKey="name" tick={{fontSize: 10, fill: '#64748b'}} axisLine={false} tickLine={false} />
                           <YAxis tick={{fontSize: 10, fill: '#64748b'}} axisLine={false} tickLine={false} />
                           <Tooltip contentStyle={{ backgroundColor: '#07090e', border: '1px solid rgba(255,255,255,0.1)', fontSize: '10px' }} />
                           <Area type="monotone" dataKey="value" stroke="#3b82f6" fillOpacity={1} fill="url(#colorValue)" strokeWidth={3} />
                        </AreaChart>
                     </ResponsiveContainer>
                  </div>
               </div>

               <div className="bg-slate-900 border border-white/5 p-6 rounded-2xl shadow-xl">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest mb-8">Role Distribution</h3>
                  <div className="h-[300px]">
                     <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={roles.map(r => ({ name: r.role_name, count: users.filter(u => u.role === r.role_name).length }))}>
                           <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
                           <XAxis dataKey="name" tick={{fontSize: 9, fill: '#64748b', fontWeight: 900}} axisLine={false} tickLine={false} />
                           <YAxis tick={{fontSize: 10, fill: '#64748b'}} axisLine={false} tickLine={false} />
                           <Tooltip contentStyle={{ backgroundColor: '#07090e', border: '1px solid rgba(255,255,255,0.1)', fontSize: '10px' }} />
                           <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={30} />
                        </BarChart>
                     </ResponsiveContainer>
                  </div>
               </div>
            </div>
         )}

         {/* AUDIT LOG TAB */}
         {activeTab === 'Audit Log' && (
            <div className="bg-slate-900 border border-white/5 rounded-2xl shadow-2xl overflow-hidden">
               <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest">Full Audit Trail</h3>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{auditLogs.length} Records Detected</span>
               </div>
               <div className="overflow-x-auto max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
                  <table className="w-full text-left">
                     <thead className="sticky top-0 bg-slate-900 z-10 border-b border-white/5">
                        <tr>
                           <th className="py-4 px-6 text-[9px] font-black text-slate-500 uppercase tracking-widest">Operator</th>
                           <th className="py-4 px-6 text-[9px] font-black text-slate-500 uppercase tracking-widest">Action</th>
                           <th className="py-4 px-6 text-[9px] font-black text-slate-500 uppercase tracking-widest">Context</th>
                           <th className="py-4 px-6 text-[9px] font-black text-slate-500 uppercase tracking-widest">Stamp</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-white/5">
                        {auditLogs.map(log => (
                           <tr key={log.audit_id} className="hover:bg-white/5 transition-colors">
                              <td className="py-4 px-6">
                                 <p className="text-xs font-bold text-white">{log.user_name}</p>
                                 <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{log.role_name}</p>
                              </td>
                              <td className="py-4 px-6">
                                 <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[9px] font-black text-white uppercase">{log.action}</span>
                              </td>
                              <td className="py-4 px-6">
                                 <p className="text-[10px] text-slate-400 font-medium truncate max-w-[200px]">{log.new_value}</p>
                              </td>
                              <td className="py-4 px-6">
                                 <p className="text-[10px] font-black text-white">{new Date(log.logged_at).toLocaleTimeString()}</p>
                                 <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{new Date(log.logged_at).toLocaleDateString()}</p>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
         )}

         {/* PERMISSIONS TAB */}
         {activeTab === 'Permissions' && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
               <div className="lg:col-span-1 space-y-2">
                  <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 pl-2">Authority Profiles</h4>
                  {roles.map(role => (
                     <button 
                        key={role.role_id}
                        onClick={() => {
                           setSelectedRole(role);
                           const parsed = role.permissions ? JSON.parse(role.permissions) : {};
                           setPermissions(parsed);
                        }}
                        className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left ${selectedRole?.role_id === role.role_id ? 'bg-blue-600 text-white border-blue-500 shadow-xl shadow-blue-500/20' : 'bg-slate-900 text-slate-400 border-white/5 hover:border-white/20'}`}
                     >
                        <span className="text-[10px] font-black uppercase tracking-widest">{role.role_name}</span>
                        <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                     </button>
                  ))}
               </div>

               <div className="lg:col-span-3 bg-slate-900 border border-white/5 rounded-2xl shadow-2xl p-6">
                  <div className="flex justify-between items-center mb-8 pb-4 border-b border-white/5">
                     <div>
                        <h3 className="text-xs font-black text-white uppercase tracking-widest">Security Matrix: {selectedRole?.role_name}</h3>
                        <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Granular Authorization Layer</p>
                     </div>
                     <button className="btn-success">Push Policy</button>
                  </div>
                  
                  <div className="space-y-4">
                     {['emergency', 'rescue', 'resource', 'hospital', 'finance', 'admin'].map(mod => (
                        <div key={mod} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 group hover:border-white/10 transition-all">
                           <div>
                              <p className="text-[10px] font-black text-white uppercase tracking-widest">{mod} Module</p>
                              <p className="text-[9px] text-slate-500 mt-0.5">Define access vectors for this functional zone.</p>
                           </div>
                           <div className="flex gap-2">
                              {['read', 'write', 'delete'].map(act => (
                                 <button 
                                    key={act}
                                    className={`px-3 py-1 rounded text-[8px] font-black uppercase tracking-widest transition-all ${permissions[mod]?.[act] ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/40' : 'bg-white/5 text-slate-400 hover:text-white'}`}
                                 >
                                    {act}
                                 </button>
                              ))}
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
         )}

      </div>
    </div>
  );
};

export default AdminDashboard;
