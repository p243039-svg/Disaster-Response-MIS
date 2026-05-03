import { useState, useEffect } from 'react';
import API from '../../services/api';

const FieldResourceRequest = () => {
  const [assignments, setAssignments] = useState([]);
  const [requests, setRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('form');
  const [formData, setFormData] = useState({
    report_id: '',
    resource_type: 'Food',
    quantity: '',
    unit: 'kg',
    justification: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [assignRes, reqRes] = await Promise.all([
        API.get('/field/assignments'),
        API.get('/field/requests')
      ]);
      setAssignments(assignRes.data);
      setRequests(reqRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.report_id || !formData.quantity) {
      alert('Please fill all required fields');
      return;
    }

    setSubmitting(true);
    try {
      await API.post('/field/requests', formData);
      alert('Resource request submitted successfully');
      setFormData({ report_id: '', resource_type: 'Food', quantity: '', unit: 'kg', justification: '' });
      fetchData();
      setActiveTab('requests');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-display-sm text-on-surface font-bold">Resource Requests</h2>
        <p className="text-body-sm text-on-surface-variant mt-1">Request supplies for active assignments</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-outline-variant">
        <button
          onClick={() => setActiveTab('form')}
          className={`px-4 py-3 font-bold text-sm uppercase tracking-wider ${activeTab === 'form' ? 'border-b-2 border-secondary text-secondary' : 'text-on-surface-variant'}`}
        >
          New Request
        </button>
        <button
          onClick={() => setActiveTab('requests')}
          className={`px-4 py-3 font-bold text-sm uppercase tracking-wider ${activeTab === 'requests' ? 'border-b-2 border-secondary text-secondary' : 'text-on-surface-variant'}`}
        >
          My Requests ({requests.length})
        </button>
      </div>

      {/* Form Tab */}
      {activeTab === 'form' && (
        <form onSubmit={handleSubmit} className="bg-white p-6 border border-outline-variant rounded-sm shadow-sm space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-data-label text-on-surface-variant uppercase">Incident *</label>
              <select
                value={formData.report_id}
                onChange={(e) => setFormData({ ...formData, report_id: e.target.value })}
                className="w-full p-3 mt-1 border border-outline-variant rounded-sm bg-white"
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
              <label className="text-data-label text-on-surface-variant uppercase">Resource Type *</label>
              <select
                value={formData.resource_type}
                onChange={(e) => setFormData({ ...formData, resource_type: e.target.value })}
                className="w-full p-3 mt-1 border border-outline-variant rounded-sm bg-white"
                required
              >
                <option>Food</option>
                <option>Water</option>
                <option>Medicine</option>
                <option>Shelter Equipment</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-data-label text-on-surface-variant uppercase">Quantity *</label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full p-3 mt-1 border border-outline-variant rounded-sm"
                placeholder="Enter quantity"
                required
              />
            </div>

            <div>
              <label className="text-data-label text-on-surface-variant uppercase">Unit *</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full p-3 mt-1 border border-outline-variant rounded-sm bg-white"
              >
                <option>kg</option>
                <option>liters</option>
                <option>units</option>
                <option>tents</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-data-label text-on-surface-variant uppercase">Justification *</label>
            <textarea
              value={formData.justification}
              onChange={(e) => setFormData({ ...formData, justification: e.target.value })}
              className="w-full p-3 mt-1 border border-outline-variant rounded-sm h-24"
              placeholder="Explain why this resource is needed"
              required
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-secondary text-white font-bold rounded-sm hover:bg-secondary/90 disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      )}

      {/* Requests List Tab */}
      {activeTab === 'requests' && (
        <div className="bg-white border border-outline-variant rounded-sm shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-container-lowest border-b">
                <tr>
                  <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Resource</th>
                  <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Quantity</th>
                  <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Incident</th>
                  <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Submitted</th>
                  <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {requests.length === 0 ? (
                  <tr><td colSpan={5} className="p-6 text-center text-on-surface-variant">No requests yet</td></tr>
                ) : (
                  requests.map(r => (
                    <tr key={r.req_id} className="hover:bg-surface-container-lowest">
                      <td className="p-4 font-bold">{r.request_note?.split('\n')[0]}</td>
                      <td className="p-4">-</td>
                      <td className="p-4">{r.location}</td>
                      <td className="p-4 text-xs">{new Date(r.created_at).toLocaleDateString()}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-sm text-xs font-bold ${
                          r.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                          r.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default FieldResourceRequest;
