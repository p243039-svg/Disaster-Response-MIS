import { useState, useEffect } from 'react';
import API from '../../services/api';

const FieldDashboard = () => {
  const [stats, setStats] = useState({ active_assignments: 0, pending_requests: 0, team_status: 'Available' });
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [dashRes, assignRes] = await Promise.all([
        API.get('/field/dashboard'),
        API.get('/field/assignments')
      ]);
      setStats(dashRes.data);
      setAssignments(assignRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end gap-4">
        <div>
          <h2 className="text-display-sm text-on-surface font-bold">Field Officer Dashboard</h2>
          <p className="text-body-sm text-on-surface-variant mt-1">Mission Status & Assignment Overview</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 border border-outline-variant rounded-sm shadow-sm">
          <p className="text-data-label text-on-surface-variant uppercase">Active Assignments</p>
          <h3 className="text-display-sm font-bold text-secondary">{stats.active_assignments}</h3>
          <p className="text-body-sm text-on-surface-variant mt-2">Ongoing missions</p>
        </div>

        <div className="bg-white p-6 border border-outline-variant rounded-sm shadow-sm">
          <p className="text-data-label text-on-surface-variant uppercase">Pending Requests</p>
          <h3 className="text-display-sm font-bold text-tertiary">{stats.pending_requests}</h3>
          <p className="text-body-sm text-on-surface-variant mt-2">Awaiting approval</p>
        </div>

        <div className={`bg-white p-6 border rounded-sm shadow-sm ${stats.team_status === 'Available' ? 'border-emerald-500' : 'border-orange-500'}`}>
          <p className="text-data-label text-on-surface-variant uppercase">Team Status</p>
          <h3 className={`text-display-sm font-bold ${stats.team_status === 'Available' ? 'text-emerald-600' : 'text-orange-600'}`}>
            {stats.team_status}
          </h3>
          <p className="text-body-sm text-on-surface-variant mt-2">Current availability</p>
        </div>
      </div>

      {/* Recent Assignments */}
      <div className="bg-white border border-outline-variant rounded-sm shadow-sm p-6">
        <h3 className="text-headline-md font-bold mb-4">Active Assignments</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-container-lowest">
              <tr>
                <th className="p-3 text-left text-data-label text-on-surface-variant">Location</th>
                <th className="p-3 text-left text-data-label text-on-surface-variant">Disaster Type</th>
                <th className="p-3 text-left text-data-label text-on-surface-variant">Severity</th>
                <th className="p-3 text-left text-data-label text-on-surface-variant">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {assignments.length === 0 ? (
                <tr><td colSpan={4} className="p-4 text-center text-on-surface-variant">No active assignments</td></tr>
              ) : (
                assignments.map(a => (
                  <tr key={a.assignment_id} className="hover:bg-surface-container-lowest">
                    <td className="p-3">{a.location}</td>
                    <td className="p-3">{a.disaster_type}</td>
                    <td className="p-3"><span className={`px-2 py-1 rounded text-xs font-bold ${a.severity === 'Critical' ? 'bg-error-container text-error' : 'bg-warning-container'}`}>{a.severity}</span></td>
                    <td className="p-3"><span className={`px-2 py-1 rounded text-xs font-bold ${a.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>{a.status}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FieldDashboard;
