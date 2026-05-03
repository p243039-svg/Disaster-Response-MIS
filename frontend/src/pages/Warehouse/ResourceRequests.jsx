import { useState, useEffect } from 'react';
import API from '../../services/api';

const ResourceRequests = () => {
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState('Pending');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectId, setRejectId] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, [status]);

  const fetchRequests = async () => {
    try {
      const res = await API.get(`/warehouse/requests?status=${status}`);
      setRequests(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (reqId) => {
    if (!window.confirm('Approve this resource request?')) return;
    
    setProcessing(reqId);
    try {
      await API.put(`/warehouse/requests/${reqId}/approve`);
      fetchRequests();
      alert('Request approved');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to approve');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (reqId) => {
    if (!rejectReason) {
      alert('Please enter rejection reason');
      return;
    }

    setProcessing(reqId);
    try {
      await API.put(`/warehouse/requests/${reqId}/reject`, { reason: rejectReason });
      fetchRequests();
      setRejectId(null);
      setRejectReason('');
      alert('Request rejected');
    } catch (err) {
      alert('Failed to reject');
    } finally {
      setProcessing(null);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-display-sm text-on-surface font-bold">Resource Allocation Requests</h2>
        <p className="text-body-sm text-on-surface-variant mt-1">Approve or reject field team resource requests</p>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 border-b border-outline-variant">
        {['Pending', 'Approved', 'Rejected'].map(s => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-4 py-3 font-bold text-sm uppercase tracking-wider ${
              status === s ? 'border-b-2 border-secondary text-secondary' : 'text-on-surface-variant'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Requests Table */}
      <div className="bg-white border border-outline-variant rounded-sm shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-container-lowest border-b">
              <tr>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Request ID</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Requested By</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Incident</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Reason</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Submitted</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {requests.length === 0 ? (
                <tr><td colSpan={6} className="p-6 text-center text-on-surface-variant">No {status.toLowerCase()} requests</td></tr>
              ) : (
                requests.map(r => (
                  <tr key={r.req_id} className="hover:bg-surface-container-lowest">
                    <td className="p-4 font-bold">#{r.req_id}</td>
                    <td className="p-4">{r.requested_by_name || 'Field Officer'}</td>
                    <td className="p-4 text-xs">{r.reference_id}</td>
                    <td className="p-4 text-xs truncate max-w-xs">{r.request_note}</td>
                    <td className="p-4 text-xs">{new Date(r.created_at).toLocaleDateString()}</td>
                    <td className="p-4 flex gap-2">
                      {status === 'Pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(r.req_id)}
                            disabled={processing === r.req_id}
                            className="px-3 py-1 bg-emerald-500 text-white rounded-sm text-xs font-bold hover:bg-emerald-600 disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => setRejectId(r.req_id)}
                            disabled={processing === r.req_id}
                            className="px-3 py-1 bg-error text-white rounded-sm text-xs font-bold hover:bg-error/90 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-sm w-96 space-y-4">
            <h3 className="text-headline-md font-bold">Reject Request</h3>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full p-3 border border-outline-variant rounded-sm h-24"
              placeholder="Reason for rejection"
            ></textarea>
            <div className="flex gap-2">
              <button
                onClick={() => setRejectId(null)}
                className="flex-1 px-4 py-2 border border-outline-variant rounded-sm hover:bg-surface-container-lowest"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReject(rejectId)}
                className="flex-1 px-4 py-2 bg-error text-white rounded-sm font-bold hover:bg-error/90"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResourceRequests;
