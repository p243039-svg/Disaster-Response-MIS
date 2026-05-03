import { useState, useEffect } from 'react';
import API from '../../services/api';

const WarehouseInventory = () => {
  const [inventory, setInventory] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editThreshold, setEditThreshold] = useState('');
  const [addStockForm, setAddStockForm] = useState({ resource_id: '', quantity: '', warehouse_id: '' });
  const [showAddStock, setShowAddStock] = useState(false);

  useEffect(() => {
    fetchData();
  }, [selectedWarehouse]);

  const fetchData = async () => {
    try {
      const [invRes, whRes] = await Promise.all([
        API.get(`/warehouse/inventory${selectedWarehouse ? `?warehouse_id=${selectedWarehouse}` : ''}`),
        API.get('/warehouse/warehouses')
      ]);
      setInventory(invRes.data);
      setWarehouses(whRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleThresholdUpdate = async (resourceId, newThreshold) => {
    try {
      await API.put(`/warehouse/inventory/${resourceId}/threshold`, { threshold: newThreshold });
      fetchData();
      setEditingId(null);
      alert('Threshold updated');
    } catch (err) {
      alert('Failed to update threshold');
    }
  };

  const handleAddStock = async (e) => {
    e.preventDefault();
    try {
      await API.post('/warehouse/inventory/add-stock', addStockForm);
      fetchData();
      setAddStockForm({ resource_id: '', quantity: '', warehouse_id: '' });
      setShowAddStock(false);
      alert('Stock added successfully');
    } catch (err) {
      alert('Failed to add stock');
    }
  };

  if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end gap-4">
        <div>
          <h2 className="text-display-sm text-on-surface font-bold">Inventory Dashboard</h2>
          <p className="text-body-sm text-on-surface-variant mt-1">Manage warehouse stock levels</p>
        </div>
        <button
          onClick={() => setShowAddStock(!showAddStock)}
          className="px-4 py-2 bg-secondary text-white rounded-sm font-bold hover:bg-secondary/90"
        >
          {showAddStock ? 'Cancel' : 'Add Stock'}
        </button>
      </div>

      {/* Warehouse Selector */}
      <div>
        <label className="text-data-label text-on-surface-variant uppercase">Filter by Warehouse</label>
        <select
          value={selectedWarehouse || ''}
          onChange={(e) => setSelectedWarehouse(e.target.value ? parseInt(e.target.value) : null)}
          className="w-full p-3 mt-2 border border-outline-variant rounded-sm bg-white"
        >
          <option value="">All Warehouses</option>
          {warehouses.map(w => (
            <option key={w.warehouse_id} value={w.warehouse_id}>{w.name}</option>
          ))}
        </select>
      </div>

      {/* Add Stock Form */}
      {showAddStock && (
        <form onSubmit={handleAddStock} className="bg-surface-container-lowest p-6 rounded-sm space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-data-label uppercase">Resource *</label>
              <select
                value={addStockForm.resource_id}
                onChange={(e) => setAddStockForm({ ...addStockForm, resource_id: e.target.value })}
                className="w-full p-3 mt-1 border border-outline-variant rounded-sm bg-white"
                required
              >
                <option value="">Select resource</option>
                {inventory.map(r => (
                  <option key={r.resource_id} value={r.resource_id}>{r.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-data-label uppercase">Quantity *</label>
              <input
                type="number"
                value={addStockForm.quantity}
                onChange={(e) => setAddStockForm({ ...addStockForm, quantity: e.target.value })}
                className="w-full p-3 mt-1 border border-outline-variant rounded-sm"
                required
              />
            </div>
            <div>
              <button type="submit" className="w-full py-3 mt-6 bg-secondary text-white font-bold rounded-sm hover:bg-secondary/90">
                Add
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Inventory Table */}
      <div className="bg-white border border-outline-variant rounded-sm shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-container-lowest border-b">
              <tr>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Resource</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Type</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Quantity</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Unit</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Threshold</th>
                <th className="p-4 text-left text-data-label text-on-surface-variant uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {inventory.length === 0 ? (
                <tr><td colSpan={6} className="p-6 text-center text-on-surface-variant">No resources</td></tr>
              ) : (
                inventory.map(r => (
                  <tr key={r.resource_id} className="hover:bg-surface-container-lowest">
                    <td className="p-4 font-bold">{r.name}</td>
                    <td className="p-4 text-xs">{r.type}</td>
                    <td className="p-4 font-bold">{r.quantity}</td>
                    <td className="p-4">{r.unit}</td>
                    <td className="p-4">
                      {editingId === r.resource_id ? (
                        <div className="flex gap-2">
                          <input
                            type="number"
                            value={editThreshold}
                            onChange={(e) => setEditThreshold(e.target.value)}
                            className="w-16 p-1 border border-outline-variant rounded"
                          />
                          <button
                            onClick={() => handleThresholdUpdate(r.resource_id, editThreshold)}
                            className="px-2 py-1 bg-secondary text-white text-xs rounded font-bold"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <span
                          onClick={() => {
                            setEditingId(r.resource_id);
                            setEditThreshold(r.threshold);
                          }}
                          className="cursor-pointer hover:underline"
                        >
                          {r.threshold}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-sm text-xs font-bold ${
                        r.quantity < r.threshold ? 'bg-error-container text-error' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {r.quantity < r.threshold ? 'LOW' : 'OK'}
                      </span>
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

export default WarehouseInventory;
