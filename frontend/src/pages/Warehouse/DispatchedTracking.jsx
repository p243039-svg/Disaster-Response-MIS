import { useState, useEffect } from 'react';
import API from '../../services/api';

const DispatchedTracking = () => {
  const [tracking, setTracking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtering, setFiltering] = useState('active');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchTracking();
  }, []);

  const fetchTracking = async () => {
    try {
      const res = await API.get('/warehouse/tracking');
      setTracking(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordReturn = async (allocationId, returnQty) => {
    setProcessingId(allocationId);
    try {
      await API.post(`/warehouse/tracking/${allocationId}/return`, { quantity: returnQty });
      fetchTracking();
      alert('Return recorded successfully');
    } catch (err) {
      alert('Failed to record return');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div></div>;

  const filteredTracking = tracking.filter(t => {
    if (filtering === 'active') return (t.quantity_dispatched || 0) > (t.quantity_consumed || 0);
    if (filtering === 'complete') return (t.quantity_dispatched || 0) === (t.quantity_consumed || 0);
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-display-sm text-on-surface font-bold">Resource Tracking</h2>
        <p className="text-body-sm text-on-surface-variant mt-1">Monitor dispatched vs consumed resources</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-outline-variant">
        {['all', 'active', 'complete'].map(f => (
          <button
            key={f}
            onClick={() => setFiltering(f)}
            className={`px-4 py-3 font-bold text-sm uppercase tracking-wider ${
              filtering === f ? 'border-b-2 border-secondary text-secondary' : 'text-on-surface-variant'
            }`}
          >
            {f === 'all' ? 'All Dispatches' : f === 'active' ? 'In Progress' : 'Completed'}
          </button>
        ))}
      </div>

      {/* Tracking Table */}
      <div className="bg-white border border-outline-variant rounded-sm shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-container-lowest border-b">
              <tr>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Resource</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Dispatched</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Consumed</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Remaining</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Destination</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredTracking.length === 0 ? (
                <tr><td colSpan={6} className="p-6 text-center text-on-surface-variant">No dispatches</td></tr>
              ) : (
                filteredTracking.map(t => {
                  const dispatched = t.quantity_dispatched || 0;
                  const consumed = t.quantity_consumed || 0;
                  const remaining = dispatched - consumed;
                  const progress = (consumed / dispatched) * 100;

                  return (
                    <tr key={t.allocation_id} className="hover:bg-surface-container-lowest">
                      <td className="p-4 font-bold">{t.resource_name}</td>
                      <td className="p-4">{dispatched} {t.unit}</td>
                      <td className="p-4">{consumed} {t.unit}</td>
                      <td className="p-4">
                        <span className={`font-bold ${remaining > 0 ? 'text-orange-600' : 'text-emerald-600'}`}>
                          {remaining} {t.unit}
                        </span>
                        <div className="w-32 h-2 bg-surface-container-lowest rounded-full mt-1 overflow-hidden">
                          <div className="h-full bg-secondary" style={{ width: `${Math.min(progress, 100)}%` }}></div>
                        </div>
                      </td>
                      <td className="p-4 text-xs">{t.incident_location}</td>
                      <td className="p-4">
                        {remaining > 0 && (
                          <button
                            onClick={() => {
                              const returnQty = prompt(`Return quantity (max ${remaining}):`, remaining.toString());
                              if (returnQty) handleRecordReturn(t.allocation_id, parseInt(returnQty));
                            }}
                            disabled={processingId === t.allocation_id}
                            className="px-3 py-1 bg-blue-500 text-white rounded-sm text-xs font-bold hover:bg-blue-600 disabled:opacity-50"
                          >
                            Record Return
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DispatchedTracking;
