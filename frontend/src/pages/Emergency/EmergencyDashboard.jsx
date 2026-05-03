import { useState, useEffect, useCallback } from 'react';
import API from '../../services/api';

const EmergencyDashboard = () => {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [availableTeams, setAvailableTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigningIncident, setAssigningIncident] = useState(null);
  const [assigningTeam, setAssigningTeam] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setSyncing(true);
    setError(null);
    console.log('ECC: Initiating tactical data sync...');
    
    try {
      // 1. Fetch Reports (Essential)
      let reportsRes;
      try {
        reportsRes = await API.get('/emergency');
      } catch (e) {
        console.error('ECC: Failed to fetch emergency reports', e);
        throw new Error('Reports feed unreachable.');
      }

      // 2. Fetch Support Data (Non-blocking failures)
      let hospitalRes = { data: [] };
      let teamsRes = { data: [] };
      let statsRes = { data: {} };

      try {
        const [hRes, tRes, sRes] = await Promise.allSettled([
          API.get('/hospital'),
          API.get('/rescue/available'),
          API.get('/emergency/stats')
        ]);
        
        if (hRes.status === 'fulfilled') hospitalRes = hRes.value;
        if (tRes.status === 'fulfilled') teamsRes = tRes.value;
        if (sRes.status === 'fulfilled') statsRes = sRes.value;
      } catch (e) {
        console.warn('ECC: Some support data failed to load', e);
      }
      
      const reportsData = Array.isArray(reportsRes.data) ? reportsRes.data : [];
      
      // Sort reports: Severity Desc, Time Desc
      const sortedReports = reportsData.sort((a, b) => {
        const severityOrder = { 'Critical': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
        const sevA = severityOrder[a.severity?.trim()] || 0;
        const sevB = severityOrder[b.severity?.trim()] || 0;
        if (sevA !== sevB) return sevB - sevA;
        return new Date(b.reported_at) - new Date(a.reported_at);
      });
      
      setReports(sortedReports);
      setStats(statsRes.data);
      setHospitals(Array.isArray(hospitalRes.data) ? hospitalRes.data : []);
      setAvailableTeams(Array.isArray(teamsRes.data) ? teamsRes.data : []);
      console.log(`ECC: Sync complete. ${sortedReports.length} reports loaded.`);
    } catch (err) { 
        console.error('ECC critical failure:', err); 
        setError(err.message || 'Failed to synchronize with tactical center.');
    }
    finally { 
        setLoading(false); 
        setSyncing(false);
    }
  }, []);

  useEffect(() => { 
    fetchData(); 
    const interval = setInterval(fetchData, 30000); // 30s auto-refresh
    return () => clearInterval(interval);
  }, [fetchData]);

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

  const getSeverityBadge = (sev) => {
    const s = sev?.trim();
    if (s === 'Critical') return <span className="bg-red-100 text-red-800 border border-red-200 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 w-fit"><span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>Critical</span>;
    if (s === 'High') return <span className="bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest w-fit">High</span>;
    if (s === 'Medium') return <span className="bg-sky-100 text-sky-800 border border-sky-200 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest w-fit">Medium</span>;
    return <span className="bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest w-fit">Low</span>;
  };

  const getOccupancyColor = (avail, total) => {
    const pct = ((total - avail) / total) * 100;
    if (pct > 90) return 'text-red-600';
    if (pct > 70) return 'text-amber-600';
    return 'text-emerald-600';
  };

  if (loading && reports.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-sky-200 border-t-sky-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium animate-pulse">Connecting to Tactical Feed...</p>
      </div>
    );
  }

  if (error && reports.length === 0) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-2">
            <span className="material-symbols-outlined text-[40px]">dangerous</span>
        </div>
        <h3 className="text-2xl font-black text-slate-800">Tactical Feed Offline</h3>
        <p className="text-slate-500 max-w-md text-center">{error}</p>
        <button onClick={fetchData} className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-all shadow-md mt-4">
            RETRY CONNECTION
        </button>
    </div>
  );

  const totalBeds = hospitals.reduce((acc, h) => acc + (parseInt(h.available_beds) || 0), 0);
  const criticalCount = reports.filter(r => r.severity === 'Critical').length;
  const newReportsCount = reports.filter(r => (r.status || 'Pending') === 'Pending').length;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto w-full py-6 animate-in fade-in duration-500">
      
      {/* Tactical Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 p-4 z-20">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-black tracking-widest rounded-full shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span> LIVE FEED ACTIVE
            </span>
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">radar</span>
        
        <div className="relative z-10">
          <h2 className="text-xl font-black tracking-tight">Emergency Command Center</h2>
          <p className="text-slate-400 font-bold uppercase tracking-widest mt-1 text-xs">Personnel: Operator Alpha-7</p>
        </div>
        <div className="flex gap-4 relative z-10 mt-4 md:mt-0">
          <button 
            onClick={fetchData} 
            disabled={syncing} 
            className="px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all flex items-center gap-2 backdrop-blur-sm"
          >
            <span className={`material-symbols-outlined text-[18px] ${syncing ? 'animate-spin' : ''}`}>refresh</span>
            {syncing ? 'Syncing...' : 'Re-Sync Feed'}
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-sky-50 rounded-bl-full -mr-4 -mt-4 opacity-50 group-hover:scale-110 transition-transform"></div>
          <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest relative z-10">New Reports</p>
          <p className="text-4xl text-slate-800 font-black mt-1 relative z-10">{newReportsCount}</p>
          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-4 overflow-hidden relative z-10">
             <div className="h-full bg-sky-500 rounded-full" style={{width: `${Math.min(100, newReportsCount * 5)}%`}}></div>
          </div>
        </div>
        
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-50 rounded-bl-full -mr-4 -mt-4 opacity-50 group-hover:scale-110 transition-transform"></div>
          <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest relative z-10">Teams Available</p>
          <p className="text-4xl text-emerald-600 font-black mt-1 relative z-10">{availableTeams.length}</p>
          <p className="text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-wider bg-slate-50 inline-block px-2 py-1 rounded-md relative z-10">Ready for deployment</p>
        </div>
        
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-indigo-50 rounded-bl-full -mr-4 -mt-4 opacity-50 group-hover:scale-110 transition-transform"></div>
          <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest relative z-10">Total Hospital Beds</p>
          <p className="text-4xl text-indigo-600 font-black mt-1 relative z-10">{totalBeds}</p>
          <p className="text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-wider bg-slate-50 inline-block px-2 py-1 rounded-md relative z-10">Across all centers</p>
        </div>
        
        <div className="bg-red-50 border border-red-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-red-100 rounded-bl-full -mr-4 -mt-4 opacity-50 group-hover:scale-110 transition-transform"></div>
          <p className="text-[11px] text-red-800/70 font-bold uppercase tracking-widest relative z-10">Critical Incidents</p>
          <p className="text-4xl text-red-600 font-black mt-1 relative z-10">{criticalCount}</p>
          <p className="text-[10px] text-red-700 mt-2 font-black uppercase tracking-widest flex items-center gap-1 relative z-10">
             {criticalCount > 0 && <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>}
             {criticalCount > 0 ? 'Immediate Action Required' : 'Status Normal'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Incident Feed */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <span className="material-symbols-outlined text-sky-600">dynamic_feed</span>
              Live Incident Stream
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full">{reports.length} Logs</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px] lg:min-w-0">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="py-4 px-4 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Report ID</th>
                  <th className="py-4 px-4 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Details</th>
                  <th className="py-4 px-4 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Severity</th>
                  <th className="py-4 px-4 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Status</th>
                  <th className="py-4 px-4 text-[11px] font-bold text-slate-500 uppercase tracking-widest text-right">Coordination</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.map((r) => (
                  <tr key={r.report_id} className="hover:bg-sky-50/50 transition-colors group">
                    <td className="py-4 px-4 text-sm font-black text-sky-700 tracking-wider">
                       RPT-{String(r.report_id).padStart(5, '0')}
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm font-bold text-slate-800">{r.disaster_type}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate max-w-[200px]">
                        <span className="material-symbols-outlined text-[14px]">location_on</span> {r.location}
                      </div>
                    </td>
                    <td className="py-4 px-4 align-middle">
                      {getSeverityBadge(r.severity)}
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-500 font-semibold italic align-middle">
                      {r.status || 'Pending'}
                    </td>
                    <td className="py-4 px-4 text-right align-middle">
                      <div className="flex justify-end items-center gap-3">
                        <button 
                            onClick={() => setSelectedReport(r)}
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                            title="View Incident Details"
                        >
                            <span className="material-symbols-outlined text-[18px]">info</span>
                        </button>
                        {(r.status || 'Pending') === 'Pending' ? (
                          <button 
                            onClick={() => setAssigningIncident(r)}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-md shadow-red-600/20 hover:shadow-red-600/40 hover:-translate-y-0.5"
                          >
                            Assign Team
                          </button>
                        ) : (
                          <span className="text-[10px] text-emerald-600 font-black uppercase tracking-widest flex items-center justify-end gap-1 px-3 py-1.5 bg-emerald-50 rounded-xl border border-emerald-100">
                            <span className="material-symbols-outlined text-[14px]">check_circle</span>
                            Deployed
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {reports.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-16 text-center">
                       <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                          <span className="material-symbols-outlined text-[32px] text-slate-300">task_alt</span>
                       </div>
                       <p className="text-slate-500 font-medium">No active incidents reported.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        </div>

        {/* Medical / Hospital Overview */}
        <div className="lg:col-span-4 space-y-6">
          <div className="flex items-center justify-between">
             <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
               <span className="material-symbols-outlined text-emerald-600">local_hospital</span>
               Medical Bed Capacity
             </h3>
          </div>
          
          <div className="space-y-4">
            {hospitals.map(h => {
                const total = parseInt(h.total_beds) || 1; // Prevent div by zero
                const avail = parseInt(h.available_beds) || 0;
                const occupancy = Math.max(0, Math.min(100, ((total - avail) / total) * 100));
                
                let barColor = 'bg-emerald-500';
                let indicatorColor = 'bg-emerald-500';
                if (occupancy > 90) { barColor = 'bg-red-500'; indicatorColor = 'bg-red-500'; }
                else if (occupancy > 70) { barColor = 'bg-amber-500'; indicatorColor = 'bg-amber-500'; }

                return (
                  <div key={h.hospital_id} className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm relative overflow-hidden group hover:border-slate-300 transition-colors">
                      <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${indicatorColor}`}></div>
                      
                      <div className="flex justify-between items-start mb-3 pl-2">
                          <div>
                             <div className="text-sm font-bold text-slate-800 truncate pr-2 group-hover:text-sky-700 transition-colors">{h.name}</div>
                             <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-0.5">{h.location}</p>
                          </div>
                          <span className={`text-[11px] font-black ${getOccupancyColor(avail, total)} bg-slate-50 px-2 py-1 rounded-md border border-slate-100`}>
                              {avail} AVAIL
                          </span>
                      </div>
                      
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-1 pl-2">
                          <div 
                            className={`h-full transition-all duration-500 ${barColor}`}
                            style={{ width: `${occupancy}%` }}
                          ></div>
                      </div>
                      <div className="flex justify-between pl-2 mt-1">
                         <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Occupancy</span>
                         <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{Math.round(occupancy)}%</span>
                      </div>
                </div>
              );
            })}
            {hospitals.length === 0 && (
               <div className="bg-white border border-slate-200 p-6 rounded-2xl text-center text-slate-500 text-sm">
                  No medical facilities registered.
               </div>
            )}
          </div>
        </div>
      </div>

      {/* Assignment Modal */}
      {assigningIncident && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full relative animate-in zoom-in-95 duration-200 shadow-2xl overflow-hidden">
            <div className="bg-slate-900 text-white p-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500 rounded-full blur-3xl opacity-30 -mr-10 -mt-10"></div>
               <div className="flex justify-between items-start relative z-10">
                 <div>
                   <p className="text-[10px] text-sky-400 font-bold uppercase tracking-widest mb-1">Tactical Deployment</p>
                   <h3 className="text-2xl font-black">Assign Rescue Team</h3>
                   <p className="text-sm text-slate-400 mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">pin_drop</span>
                      RPT-{String(assigningIncident.report_id).padStart(5, '0')} @ {assigningIncident.location}
                   </p>
                 </div>
                 <button onClick={() => {setAssigningIncident(null); setAssigningTeam(null);}} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors">
                   <span className="material-symbols-outlined text-[18px]">close</span>
                 </button>
               </div>
            </div>

            <div className="p-8 space-y-6 bg-slate-50">
              <div className="space-y-3">
                <label className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">Select Available Unit</label>
                <div className="max-h-64 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                  {availableTeams.map(team => (
                    <div 
                      key={team.team_id}
                      onClick={() => setAssigningTeam(team.team_id)}
                      className={`p-4 rounded-2xl cursor-pointer transition-all border-2 flex items-center justify-between ${assigningTeam === team.team_id ? 'bg-sky-50 border-sky-500 shadow-md' : 'bg-white border-slate-200 hover:border-sky-300 hover:shadow-sm'}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${assigningTeam === team.team_id ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/30' : 'bg-slate-100 text-slate-500'}`}>
                          <span className="material-symbols-outlined text-[24px]">{team.team_type === 'Medical' ? 'medical_services' : 'fire_truck'}</span>
                        </div>
                        <div>
                          <p className={`font-bold ${assigningTeam === team.team_id ? 'text-sky-900' : 'text-slate-800'}`}>{team.team_name}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{team.team_type} Unit</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Current Area</p>
                        <p className="text-xs text-slate-700 font-semibold mt-0.5">{team.current_location || 'Base Station'}</p>
                      </div>
                    </div>
                  ))}
                  {availableTeams.length === 0 && (
                     <div className="py-8 flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-slate-200">
                        <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-2">
                           <span className="material-symbols-outlined text-slate-300">block</span>
                        </div>
                        <p className="text-sm font-bold text-slate-700">No Units Available</p>
                        <p className="text-xs text-slate-500 mt-1">All teams are currently deployed.</p>
                     </div>
                  )}
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t border-slate-200">
                <button 
                    onClick={() => {setAssigningIncident(null); setAssigningTeam(null);}}
                    className="flex-1 py-3.5 px-4 bg-white border border-slate-200 text-slate-700 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all"
                >Cancel</button>
                <button 
                  disabled={!assigningTeam || submitting}
                  onClick={handleAssign}
                  className="flex-1 py-3.5 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-red-600/20 hover:shadow-red-600/40 hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
                >
                  {submitting ? 'Deploying...' : 'Deploy Unit Now'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full relative animate-in zoom-in-95 duration-200 shadow-2xl overflow-hidden">
            
            <div className="p-8 pb-6 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Official Incident Record</p>
                <h3 className="text-2xl font-black text-slate-900">RPT-{String(selectedReport.report_id).padStart(5, '0')}</h3>
              </div>
              <div className="flex gap-3 items-center">
                {getSeverityBadge(selectedReport.severity)}
                <button onClick={() => setSelectedReport(null)} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors">
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            </div>

            <div className="p-8 space-y-8 bg-white">
              <div className="flex items-start gap-4 p-5 bg-sky-50 rounded-2xl border border-sky-100">
                 <div className="w-12 h-12 bg-sky-500 text-white rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                    <span className="material-symbols-outlined text-[24px]">{selectedReport.disaster_type === 'Fire' ? 'local_fire_department' : selectedReport.disaster_type === 'Flood' ? 'water_damage' : 'emergency'}</span>
                 </div>
                 <div>
                    <h4 className="text-lg font-black text-slate-800">{selectedReport.disaster_type} Incident</h4>
                    <p className="text-sm text-slate-600 font-medium flex items-center gap-1 mt-1">
                       <span className="material-symbols-outlined text-[16px] text-slate-400">location_on</span>
                       {selectedReport.location}
                    </p>
                 </div>
              </div>

              <div>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Field Description</p>
                 <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-sm text-slate-700 leading-relaxed italic">
                   "{selectedReport.description || 'No detailed description provided by the reporter.'}"
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                     <span className="material-symbols-outlined text-[14px]">person</span> Reporter
                  </p>
                  <p className="font-bold text-slate-800">{selectedReport.citizen_name || 'Anonymous Citizen'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                     <span className="material-symbols-outlined text-[14px]">schedule</span> Time Received
                  </p>
                  <p className="font-bold text-slate-800">{new Date(selectedReport.reported_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</p>
                </div>
              </div>
            </div>
            
            <div className="p-5 border-t border-slate-100 bg-slate-50 flex justify-end">
               <button onClick={() => setSelectedReport(null)} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-slate-100 transition-all shadow-sm">
                  Close Record
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmergencyDashboard;
