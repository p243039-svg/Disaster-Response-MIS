import { useState, useEffect } from 'react';
import API from '../../services/api';

const InventoryDashboard = () => {
  const [inventory, setInventory] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWh, setSelectedWh] = useState('');

  useEffect(() => {
    fetchWarehouses();
    fetchInventory();
  }, [selectedWh]);

  const fetchWarehouses = async () => {
    try {
      const res = await API.get('/warehouse/warehouses');
      setWarehouses(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchInventory = async () => {
    try {
      const res = await API.get(`/warehouse/inventory${selectedWh ? `?warehouse_id=${selectedWh}` : ''}`);
      setInventory(res.data);
    } catch (err) { console.error(err); }
  };

  const updateThreshold = async (id, currentVal) => {
    const val = window.prompt('Enter new minimum threshold:', currentVal);
    if (!val || isNaN(val)) return;
    try {
      await API.put(`/warehouse/inventory/${id}/threshold`, { threshold: parseInt(val) });
      fetchInventory();
    } catch (err) { alert('Error updating'); }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
         <h1 className="text-2xl font-bold">Inventory Management</h1>
         <select 
            className="border p-2 rounded font-bold"
            value={selectedWh}
            onChange={(e) => setSelectedWh(e.target.value)}
         >
            <option value="">All Warehouses</option>
            {warehouses.map(w => <option key={w.warehouse_id} value={w.warehouse_id}>{w.name}</option>)}
         </select>
      </div>

      <div className="bg-white border rounded shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4">Resource</th>
              <th className="p-4">Stock Level</th>
              <th className="p-4">Min Threshold</th>
              <th className="p-4">Warehouse</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {inventory.map(item => {
              const pct = Math.min(100, Math.max(0, (item.quantity / (item.threshold * 2)) * 100));
              const isLow = item.quantity < item.threshold;
              return (
                <tr key={item.resource_id}>
                  <td className="p-4 font-bold">{item.name}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span className={`w-12 text-right font-bold ${isLow ? 'text-red-600' : ''}`}>{item.quantity}</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full w-24">
                        <div className={`h-full rounded-full ${isLow ? 'bg-red-500' : 'bg-green-500'}`} style={{width: `${pct}%`}}></div>
                      </div>
                      <span className="text-xs text-gray-500">{item.unit}</span>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-gray-500">{item.threshold}</td>
                  <td className="p-4 text-sm">{item.warehouse_name}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => updateThreshold(item.resource_id, item.threshold)} className="text-blue-600 hover:underline text-sm font-bold">Edit Threshold</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default InventoryDashboard;
