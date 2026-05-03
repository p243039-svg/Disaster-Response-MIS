import { useState, useEffect } from 'react';
import API from '../../services/api';

const DispatchedTracker = () => {
  const [tracking, setTracking] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTracking();
  }, []);

  const fetchTracking = async () => {
    setLoading(true);
    try {
      const res = await API.get('/warehouse/tracking');
      setTracking(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleReturn = async (id, maxQty) => {
    const qty = window.prompt(`Enter quantity to return to stockpile (Max ${maxQty}):`);
    if (!qty || isNaN(qty) || qty <= 0 || qty > maxQty) return alert('Invalid quantity specified');
    try {
      await API.post(`/warehouse/tracking/${id}/return`, { quantity_returned: parseInt(qty) });
      fetchTracking();
      alert('Stock return successfully recorded');
    } catch (err) { alert('Error recording stock return'); }
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Strategic Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">local_shipping</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mb-1">Stock Cycle Management</p>
          <h1 className="text-xl font-black tracking-tight">Dispatch & Recovery Tracker</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Monitor resource consumption and manage surplus returns from the field</p>
        </div>
      </div>

      {/* Tracker Ledger */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden min-h-[600px] flex flex-col">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              Active Deployment Feed
            </h2>
            <button onClick={fetchTracking} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">sync</span>
                Refresh Data
            </button>
        </div>

        {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 py-20">
                <div className="w-10 h-10 border-4 border-slate-100 border-t-blue-500 rounded-full animate-spin"></div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Scanning Logistical Hubs...</p>
            </div>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">
                            <th className="p-6 pl-8">Resource Entity</th>
                            <th className="p-6">Quantity Dispatched</th>
                            <th className="p-6">Field Destination</th>
                            <th className="p-6">Dispatch Timestamp</th>
                            <th className="p-6 pr-8 text-right">Recovery Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {tracking.map(t => (
                            <tr key={t.alloc_id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="p-6 pl-8">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-white shadow-sm">
                                            <span className="material-symbols-outlined text-[20px]">package_2</span>
                                        </div>
                                        <span className="text-sm font-black text-slate-800 uppercase tracking-tight">{t.resource_name}</span>
                                    </div>
                                </td>
                                <td className="p-6">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-black text-slate-800">{t.quantity_allocated}</span>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Base Units</span>
                                    </div>
                                </td>
                                <td className="p-6">
                                    <div className="flex items-center gap-2">
                                        <span className="material-symbols-outlined text-[18px] text-slate-400">location_on</span>
                                        <span className="text-xs font-bold text-slate-600">{t.location}</span>
                                    </div>
                                </td>
                                <td className="p-6">
                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                                        <span className="material-symbols-outlined text-[16px]">event</span>
                                        {new Date(t.allocated_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                                    </div>
                                </td>
                                <td className="p-6 pr-8 text-right">
                                    <button 
                                        onClick={() => handleReturn(t.alloc_id, t.quantity_allocated)}
                                        className="text-[10px] font-black text-slate-600 hover:text-white hover:bg-slate-900 uppercase tracking-widest border border-slate-200 px-4 py-2.5 rounded-xl transition-all shadow-sm hover:shadow-md"
                                    >
                                        Record Return
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {tracking.length === 0 && (
                            <tr>
                                <td colSpan="5" className="p-24 text-center">
                                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-dashed border-slate-200">
                                       <span className="material-symbols-outlined text-[32px] text-slate-300">local_shipping</span>
                                    </div>
                                    <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">No active dispatch records detected</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        )}
      </div>
    </div>
  );
};
export default DispatchedTracker;
