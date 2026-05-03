import { useState, useEffect } from 'react';
import API from '../../services/api';

const MyReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchMyReports = async () => {
      try {
        const res = await API.get('/emergency/my');
        setReports(res.data);
      } catch (err) {
        console.error('Failed to fetch reports', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyReports();
  }, []);

  const filteredReports = reports.filter(r => filter === 'All' || r.status === filter);

  const getStatusStyle = (status) => {
    const s = status?.trim();
    if (s === 'Resolved') return 'bg-emerald-50 text-emerald-600 border-emerald-100';
    if (s === 'InProgress') return 'bg-amber-50 text-amber-600 border-amber-100';
    if (s === 'Assigned') return 'bg-sky-50 text-sky-600 border-sky-100';
    return 'bg-slate-50 text-slate-500 border-slate-100';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="w-16 h-16 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin shadow-xl shadow-blue-600/10"></div>
        <p className="text-slate-500 font-black uppercase tracking-widest text-[11px]">Syncing with Command Center...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 space-y-10 animate-in fade-in duration-500">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
           <h1 className="text-xl font-black text-slate-900 tracking-tight">Incident History</h1>
           <p className="text-slate-500 mt-2 font-medium text-sm">Track the status of all your submitted emergency reports in real-time.</p>
        </div>

        {/* Status Filters */}
        <div className="flex bg-slate-100 p-1.5 rounded-[1.25rem] border border-slate-200">
           {['All', 'Pending', 'Assigned', 'InProgress', 'Resolved'].map(s => (
             <button 
               key={s} 
               onClick={() => setFilter(s)}
               className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-tight transition-all ${
                 filter === s ? 'bg-white text-slate-900 shadow-lg shadow-slate-200/50 border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'
               }`}
             >
               {s === 'InProgress' ? 'Active' : s}
             </button>
           ))}
        </div>
      </div>

      {/* Main Content Area */}
      {filteredReports.length > 0 ? (
        <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-sky-400 to-emerald-400"></div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                   <th className="py-6 px-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">ID / Incident Type</th>
                   <th className="py-6 px-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">Location</th>
                   <th className="py-6 px-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">Severity</th>
                   <th className="py-6 px-8 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Operation Status</th>
                   <th className="py-6 px-8 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredReports.map((r) => (
                  <tr 
                    key={r.report_id} 
                    onClick={() => setSelectedReport(r)}
                    className="hover:bg-slate-50/80 cursor-pointer transition-all group"
                  >
                    <td className="py-6 px-8">
                       <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 ${
                            r.severity === 'Critical' ? 'bg-red-50 text-red-500 shadow-lg shadow-red-500/10' : 'bg-slate-100 text-slate-500'
                          }`}>
                             <span className="material-symbols-outlined text-[24px]">
                               {r.disaster_type === 'Fire' ? 'local_fire_department' : r.disaster_type === 'Flood' ? 'water_damage' : 'emergency'}
                             </span>
                          </div>
                          <div>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] leading-none mb-1.5">RPT-{String(r.report_id).padStart(5, '0')}</p>
                             <p className="font-black text-slate-800 tracking-tight group-hover:text-blue-600 transition-colors">{r.disaster_type}</p>
                          </div>
                       </div>
                    </td>
                    <td className="py-6 px-8">
                       <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[18px] text-slate-300">location_on</span>
                          <span className="text-sm font-semibold text-slate-600 truncate max-w-[200px]">{r.location}</span>
                       </div>
                    </td>
                    <td className="py-6 px-8">
                       <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                             r.severity === 'Critical' ? 'bg-red-500 animate-pulse' : 
                             r.severity === 'High' ? 'bg-amber-500' : 'bg-slate-400'
                          }`}></div>
                          <span className={`text-xs font-black uppercase tracking-tighter ${
                             r.severity === 'Critical' ? 'text-red-600' : 
                             r.severity === 'High' ? 'text-amber-600' : 'text-slate-500'
                          }`}>{r.severity}</span>
                       </div>
                    </td>
                    <td className="py-6 px-8 text-center">
                       <span className={`inline-flex px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.1em] border ${getStatusStyle(r.status)} shadow-sm`}>
                          {r.status}
                       </span>
                    </td>
                    <td className="py-6 px-8 text-right">
                       <p className="text-sm font-black text-slate-700 leading-none">
                          {new Date(r.reported_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                       </p>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                          {new Date(r.reported_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                       </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-[2.5rem] py-24 text-center shadow-sm">
           <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
              <span className="material-symbols-outlined text-5xl">inventory_2</span>
           </div>
           <h3 className="text-2xl font-black text-slate-800">Clear Records</h3>
           <p className="text-slate-400 mt-2 font-medium max-w-sm mx-auto">No incidents found matching the "{filter}" filter. Your safety is our priority.</p>
        </div>
      )}

      {/* Report Detail Overlay (Reusing same style as Dashboard for consistency) */}
      {selectedReport && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto relative animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-start sticky top-0 bg-white/80 backdrop-blur-xl z-10">
              <div>
                <p className="text-[8px] font-black text-blue-500 uppercase tracking-[0.2em] mb-1">NexusMIS Intelligence</p>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">RPT-{String(selectedReport.report_id).padStart(5, '0')}</h3>
              </div>
              <div className="flex gap-3">
                <span className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(selectedReport.status)}`}>
                   {selectedReport.status}
                </span>
                <button onClick={() => setSelectedReport(null)} className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
               <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Incident Zone</p>
                     <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-blue-500 text-[18px]">location_on</span>
                        <p className="font-black text-slate-800 tracking-tight text-xs">{selectedReport.location}</p>
                     </div>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Classification</p>
                     <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-amber-500 text-[18px]">warning</span>
                        <p className="font-black text-slate-800 tracking-tight text-xs">{selectedReport.disaster_type} / {selectedReport.severity}</p>
                     </div>
                  </div>
               </div>

               <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Observed Details</p>
                  <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm italic text-slate-700 leading-relaxed text-sm">
                     "{selectedReport.description}"
                  </div>
               </div>

               {/* Ops Progress */}
               <div className="p-6 bg-slate-900 rounded-3xl text-white relative overflow-hidden">
                  <span className="material-symbols-outlined absolute right-[-10px] bottom-[-10px] text-[100px] opacity-10">security</span>
                  <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-4">Operational Continuity</p>
                  
                  <div className="flex items-center gap-4">
                     <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg ${
                        selectedReport.status === 'Resolved' ? 'bg-emerald-500' : 'bg-blue-600 animate-pulse'
                     }`}>
                        <span className="material-symbols-outlined text-[24px]">{selectedReport.status === 'Resolved' ? 'check' : 'monitoring'}</span>
                     </div>
                     <div>
                        <h4 className="text-sm font-black tracking-tight">{selectedReport.status === 'Resolved' ? 'Incident Closed' : 'Active Triage'}</h4>
                        <p className="text-slate-400 text-[10px] mt-0.5 font-medium">
                           {selectedReport.status === 'Resolved' ? 'Operations successfully completed.' : 'Teams are coordinating deployment.'}
                        </p>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyReports;
