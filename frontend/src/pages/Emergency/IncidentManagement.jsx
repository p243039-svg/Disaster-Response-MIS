import { useState, useEffect } from 'react';
import API from '../../services/api';

const IncidentManagement = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    disaster_type: '',
    severity: '',
    location: ''
  });
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    setRefreshing(true);
    try {
      const res = await API.get('/emergency', { params: filters });
      setReports(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const exportToCSV = () => {
    const headers = ['Report ID', 'Type', 'Location', 'Severity', 'Status', 'Reporter', 'Date'];
    const rows = reports.map(r => [
      `RPT-${String(r.report_id).padStart(5, '0')}`,
      r.disaster_type,
      r.location,
      r.severity,
      r.status || 'Pending',
      r.citizen_name || 'Anonymous',
      new Date(r.reported_at).toLocaleString()
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `incidents_export_${new Date().toISOString().slice(0,10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const severityStyle = (sev) => {
    const s = sev?.trim();
    if (s === 'Critical') return 'bg-error-container text-on-error-container border-error';
    if (s === 'High') return 'bg-tertiary-fixed text-on-tertiary-fixed-variant border-tertiary';
    if (s === 'Medium') return 'bg-secondary-fixed text-on-secondary-fixed-variant border-secondary';
    return 'bg-surface-container-highest text-on-surface-variant border-outline';
  };

  const statusStyle = (status) => {
    const s = status?.trim() || 'New';
    if (s === 'Resolved') return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    if (s === 'InProgress') return 'bg-amber-100 text-amber-700 border-amber-200';
    if (s === 'Assigned') return 'bg-blue-100 text-blue-700 border-blue-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  if (loading && reports.length === 0) return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div></div>;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto w-full">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-headline-md text-on-surface">Live Incident Management</h2>
          <p className="text-body-sm text-on-surface-variant mt-1">Full registry of emergency reports with status tracking and coordination history.</p>
        </div>
        <div className="flex gap-2">
            <button 
              onClick={exportToCSV}
              className="btn-outlined !border-emerald-600 text-emerald-600 hover:bg-emerald-50"
            >
                <span className="material-symbols-outlined text-[18px]">download</span>
                EXPORT CSV
            </button>
            <button 
              onClick={fetchIncidents} 
              disabled={refreshing}
              className="btn-outlined"
            >
                <span className={`material-symbols-outlined text-[18px] ${refreshing ? 'animate-spin' : ''}`}>refresh</span>
                {refreshing ? 'SYNCING...' : 'RELOAD FEED'}
            </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-sm shadow-sm grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
        <div className="flex flex-col gap-1.5">
          <label className="text-data-label text-on-surface-variant uppercase">Search Location/ID</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline text-[18px]">search</span>
            <input 
              type="text" value={filters.location} onChange={e => setFilters({...filters, location: e.target.value})}
              className="w-full !pl-10 !pr-4 py-2 bg-surface-container-low border border-outline-variant rounded-sm text-body-sm text-on-surface focus:border-secondary focus:outline-none"
              placeholder="Search location..."
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-data-label text-on-surface-variant uppercase">Status</label>
          <select 
            value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})}
            className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded-sm text-body-sm text-on-surface focus:border-secondary focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Assigned">Assigned</option>
            <option value="InProgress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-data-label text-on-surface-variant uppercase">Type</label>
          <select 
            value={filters.disaster_type} onChange={e => setFilters({...filters, disaster_type: e.target.value})}
            className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded-sm text-body-sm text-on-surface focus:border-secondary focus:outline-none"
          >
            <option value="">All Types</option>
            <option value="Flood">Flood</option>
            <option value="Fire">Fire</option>
            <option value="Earthquake">Earthquake</option>
            <option value="Landslide">Landslide</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-data-label text-on-surface-variant uppercase">Severity</label>
          <select 
            value={filters.severity} onChange={e => setFilters({...filters, severity: e.target.value})}
            className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded-sm text-body-sm text-on-surface focus:border-secondary focus:outline-none"
          >
            <option value="">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
        <button onClick={fetchIncidents} className="btn-primary h-[38px]">Apply Filters</button>
      </div>

      {/* Incident Table */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-sm overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th className="py-4 px-4 text-data-label text-on-surface-variant uppercase">Incident ID</th>
                <th className="py-4 px-4 text-data-label text-on-surface-variant uppercase">Location & Type</th>
                <th className="py-4 px-4 text-data-label text-on-surface-variant uppercase">Reporter</th>
                <th className="py-4 px-4 text-data-label text-on-surface-variant uppercase text-center">Severity</th>
                <th className="py-4 px-4 text-data-label text-on-surface-variant uppercase text-center">Status</th>
                <th className="py-4 px-4 text-data-label text-on-surface-variant uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {reports.map((r) => (
                <tr key={r.report_id} className="hover:bg-surface-container-low transition-colors group">
                  <td className="py-4 px-4 text-body-sm font-mono text-secondary">RPT-{String(r.report_id).padStart(5, '0')}</td>
                  <td className="py-4 px-4">
                    <div className="text-body-sm font-bold text-on-surface">{r.disaster_type}</div>
                    <div className="text-[11px] text-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">location_on</span> {r.location}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="text-body-sm text-on-surface">{r.citizen_name || 'Anonymous'}</div>
                    <div className="text-[10px] text-on-surface-variant uppercase">{new Date(r.reported_at).toLocaleDateString()}</div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className={`px-2 py-1 rounded-sm text-[10px] font-bold uppercase border ${severityStyle(r.severity)}`}>
                      {r.severity}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase border ${statusStyle(r.status)}`}>
                      {r.status || 'Pending'}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button 
                      onClick={() => setSelectedReport(r)}
                      className="text-secondary hover:underline text-data-label font-bold flex items-center gap-1 ml-auto"
                    >
                      <span className="material-symbols-outlined text-[16px]">visibility</span>
                      DETAILS
                    </button>
                  </td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr><td colSpan={6} className="py-20 text-center text-body-sm text-on-surface-variant italic">No incidents found matching criteria.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-surface card-surface max-w-2xl w-full relative animate-in slide-in-from-bottom duration-300">
            <button onClick={() => setSelectedReport(null)} className="absolute right-4 top-4 text-outline hover:text-on-surface">
              <span className="material-symbols-outlined">close</span>
            </button>
            <div className="p-8 space-y-6">
              <div className="border-b border-outline-variant pb-6">
                <p className="text-data-label text-on-surface-variant uppercase">Case Record: RPT-{String(selectedReport.report_id).padStart(5, '0')}</p>
                <h3 className="text-display-sm text-on-surface">{selectedReport.disaster_type} Incident in {selectedReport.location}</h3>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                    <div>
                        <p className="text-data-label text-on-surface-variant uppercase mb-1">Reporter Information</p>
                        <p className="text-body-sm font-semibold">{selectedReport.citizen_name || 'Anonymous'}</p>
                        <p className="text-[12px] text-on-surface-variant">{selectedReport.reporter_contact || 'No contact provided'}</p>
                    </div>
                    <div>
                        <p className="text-data-label text-on-surface-variant uppercase mb-1">Reported At</p>
                        <p className="text-body-sm font-semibold">{new Date(selectedReport.reported_at).toLocaleString()}</p>
                    </div>
                    <div>
                        <p className="text-data-label text-on-surface-variant uppercase mb-1">Last Updated</p>
                        <p className="text-body-sm">{new Date(selectedReport.updated_at).toLocaleString()}</p>
                    </div>
                </div>
                <div className="bg-surface-container-low p-4 rounded-sm border border-outline-variant">
                    <p className="text-data-label text-on-surface-variant uppercase mb-2">Detailed Narrative</p>
                    <p className="text-body-sm italic text-on-surface leading-relaxed">"{selectedReport.description || 'No detailed description provided by reporter.'}"</p>
                </div>
              </div>

              <div className="bg-secondary-container/20 p-5 rounded-sm border border-secondary/20">
                <h4 className="text-data-label text-secondary uppercase font-bold mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">history</span>
                    Coordination Status
                </h4>
                <div className="flex items-center gap-4">
                    <select 
                      defaultValue={selectedReport.status || 'Pending'}
                      className="bg-white border border-outline rounded-sm px-3 py-2 text-body-sm flex-1"
                      onChange={async (e) => {
                          try {
                              await API.put(`/emergency/${selectedReport.report_id}/status`, { status: e.target.value });
                              fetchIncidents();
                              setSelectedReport({...selectedReport, status: e.target.value});
                          } catch { alert('Failed to update status'); }
                      }}
                    >
                        <option value="Pending">Pending Review</option>
                        <option value="Assigned">Team Assigned</option>
                        <option value="InProgress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                    </select>
                    <p className="text-[11px] text-on-surface-variant flex-1">Changing status updates the live feed for all emergency responders.</p>
                </div>
              </div>

              <button onClick={() => setSelectedReport(null)} className="btn-outlined w-full py-3 font-bold uppercase tracking-widest">Close Record</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IncidentManagement;
