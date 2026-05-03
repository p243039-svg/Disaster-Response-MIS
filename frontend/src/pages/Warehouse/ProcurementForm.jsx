import { useState, useEffect } from 'react';
import API from '../../services/api';

const ProcurementForm = () => {
  const [inventory, setInventory] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [form, setForm] = useState({ resource_id: '', quantity: 0, warehouse_id: '', supplier: '', cost: 0 });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [invRes, whRes] = await Promise.all([
        API.get('/warehouse/inventory'),
        API.get('/warehouse/warehouses')
      ]);
      setInventory(invRes.data);
      setWarehouses(whRes.data);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/warehouse/inventory/add-stock', form);
      alert('Stock successfully integrated into inventory');
      setForm({ resource_id: '', quantity: 0, warehouse_id: '', supplier: '', cost: 0 });
      fetchData();
    } catch (err) { alert('Failed to process procurement entry'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Strategic Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">shopping_cart</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-1">Stock Acquisition</p>
          <h1 className="text-xl font-black tracking-tight">Procurement Gateway</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Record new resource acquisitions and restock strategic facilities</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Form Section */}
        <div className="lg:col-span-7">
            <div className="bg-white border border-slate-200 p-8 rounded-3xl shadow-sm">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2 mb-8">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                    Procurement Entry Form
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Target Resource</label>
                        <select 
                            required 
                            className="w-full border border-slate-200 p-4 rounded-xl text-sm font-bold text-slate-700 bg-slate-50 focus:border-emerald-400 outline-none transition-all appearance-none" 
                            value={form.resource_id} 
                            onChange={e => setForm({...form, resource_id: e.target.value})}
                        >
                            <option value="">Select resource to restock...</option>
                            {inventory.map(i => <option key={i.resource_id} value={i.resource_id}>{i.name} (Current: {i.quantity} {i.unit})</option>)}
                        </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Acquisition Quantity</label>
                            <input 
                                type="number" min="1" required 
                                className="w-full border border-slate-200 p-4 rounded-xl text-sm font-bold text-slate-700 bg-slate-50 focus:border-emerald-400 outline-none transition-all" 
                                value={form.quantity} 
                                onChange={e => setForm({...form, quantity: e.target.value})} 
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Total Financial Cost (PKR)</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">₨</span>
                                <input 
                                    type="number" min="0" required 
                                    className="w-full border border-slate-200 p-4 pl-10 rounded-xl text-sm font-bold text-slate-700 bg-slate-50 focus:border-emerald-400 outline-none transition-all" 
                                    value={form.cost} 
                                    onChange={e => setForm({...form, cost: e.target.value})} 
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Destination Facility</label>
                        <select 
                            required 
                            className="w-full border border-slate-200 p-4 rounded-xl text-sm font-bold text-slate-700 bg-slate-50 focus:border-emerald-400 outline-none transition-all appearance-none" 
                            value={form.warehouse_id} 
                            onChange={e => setForm({...form, warehouse_id: e.target.value})}
                        >
                            <option value="">Select storage destination...</option>
                            {warehouses.map(w => <option key={w.warehouse_id} value={w.warehouse_id}>{w.name}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Supplier / Vendor Identification</label>
                        <input 
                            type="text" required 
                            placeholder="e.g., Red Cross Logistics, National Food Authority"
                            className="w-full border border-slate-200 p-4 rounded-xl text-sm font-bold text-slate-700 bg-slate-50 focus:border-emerald-400 outline-none transition-all" 
                            value={form.supplier} 
                            onChange={e => setForm({...form, supplier: e.target.value})} 
                        />
                    </div>

                    <button 
                        type="submit" 
                        disabled={submitting}
                        className="w-full bg-slate-900 text-white font-black text-xs uppercase tracking-widest py-5 rounded-2xl shadow-xl hover:bg-slate-800 hover:-translate-y-1 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                        {submitting ? (
                            <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                        ) : (
                            <span className="material-symbols-outlined">verified_user</span>
                        )}
                        {submitting ? 'PROCESSING TRANSACTION...' : 'CONFIRM PROCUREMENT'}
                    </button>
                </form>
            </div>
        </div>

        {/* Info Section */}
        <div className="lg:col-span-5">
            <div className="bg-slate-50 border border-slate-200 p-8 rounded-3xl h-full">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6">Operational Guidelines</h3>
                <div className="space-y-6">
                    <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm flex-shrink-0 text-emerald-500">
                            <span className="material-symbols-outlined">receipt_long</span>
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-700">Audit Compliance</p>
                            <p className="text-xs text-slate-500 leading-relaxed mt-1">Every procurement entry is automatically logged in the system audit trail for financial transparency.</p>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm flex-shrink-0 text-amber-500">
                            <span className="material-symbols-outlined">inventory</span>
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-700">Inventory Sync</p>
                            <p className="text-xs text-slate-500 leading-relaxed mt-1">Confirmed acquisitions will immediately update stock levels in the main Warehouse Dashboard.</p>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm flex-shrink-0 text-blue-500">
                            <span className="material-symbols-outlined">finance</span>
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-700">Budget Impact</p>
                            <p className="text-xs text-slate-500 leading-relaxed mt-1">Costs entered here are factored into the overall disaster event budget for high-level financial reporting.</p>
                        </div>
                    </div>
                </div>

                <div className="mt-12 p-6 bg-white rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                    <span className="material-symbols-outlined absolute right-[-10px] bottom-[-10px] text-[80px] text-slate-50 opacity-50">help_outline</span>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Need Assistance?</p>
                    <p className="text-xs font-bold text-slate-600 leading-relaxed">Contact the Finance Department for bulk procurement authorizations over ₨ 5,000,000.</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
export default ProcurementForm;
