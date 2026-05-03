import { useState, useEffect } from 'react';
import API from '../../services/api';

const InventoryList = () => {
  const [resources, setResources] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState(null);

  const fetchData = async () => {
    try {
      const [resRes, whRes, lsRes] = await Promise.all([
        API.get('/resources'),
        API.get('/warehouses'),
        API.get('/resources/low-stock')
      ]);
      setResources(resRes.data);
      setWarehouses(whRes.data);
      setLowStock(lsRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleUpdateStock = async (id, currentQty) => {
    const change = prompt('Enter quantity change (e.g. +50 or -20):');
    if (!change) return;
    const value = parseInt(change);
    if (isNaN(value)) return;
    
    try {
      await API.put(`/resources/${id}`, { quantity: currentQty + value });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update stock');
    }
  };

  const handleAllocate = async (id) => {
    const reportId = prompt('Enter Incident/Report ID for allocation:');
    const qty = prompt('Enter quantity to allocate:');
    if (!reportId || !qty) return;
    
    try {
      await API.post('/resources/allocate', { resource_id: id, report_id: parseInt(reportId), quantity: parseInt(qty) });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Allocation failed');
    }
  };

  const totalQuantity = resources.reduce((s, r) => s + (r.quantity || 0), 0);
  const totalWarehouses = warehouses.length;

  const filtered = resources.filter(r => {
    const matchesSearch = r.name?.toLowerCase().includes(searchTerm.toLowerCase()) || r.type?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesWarehouse = !selectedWarehouseId || r.warehouse_id === selectedWarehouseId;
    return matchesSearch && matchesWarehouse;
  });

  const selectedWarehouse = warehouses.find(w => w.warehouse_id === selectedWarehouseId);

  if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div></div>;

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-white p-8 border border-outline-variant rounded-sm shadow-sm relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-display-md text-on-surface font-bold tracking-tighter">Strategic Logistics & Inventory</h2>
          <p className="text-body-sm text-on-surface-variant uppercase tracking-widest font-bold mt-1">Global Supply Chain & Warehouse Asset Management</p>
        </div>
        <div className="flex gap-3 relative z-10">
           <button className="btn-primary shadow-lg shadow-secondary/20" onClick={() => alert('New Resource Intake functionality pending.')}>
             <span className="material-symbols-outlined text-[18px]">inventory</span> 
             REGISTER NEW ASSET
           </button>
        </div>
        <div className="absolute right-0 top-0 opacity-5 pointer-events-none translate-x-12 -translate-y-12">
           <span className="material-symbols-outlined text-[200px]">conveyor_belt</span>
        </div>
      </div>

      {/* KPI Layer */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Unique Assets', value: resources.length, icon: 'category', color: 'bg-secondary' },
          { label: 'System Stock Volume', value: totalQuantity.toLocaleString(), icon: 'analytics', color: 'bg-on-surface' },
          { label: 'Critical Depletion', value: lowStock.length, icon: 'warning', color: 'bg-error' },
          { label: 'Strategic Hubs', value: totalWarehouses, icon: 'hub', color: 'bg-emerald-600' }
        ].map((card, i) => (
          <div key={i} className="bg-white border border-outline-variant p-6 rounded-sm shadow-sm relative group overflow-hidden">
             <div className={`absolute top-0 right-0 w-24 h-24 ${card.color} opacity-[0.03] rounded-full -mr-8 -mt-8 group-hover:scale-125 transition-transform duration-500`}></div>
             <p className="text-data-label text-on-surface-variant uppercase tracking-widest font-bold mb-1">{card.label}</p>
             <h3 className={`text-display-sm font-bold tracking-tight ${card.label.includes('Depletion') && card.value > 0 ? 'text-error' : 'text-on-surface'}`}>{card.value}</h3>
             <div className={`mt-4 p-2 rounded-sm ${card.color} text-white inline-flex shadow-md`}>
                <span className="material-symbols-outlined text-[20px]">{card.icon}</span>
             </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Warehouse Site Selection (The fix for the user's navigation request) */}
        <div className="lg:col-span-4 space-y-6">
           <div>
              <h3 className="text-data-label text-on-surface-variant uppercase tracking-widest font-bold mb-4 flex items-center justify-between">
                 Active Storage Hubs
                 {selectedWarehouseId && (
                   <button onClick={() => setSelectedWarehouseId(null)} className="text-secondary hover:underline normal-case tracking-normal text-[11px]">Clear Filter</button>
                 )}
              </h3>
              <div className="space-y-3">
                {warehouses.map(wh => (
                  <button 
                    key={wh.warehouse_id} 
                    onClick={() => setSelectedWarehouseId(wh.warehouse_id)}
                    className={`w-full flex items-center justify-between p-4 rounded-sm border transition-all text-left group ${selectedWarehouseId === wh.warehouse_id ? 'bg-secondary text-white border-secondary shadow-lg scale-[1.02]' : 'bg-white text-on-surface border-outline-variant hover:border-secondary'}`}
                  >
                    <div className="flex items-center gap-4">
                      <span className={`material-symbols-outlined ${selectedWarehouseId === wh.warehouse_id ? 'text-white' : 'text-outline'}`}>warehouse</span>
                      <div>
                        <p className="text-body-sm font-bold uppercase tracking-wider">{wh.name}</p>
                        <p className={`text-[11px] ${selectedWarehouseId === wh.warehouse_id ? 'text-blue-100' : 'text-on-surface-variant'} italic`}>{wh.location}</p>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-[18px] opacity-40 group-hover:opacity-100 transition-opacity">info</span>
                  </button>
                ))}
              </div>
           </div>

           {/* Low Stock Context */}
           {lowStock.length > 0 && (
              <div className="bg-error/5 border border-error/10 p-6 rounded-sm">
                 <h3 className="text-data-label text-error uppercase tracking-widest font-bold mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">gpp_maybe</span> 
                    CRITICAL DEPLETION ALERTS
                 </h3>
                 <div className="space-y-3">
                    {lowStock.map(a => (
                      <div key={a.resource_id} className="flex flex-col gap-1 border-b border-error/5 pb-2 last:border-0">
                         <div className="flex justify-between items-center">
                            <span className="text-body-sm font-bold text-on-surface">{a.name}</span>
                            <span className="text-[10px] font-bold text-error uppercase">{((a.quantity/a.threshold)*100).toFixed(0)}% CAPACITY</span>
                         </div>
                         <div className="w-full bg-error/10 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-error h-full" style={{ width: `${(a.quantity/a.threshold)*100}%` }}></div>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
           )}
        </div>

        {/* Inventory Register Table */}
        <div className="lg:col-span-8 space-y-6">
           <div className="bg-white border border-outline-variant rounded-sm shadow-sm overflow-hidden">
              <div className="p-6 border-b border-outline-variant flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface-container-lowest">
                 <div>
                    <h3 className="text-headline-sm font-bold text-on-surface">
                       {selectedWarehouse ? `${selectedWarehouse.name} Inventory` : 'Global Asset Register'}
                    </h3>
                    <p className="text-[11px] text-on-surface-variant uppercase font-bold tracking-widest mt-0.5">
                       {filtered.length} items identified in current view
                    </p>
                 </div>
                 <div className="relative w-full md:w-72">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">search</span>
                    <input 
                       type="text" 
                       value={searchTerm}
                       onChange={(e) => setSearchTerm(e.target.value)}
                       placeholder="Filter by name or class..." 
                       className="w-full !pl-10 pr-4 py-2.5 bg-white border border-outline-variant rounded-sm text-body-sm outline-none focus:border-secondary transition-all" 
                    />
                 </div>
              </div>
              <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                    <thead>
                       <tr className="bg-surface-container-lowest border-b border-outline-variant">
                          <th className="py-4 px-6 text-data-label text-on-surface-variant uppercase tracking-widest">Asset Details</th>
                          <th className="py-4 px-6 text-data-label text-on-surface-variant uppercase tracking-widest text-center">In Stock</th>
                          <th className="py-4 px-6 text-data-label text-on-surface-variant uppercase tracking-widest">Warehouse Context</th>
                          <th className="py-4 px-6 text-data-label text-on-surface-variant uppercase tracking-widest text-right">Strategic Action</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                       {filtered.map(r => {
                          const isLow = r.quantity <= r.threshold;
                          return (
                             <tr key={r.resource_id} className="hover:bg-surface-container-lowest transition-all group">
                                <td className="py-4 px-6">
                                   <div className="text-body-sm font-bold text-on-surface">{r.name}</div>
                                   <div className="text-[10px] text-on-surface-variant uppercase font-bold tracking-tighter opacity-70 group-hover:opacity-100 transition-opacity">
                                      {r.type} • MEASURED IN {r.unit}s
                                   </div>
                                </td>
                                <td className="py-4 px-6 text-center">
                                   <div className={`text-body-base font-bold ${isLow ? 'text-error' : 'text-on-surface'}`}>{r.quantity}</div>
                                   <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-widest border ${isLow ? 'bg-error/5 text-error border-error/10' : 'bg-emerald-50 text-emerald-700 border-emerald-100'}`}>
                                      {isLow ? 'DEPLETED' : 'STABLE'}
                                   </span>
                                </td>
                                <td className="py-4 px-6">
                                   <p className="text-body-sm font-bold text-on-surface-variant uppercase tracking-wider">{r.warehouse_name || 'Central Hub'}</p>
                                   <p className="text-[10px] text-outline italic">{r.warehouse_location}</p>
                                </td>
                                <td className="py-4 px-6 text-right">
                                   <div className="flex justify-end gap-2">
                                      <button 
                                        onClick={() => handleUpdateStock(r.resource_id, r.quantity)}
                                        className="p-2 text-secondary hover:bg-secondary/5 rounded-sm border border-transparent hover:border-secondary/10 transition-all"
                                        title="Adjust Stock Levels"
                                      >
                                         <span className="material-symbols-outlined text-[22px]">inventory_2</span>
                                      </button>
                                      <button 
                                        onClick={() => handleAllocate(r.resource_id)}
                                        className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-sm border border-transparent hover:border-emerald-100 transition-all"
                                        title="Dispatch Assets"
                                      >
                                         <span className="material-symbols-outlined text-[22px]">local_shipping</span>
                                      </button>
                                   </div>
                                </td>
                             </tr>
                          );
                       })}
                       {filtered.length === 0 && (
                          <tr><td colSpan={4} className="py-20 text-center text-on-surface-variant italic font-medium">No assets identified within the selected logistical parameters.</td></tr>
                       )}
                    </tbody>
                 </table>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryList;
