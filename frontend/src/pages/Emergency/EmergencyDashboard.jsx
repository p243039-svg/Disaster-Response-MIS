import { useState, useEffect, useCallback, useMemo } from 'react';
import API from '../../services/api';
import DeploymentApprovals from './DeploymentApprovals'; // Assuming it's in the same or reachable folder

const EmergencyDashboard = () => {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [availableTeams, setAvailableTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Incidents'); // Incidents, Approvals, Resources
  
  // Filters
  const [filterType, setFilterType] = useState('All');
  const [filterSeverity, setFilterSeverity] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [assigningIncident, setAssigningIncident] = useState(null);
  const [assigningTeam, setAssigningTeam] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setSyncing(true);
    setError(null);
    try {
      const [reportsRes, hospitalRes, teamsRes, statsRes] = await Promise.allSettled([
        API.get('/emergency'),
        API.get('/hospital'),
        API.get('/rescue/available'),
        API.get('/emergency/stats')
      ]);
      
      if (reportsRes.status === 'fulfilled') {
        const data = Array.isArray(reportsRes.value.data) ? reportsRes.value.data : [];
        setReports(data.sort((a, b) => new Date(b.reported_at) - new Date(a.reported_at)));
      } else {
        throw new Error('Emergency feed unreachable.');
      }

      if (hospitalRes.status === 'fulfilled') setHospitals(hospitalRes.value.data);
      if (teamsRes.status === 'fulfilled') setAvailableTeams(teamsRes.value.data);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);

    } catch (err) { 
        setError(err.message);
    } finally { 
        setLoading(false); 
        setSyncing(false);
    }
  }, []);

  useEffect(() => { 
    fetchData(); 
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const filteredReports = useMemo(() => {
    return reports.filter(r => {
      const matchType = filterType === 'All' || r.disaster_type === filterType;
      const matchSeverity = filterSeverity === 'All' || r.severity === filterSeverity;
      const matchSearch = r.location.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.disaster_type.toLowerCase().includes(searchQuery.toLowerCase());
      return matchType && matchSeverity && matchSearch;
    });
  }, [reports, filterType, filterSeverity, searchQuery]);

  const handleAssign = async () => {
    if (!assigningTeam || !assigningIncident) return;
    setSubmitting(true);
    try {
      await API.post('/rescue/assign', { 
        team_id: assigningTeam, 
        report_id: assigningIncident.report_id 
      });
      setAssigningIncident(null);
      setAssigningTeam(null);
      fetchData();
    } catch (err) {
      alert('Failed to assign team: ' + (err.response?.data?.message || 'Server error'));
    } finally {
      setSubmitting(false);
    }
  };

  const getSeverityColor = (sev) => {
    switch(sev?.trim()) {
      case 'Critical': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'High': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'Medium': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
    }
  };

  if (loading && reports.length === 0) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-white/5 border-t-blue-500 rounded-full animate-spin"></div>
      <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] animate-pulse">Establishing Tactical Link...</p>
    </div>
  );

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto w-full py-6 animate-in fade-in duration-500 text-white">
      
      {/* Premium Command Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-950 p-8 rounded-2xl shadow-2xl relative overflow-hidden border border-white/5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3 opacity-10 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 bg-blue-600/10 text-blue-400 border border-blue-600/20 text-[9px] font-black tracking-widest rounded-full uppercase">Operational Node</span>
            <span className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-black tracking-widest rounded-full uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> LIVE SECURE
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tighter uppercase">Emergency Command Center</h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.2em] mt-1 text-[10px] opacity-70">Unified Tactical Response & Dispatch HQ</p>
        </div>

        <div className="flex items-center gap-4 relative z-10">
          <button onClick={fetchData} disabled={syncing} className="btn-secondary flex items-center gap-2">
            <span className={`material-symbols-outlined text-[18px] ${syncing ? 'animate-spin' : ''}`}>sync</span>
            {syncing ? 'Syncing...' : 'Refresh Feed'}
          </button>
        </div>
      </div>

      {/* Tactical Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Active Reports', value: reports.length, icon: 'emergency', color: 'text-blue-400' },
          { label: 'Critical Priority', value: reports.filter(r => r.severity === 'Critical').length, icon: 'warning', color: 'text-red-500' },
          { label: 'Rescue Units', value: availableTeams.length, icon: 'groups', color: 'text-emerald-500' },
          { label: 'Bed Availability', value: hospitals.reduce((acc, h) => acc + (parseInt(h.available_beds) || 0), 0), icon: 'local_hospital', color: 'text-indigo-400' }
        ].map((stat, i) => (
          <div key={i} className="bg-slate-900/40 border border-white/5 p-6 rounded-2xl backdrop-blur-md relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-24 h-24 ${stat.color} opacity-5 -mr-8 -mt-8 rounded-full blur-2xl group-hover:opacity-10 transition-opacity`}></div>
            <div className="flex justify-between items-start mb-4">
              <span className={`material-symbols-outlined ${stat.color} text-[32px]`}>{stat.icon}</span>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Live Metrics</span>
            </div>
            <p className="text-3xl font-black tracking-tighter">{stat.value}</p>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 bg-slate-950 p-1.5 rounded-xl border border-white/5 w-fit shadow-inner">
        {['Incidents', 'Approvals', 'Resources'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-2.5 px-6 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
              activeTab === tab 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
              : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      {activeTab === 'Incidents' && (
        <div className="space-y-6">
          {/* Filters Bar */}
          <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl flex flex-wrap gap-4 items-center backdrop-blur-md">
            <div className="flex-1 min-w-[200px] relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-[18px]">search</span>
              <input 
                type="text" 
                placeholder="SEARCH INCIDENTS OR LOCATIONS..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-[10px] font-black tracking-widest text-white focus:border-blue-500/50 outline-none transition-all"
              />
            </div>
            <select 
              value={filterType} 
              onChange={e => setFilterType(e.target.value)}
              className="bg-black/20 border border-white/10 rounded-xl py-2.5 px-4 text-[10px] font-black tracking-widest text-white outline-none focus:border-blue-500/50"
            >
              <option value="All">ALL TYPES</option>
              <option value="Fire">FIRE</option>
              <option value="Flood">FLOOD</option>
              <option value="Medical">MEDICAL</option>
              <option value="Accident">ACCIDENT</option>
            </select>
            <select 
              value={filterSeverity} 
              onChange={e => setFilterSeverity(e.target.value)}
              className="bg-black/20 border border-white/10 rounded-xl py-2.5 px-4 text-[10px] font-black tracking-widest text-white outline-none focus:border-blue-500/50"
            >
              <option value="All">ALL SEVERITY</option>
              <option value="Critical">CRITICAL</option>
              <option value="High">HIGH</option>
              <option value="Medium">MEDIUM</option>
              <option value="Low">LOW</option>
            </select>
          </div>

          {/* Incident Table */}
          <div className="bg-slate-900/40 border border-white/5 rounded-2xl overflow-hidden backdrop-blur-md">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-black/40 border-b border-white/5">
                  <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Ref ID</th>
                  <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Incident Details</th>
                  <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Severity</th>
                  <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Assignments</th>
                  <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                  <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredReports.map(r => (
                  <tr key={r.report_id} className="hover:bg-white/5 transition-all group">
                    <td className="p-5 text-[11px] font-black text-blue-400 tracking-widest">#{String(r.report_id).padStart(5, '0')}</td>
                    <td className="p-5">
                      <p className="text-[11px] font-black uppercase tracking-widest text-white mb-1">{r.disaster_type}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1 opacity-70">
                        <span className="material-symbols-outlined text-[14px]">location_on</span> {r.location}
                      </p>
                    </td>
                    <td className="p-5">
                      <span className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border ${getSeverityColor(r.severity)}`}>
                        {r.severity}
                      </span>
                    </td>
                    <td className="p-5">
                       <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-slate-700"></span>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                             {r.assigned_team_name || 'NO UNIT DISPATCHED'}
                          </span>
                       </div>
                    </td>
                    <td className="p-5">
                       <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${r.status === 'Resolved' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></span>
                          <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{r.status || 'PENDING'}</span>
                       </div>
                    </td>
                    <td className="p-5 text-right">
                       <div className="flex justify-end gap-2">
                          <button onClick={() => setSelectedReport(r)} className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 text-slate-400 hover:text-white transition-all">
                             <span className="material-symbols-outlined text-[18px]">visibility</span>
                          </button>
                          {(r.status || 'Pending') === 'Pending' && (
                             <button 
                                onClick={() => setAssigningIncident(r)}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-black text-[9px] uppercase tracking-widest rounded-xl shadow-lg shadow-blue-600/20 hover:-translate-y-0.5 transition-all"
                             >
                                Dispatch Team
                             </button>
                          )}
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredReports.length === 0 && (
              <div className="py-20 text-center">
                 <span className="material-symbols-outlined text-slate-700 text-6xl mb-4">analytics</span>
                 <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[10px]">No incidents matching tactical filters</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'Approvals' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
           <DeploymentApprovals embedded={true} />
        </div>
      )}

      {activeTab === 'Resources' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-500">
           <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                 <span className="material-symbols-outlined text-indigo-400">local_hospital</span>
                 Facility Status Overview
              </h3>
              <div className="space-y-4">
                 {hospitals.map(h => {
                    const total = h.total_beds || 1;
                    const avail = h.available_beds || 0;
                    const pct = Math.round(((total - avail) / total) * 100);
                    return (
                      <div key={h.hospital_id} className="p-4 bg-black/20 rounded-xl border border-white/5 flex items-center justify-between">
                         <div>
                            <p className="text-[11px] font-black text-white uppercase tracking-widest">{h.name}</p>
                            <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mt-1">{h.location}</p>
                         </div>
                         <div className="text-right">
                            <p className={`text-sm font-black ${pct > 90 ? 'text-red-500' : 'text-emerald-500'}`}>{pct}% LOAD</p>
                            <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">{avail} BEDS READY</p>
                         </div>
                      </div>
                    );
                 })}
              </div>
           </div>
           
           <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                 <span className="material-symbols-outlined text-emerald-400">groups</span>
                 Rescue Unit Readiness
              </h3>
              <div className="space-y-4">
                 {availableTeams.map(t => (
                    <div key={t.team_id} className="p-4 bg-black/20 rounded-xl border border-white/5 flex items-center gap-4">
                       <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center text-emerald-400">
                          <span className="material-symbols-outlined text-[20px]">{t.team_type === 'Medical' ? 'medical_services' : 'fire_truck'}</span>
                       </div>
                       <div>
                          <p className="text-[11px] font-black text-white uppercase tracking-widest">{t.team_name}</p>
                          <p className="text-[9px] text-emerald-500 font-black uppercase tracking-widest mt-1">AVAILABLE - READY FOR DEPLOYMENT</p>
                       </div>
                    </div>
                 ))}
                 {availableTeams.length === 0 && (
                   <div className="py-12 text-center text-slate-500 font-black uppercase tracking-[0.2em] text-[10px]">
                      All tactical units are currently deployed
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* Assignment Modal (Refined) */}
      {assigningIncident && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
           <div className="bg-[#0f172a] max-w-lg w-full rounded-3xl relative overflow-hidden border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="bg-blue-600 p-8 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl opacity-20 -mr-16 -mt-16"></div>
                 <div className="relative z-10 flex justify-between items-start">
                    <div>
                       <p className="text-[10px] text-blue-100 font-black uppercase tracking-[0.2em] mb-1">Tactical Dispatch</p>
                       <h3 className="text-2xl font-black text-white tracking-tight">Assign Rescue Unit</h3>
                       <p className="text-[11px] text-blue-100 font-black uppercase tracking-widest mt-1 opacity-80">RPT-{String(assigningIncident.report_id).padStart(5, '0')} | {assigningIncident.location}</p>
                    </div>
                    <button onClick={() => setAssigningIncident(null)} className="text-white hover:rotate-90 transition-transform">
                       <span className="material-symbols-outlined">close</span>
                    </button>
                 </div>
              </div>

              <div className="p-8 space-y-6">
                 <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Available Units</label>
                    <div className="max-h-64 overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-white/10">
                       {availableTeams.map(team => (
                          <div 
                             key={team.team_id}
                             onClick={() => setAssigningTeam(team.team_id)}
                             className={`p-4 rounded-2xl cursor-pointer border transition-all flex items-center justify-between ${
                                assigningTeam === team.team_id 
                                ? 'bg-blue-600/10 border-blue-500/50 ring-1 ring-blue-500/50' 
                                : 'bg-white/5 border-white/10 hover:border-white/20'
                             }`}
                          >
                             <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${assigningTeam === team.team_id ? 'bg-blue-600 text-white' : 'bg-white/5 text-slate-400'}`}>
                                   <span className="material-symbols-outlined">{team.team_type === 'Medical' ? 'medical_services' : 'fire_truck'}</span>
                                </div>
                                <div>
                                   <p className={`text-[11px] font-black uppercase tracking-widest ${assigningTeam === team.team_id ? 'text-blue-400' : 'text-white'}`}>{team.team_name}</p>
                                   <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mt-1">{team.team_type} Unit</p>
                                </div>
                             </div>
                          </div>
                       ))}
                       {availableTeams.length === 0 && (
                         <div className="py-12 text-center text-slate-500 font-black uppercase tracking-[0.2em] text-[10px]">No units ready for dispatch</div>
                       )}
                    </div>
                 </div>

                 <button 
                    disabled={!assigningTeam || submitting} 
                    onClick={handleAssign}
                    className="w-full btn-primary !py-4 shadow-blue-600/20"
                 >
                    {submitting ? 'DISPATCHING...' : 'CONFIRM TACTICAL DEPLOYMENT'}
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Incident Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
           <div className="bg-[#0f172a] max-w-2xl w-full rounded-3xl relative overflow-hidden border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="p-8 border-b border-white/5 bg-black/20 flex justify-between items-center">
                 <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Incident Profile</p>
                    <h3 className="text-xl font-black text-white tracking-tighter uppercase">RPT-{String(selectedReport.report_id).padStart(5, '0')}</h3>
                 </div>
                 <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border ${getSeverityColor(selectedReport.severity)}`}>
                       {selectedReport.severity}
                    </span>
                    <button onClick={() => setSelectedReport(null)} className="text-slate-400 hover:text-white transition-colors">
                       <span className="material-symbols-outlined">close</span>
                    </button>
                 </div>
              </div>

              <div className="p-8 space-y-8">
                 <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-4">
                       <div>
                          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Disaster Type</p>
                          <div className="flex items-center gap-3 text-white">
                             <span className="material-symbols-outlined text-blue-400">emergency</span>
                             <span className="text-sm font-black uppercase tracking-widest">{selectedReport.disaster_type}</span>
                          </div>
                       </div>
                       <div>
                          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Coordinates</p>
                          <div className="flex items-center gap-3 text-white">
                             <span className="material-symbols-outlined text-emerald-400">pin_drop</span>
                             <span className="text-sm font-black uppercase tracking-widest">{selectedReport.location}</span>
                          </div>
                       </div>
                    </div>
                    <div className="space-y-4">
                       <div>
                          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Timestamp</p>
                          <div className="flex items-center gap-3 text-white">
                             <span className="material-symbols-outlined text-amber-400">schedule</span>
                             <span className="text-sm font-black uppercase tracking-widest">
                                {new Date(selectedReport.reported_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                             </span>
                          </div>
                       </div>
                       <div>
                          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Source</p>
                          <div className="flex items-center gap-3 text-white">
                             <span className="material-symbols-outlined text-indigo-400">person</span>
                             <span className="text-sm font-black uppercase tracking-widest">{selectedReport.citizen_name || 'ANONYMOUS'}</span>
                          </div>
                       </div>
                    </div>
                 </div>

                 <div>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3">Field Intel Description</p>
                    <div className="p-6 bg-black/40 rounded-2xl border border-white/5 text-sm font-bold text-slate-300 leading-relaxed italic border-l-4 border-l-blue-500">
                       "{selectedReport.description || 'NO ADDITIONAL DATA PROVIDED BY FIELD AGENTS.'}"
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default EmergencyDashboard;
