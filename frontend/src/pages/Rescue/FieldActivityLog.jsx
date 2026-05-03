import { useState, useEffect } from 'react';
import API from '../../services/api';

const FieldActivityLog = () => {
  const [logs, setLogs] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    report_id: '',
    action: '',
    resources_used: []
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [logsRes, assignRes] = await Promise.all([
        API.get('/field/logs'),
        API.get('/field/assignments')
      ]);
      setLogs(logsRes.data);
      setAssignments(assignRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.report_id || !formData.action) {
      alert('Please fill all required fields');
      return;
    }

    setSubmitting(true);
    try {
      await API.post('/field/logs', formData);
      fetchData();
      setFormData({ report_id: '', action: '', resources_used: [] });
      setShowForm(false);
      alert('Activity logged successfully');
    } catch (err) {
      alert('Failed to log activity');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end gap-4">
        <div>
          <h2 className="text-display-sm text-on-surface font-bold">Activity Log</h2>
          <p className="text-body-sm text-on-surface-variant mt-1">Record field operations and resource consumption</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-secondary text-white rounded-sm font-bold hover:bg-secondary/90"
        >
          {showForm ? 'Cancel' : 'Log Activity'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-surface-container-lowest p-6 rounded-sm space-y-4">
          <div>
            <label className="text-data-label text-on-surface-variant uppercase">Incident *</label>
            <select
              value={formData.report_id}
              onChange={(e) => setFormData({ ...formData, report_id: e.target.value })}
              className="w-full p-3 mt-2 border border-outline-variant rounded-sm bg-white"
              required
            >
              <option value="">Select incident</option>
              {assignments.map(a => (
                <option key={a.report_id} value={a.report_id}>
                  {a.location} - {a.disaster_type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-data-label text-on-surface-variant uppercase">Action Description *</label>
            <textarea
              value={formData.action}
              onChange={(e) => setFormData({ ...formData, action: e.target.value })}
              className="w-full p-3 mt-2 border border-outline-variant rounded-sm h-24"
              placeholder="Describe what action was taken"
              required
            ></textarea>
          </div>

          <div>
            <label className="text-data-label text-on-surface-variant uppercase">Resources Used (optional)</label>
            <textarea
              value={formData.resources_used.join('\n')}
              onChange={(e) => setFormData({ ...formData, resources_used: e.target.value.split('\n').filter(r => r.trim()) })}
              className="w-full p-3 mt-2 border border-outline-variant rounded-sm h-16"
              placeholder="List resources used (one per line)"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-secondary text-white font-bold rounded-sm hover:bg-secondary/90 disabled:opacity-50"
          >
            {submitting ? 'Logging...' : 'Save Activity'}
          </button>
        </form>
      )}

      {/* Logs List */}
      <div className="space-y-4">
        {logs.length === 0 ? (
          <div className="bg-white p-6 border border-outline-variant rounded-sm text-center text-on-surface-variant">
            No activity logs yet
          </div>
        ) : (
          logs.map((log, idx) => (
            <div key={idx} className="bg-white p-6 border border-outline-variant rounded-sm">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="text-data-label text-on-surface-variant uppercase">Incident #{log.record_id}</p>
                  <h3 className="text-headline-sm font-bold mt-1">{log.new_value?.substr(0, 50)}...</h3>
                </div>
                <span className="text-body-sm text-on-surface-variant">{new Date(log.timestamp).toLocaleDateString()}</span>
              </div>
              <p className="text-body-md text-on-surface whitespace-pre-wrap">{log.new_value}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default FieldActivityLog;
