import { useState, useEffect } from 'react';
import API from '../../services/api';
import { Link } from 'react-router-dom';

const WarehouseDashboard = () => {
  const [stats, setStats] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWh, setSelectedWh] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [selectedWh]);

  const fetchData = async () => {
    try {
      const [statRes, invRes, whRes] = await Promise.all([
        API.get('/warehouse/dashboard'),
        API.get(`/warehouse/inventory${selectedWh ? `?warehouse_id=${selectedWh}` : ''}`),
        API.get('/warehouse/warehouses')
      ]);
      setStats(statRes.data);
      setInventory(invRes.data);
      setWarehouses(whRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateThreshold = async (id, currentVal) => {
    const val = window.prompt('Enter new minimum threshold:', currentVal);
    if (!val || isNaN(val)) return;
    try {
      await API.put(`/warehouse/inventory/${id}/threshold`, { threshold: parseInt(val) });
      fetchData();
    } catch (err) {
      alert('Error updating threshold');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium animate-pulse tracking-widest uppercase text-[10px]">Syncing Logistics Data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Strategic Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">warehouse</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-1">Global Supply Chain</p>
          <h1 className="text-xl font-black tracking-tight">Logistics Command Center</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Centralized oversight of regional storage and resource flow</p>
        </div>
        
        <div className="flex gap-4 relative z-10 mt-6 md:mt-0">
           <Link to="/warehouse/procurement" className="flex items-center gap-2 px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-black tracking-widest uppercase text-xs rounded-xl transition-all shadow-lg hover:-translate-y-0.5">
              <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
              New Procurement
           </Link>
           <button onClick={fetchData} className="w-11 h-11 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl transition-all backdrop-blur-sm flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">refresh</span>
           </button>
        </div>
      </div>

      {/* Analytics Layer */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Resources', value: stats?.total_resources || 0, icon: 'inventory_2', color: 'text-indigo-600', bg: 'bg-indigo-50', sub: 'Units across all facilities' },
          { label: 'Low Stock Alerts', value: stats?.low_stock || 0, icon: 'warning', color: stats?.low_stock > 0 ? 'text-red-600' : 'text-emerald-600', bg: stats?.low_stock > 0 ? 'bg-red-50' : 'bg-emerald-50', sub: stats?.low_stock > 0 ? 'Urgent restocking needed' : 'All stock levels stable' },
          { label: 'Pending Allocations', value: stats?.pending_requests || 0, icon: 'assignment_late', color: 'text-amber-600', bg: 'bg-amber-50', sub: 'Awaiting dispatch approval', link: '/warehouse/requests' },
          { label: 'Dispatches Today', value: stats?.dispatches_today || 0, icon: 'local_shipping', color: 'text-slate-600', bg: 'bg-slate-100', sub: 'Outbound units last 24h' }
        ].map((card, i) => {
          const Content = () => (
            <div className={`h-full bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden relative flex flex-col justify-between ${card.link ? 'cursor-pointer' : ''}`}>
              <div className="flex justify-between items-start mb-6">
                <div className={`w-14 h-14 rounded-2xl ${card.bg} flex items-center justify-center border border-white shadow-sm`}>
                  <span className={`material-symbols-outlined text-[28px] ${card.color}`}>{card.icon}</span>
                </div>
                {card.link && <span className="material-symbols-outlined text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">arrow_outward</span>}
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black">{card.label}</p>
                <h3 className="text-3xl text-slate-800 font-black mt-1 tracking-tight">{card.value}</h3>
                <p className={`text-[9px] mt-3 font-bold uppercase tracking-wider px-2 py-1 rounded-md inline-block ${card.bg} ${card.color}`}>{card.sub}</p>
              </div>
            </div>
          );

          return card.link ? <Link key={i} to={card.link}><Content /></Link> : <div key={i}><Content /></div>;
        })}
      </div>

      {/* Main Ledger Section */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
              Inventory Operational Ledger
            </h2>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
             <div className="relative flex-1 md:w-80 group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[20px] group-focus-within:text-indigo-500 transition-colors">filter_list</span>
                <select 
                  className="w-full pl-12 pr-10 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:border-indigo-400 outline-none appearance-none transition-all"
                  value={selectedWh}
                  onChange={(e) => setSelectedWh(e.target.value)}
                >
                  <option value="">All Strategic Facilities</option>
                  {warehouses.map(w => <option key={w.warehouse_id} value={w.warehouse_id}>{w.name}</option>)}
                </select>
                <span className="absolute right-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 pointer-events-none text-[20px]">expand_more</span>
             </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">
                <th className="p-6 pl-8">Resource Entity</th>
                <th className="p-6">Stock Level Status</th>
                <th className="p-6">Origin Facility</th>
                <th className="p-6">Operational Limit</th>
                <th className="p-6 pr-8 text-right">Strategic Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {inventory.map(item => {
                const isLow = item.quantity < item.threshold;
                const pct = Math.min(100, (item.quantity / (item.threshold * 2.5)) * 100);
                
                return (
                  <tr key={item.resource_id} className={`hover:bg-slate-50/50 transition-colors group ${isLow ? 'bg-red-50/20' : ''}`}>
                    <td className="p-6 pl-8">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center border border-white shadow-sm ${isLow ? 'bg-red-50 text-red-500' : 'bg-indigo-50 text-indigo-500'}`}>
                          <span className="material-symbols-outlined text-[24px]">{isLow ? 'priority_high' : 'inventory'}</span>
                        </div>
                        <div>
                          <p className="font-black text-slate-800 text-sm uppercase tracking-tight">{item.name}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{item.type}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex flex-col gap-2 min-w-[150px]">
                        <div className="flex justify-between items-end pr-2">
                           <span className={`text-sm font-black ${isLow ? 'text-red-600' : 'text-slate-800'}`}>{item.quantity.toLocaleString()} <span className="text-[10px] uppercase text-slate-400 ml-1">{item.unit}</span></span>
                           <span className={`text-[10px] font-black ${isLow ? 'text-red-400' : 'text-slate-300'}`}>{Math.round(pct)}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-1000 ${isLow ? 'bg-red-500' : 'bg-indigo-500'}`} 
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px] text-slate-400">location_on</span>
                        <span className="text-xs font-bold text-slate-600">{item.warehouse_name}</span>
                      </div>
                    </td>
                    <td className="p-6">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border ${isLow ? 'bg-red-50 text-red-600 border-red-100' : 'bg-slate-50 text-slate-500 border-slate-100'}`}>
                        Min: {item.threshold} {item.unit}
                      </span>
                    </td>
                    <td className="p-6 pr-8 text-right">
                      <button 
                        onClick={() => updateThreshold(item.resource_id, item.threshold)}
                        className="text-[10px] font-black text-slate-600 hover:text-indigo-600 uppercase tracking-widest border border-slate-200 px-4 py-2.5 rounded-xl hover:bg-white hover:shadow-md transition-all"
                      >
                        Adjust Limit
                      </button>
                    </td>
                  </tr>
                );
              })}
              {inventory.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-24 text-center">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-dashed border-slate-200">
                       <span className="material-symbols-outlined text-[40px] text-slate-300">inventory</span>
                    </div>
                    <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No strategic inventory found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default WarehouseDashboard;
