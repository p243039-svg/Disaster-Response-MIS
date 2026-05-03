import { useState, useEffect } from 'react';
import API from '../../services/api';

const FieldAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const res = await API.get('/field/assignments');
      setAssignments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (assignmentId, newStatus) => {
    if (!window.confirm(`Update status to ${newStatus}?`)) return;
    
    setUpdatingId(assignmentId);
    try {
      await API.put(`/field/assignments/${assignmentId}/status`, { status: newStatus });
      fetchAssignments();
      alert('Assignment status updated');
    } catch (err) {
      alert('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-display-sm text-on-surface font-bold">My Assignments</h2>
        <p className="text-body-sm text-on-surface-variant mt-1">Current and past mission assignments</p>
      </div>

      <div className="bg-white border border-outline-variant rounded-sm shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-container-lowest border-b border-outline-variant">
              <tr>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Incident ID</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Location</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Disaster Type</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Severity</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Status</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {assignments.length === 0 ? (
                <tr><td colSpan={6} className="p-6 text-center text-on-surface-variant">No assignments yet</td></tr>
              ) : (
                assignments.map(a => (
                  <tr key={a.assignment_id} className="hover:bg-surface-container-lowest transition-colors">
                    <td className="p-4 font-bold text-on-surface">{a.report_id}</td>
                    <td className="p-4">{a.location}</td>
                    <td className="p-4 text-body-sm">{a.disaster_type}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-sm text-xs font-bold ${
                        a.severity === 'Critical' ? 'bg-error-container text-error' : 
                        a.severity === 'High' ? 'bg-orange-100 text-orange-700' : 
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {a.severity}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-sm text-xs font-bold ${
                        a.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 
                        a.status === 'InProgress' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="p-4 flex gap-2">
                      {a.status !== 'Completed' && (
                        <>
                          <button 
                            onClick={() => handleStatusUpdate(a.assignment_id, 'InProgress')}
                            disabled={updatingId === a.assignment_id}
                            className="px-3 py-1 bg-blue-500 text-white rounded-sm text-xs font-bold hover:bg-blue-600 disabled:opacity-50"
                          >
                            Start
                          </button>
                          <button 
                            onClick={() => handleStatusUpdate(a.assignment_id, 'Completed')}
                            disabled={updatingId === a.assignment_id}
                            className="px-3 py-1 bg-emerald-500 text-white rounded-sm text-xs font-bold hover:bg-emerald-600 disabled:opacity-50"
                          >
                            Complete
                          </button>
                        </>
                      )}
                      <button className="px-3 py-1 bg-secondary text-white rounded-sm text-xs font-bold hover:bg-secondary/80">
                        Details
                      </button>
                    </td>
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

export default FieldAssignments;
