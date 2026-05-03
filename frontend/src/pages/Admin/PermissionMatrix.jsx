import { useState, useEffect } from 'react';
import API from '../../services/api';

const PermissionMatrix = () => {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Matrix structure
  const modules = [
    { id: 'emergency', name: 'Emergency Reports', description: 'Core incident reporting and tracking' },
    { id: 'rescue', name: 'Rescue Teams', description: 'Team deployment and assignments' },
    { id: 'resource', name: 'Resource Inventory', description: 'Warehouse and supply management' },
    { id: 'hospital', name: 'Hospital Liaison', description: 'Bed capacity and medical routing' },
    { id: 'finance', name: 'Financial Operations', description: 'Donations, expenses and audits' },
    { id: 'admin', name: 'User Management', description: 'Personnel and role administration' },
    { id: 'audit', name: 'Security Logs', description: 'System-wide audit trail access' }
  ];

  const actions = ['create', 'read', 'update', 'delete'];

  const [permissions, setPermissions] = useState({});

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const res = await API.get('/admin/roles');
      setRoles(res.data);
      if (res.data.length > 0) {
        handleRoleSelect(res.data[0]);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    try {
      // Parse permissions JSON or use default empty object
      const parsed = role.permissions ? JSON.parse(role.permissions) : {};
      setPermissions(parsed);
    } catch (e) {
      setPermissions({});
    }
  };

  const togglePermission = (module, action) => {
    const newPerms = { ...permissions };
    if (!newPerms[module]) newPerms[module] = {};
    newPerms[module][action] = !newPerms[module][action];
    setPermissions(newPerms);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await API.put(`/admin/roles/${selectedRole.role_id}/permissions`, {
        permissions: JSON.stringify(permissions)
      });
      alert('Security policy updated successfully. Changes will take effect on next user session.');
      fetchRoles(); // Refresh
    } catch (err) {
      alert('Failed to update permissions');
    } finally {
      setSaving(false);
    }
  };

  const resetToDefault = () => {
    if (window.confirm('Reset this role to baseline security defaults?')) {
        setPermissions({});
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-amber-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse">Loading Security Matrix...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">security</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest mb-1">Access Control</p>
          <h1 className="text-xl font-black tracking-tight">RBAC Security Matrix</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Define module-level authorization for system roles</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Role Selector Sidebar */}
        <div className="lg:col-span-1 space-y-4">
           <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-2">Select Authority Role</h3>
           <div className="flex flex-col gap-3">
             {roles.map(role => (
               <button 
                  key={role.role_id}
                  onClick={() => handleRoleSelect(role)}
                  className={`w-full flex items-center justify-between p-5 rounded-2xl border transition-all text-left group overflow-hidden ${selectedRole?.role_id === role.role_id ? 'bg-amber-500 text-slate-900 border-amber-500 shadow-lg shadow-amber-500/20' : 'bg-white text-slate-700 border-slate-200 hover:border-amber-300 hover:shadow-sm'}`}
               >
                  <div className="flex items-center gap-3 min-w-0">
                     <span className="material-symbols-outlined text-[24px] flex-shrink-0">shield_person</span>
                     <span className="text-sm font-black uppercase tracking-widest truncate block w-full">{role.role_name}</span>
                  </div>
                  <span className={`material-symbols-outlined text-[20px] flex-shrink-0 transition-transform ${selectedRole?.role_id === role.role_id ? 'translate-x-1' : 'opacity-0 group-hover:opacity-100'}`}>chevron_right</span>
               </button>
             ))}
           </div>
        </div>

        {/* Matrix Main */}
        <div className="lg:col-span-3 space-y-6">
           <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                         <th className="py-5 px-8 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Functional Module</th>
                         {actions.map(action => (
                           <th key={action} className="py-5 px-6 text-center text-[11px] font-bold text-slate-500 uppercase tracking-widest">{action}</th>
                         ))}
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {modules.map(mod => (
                        <tr key={mod.id} className="hover:bg-slate-50 transition-colors group">
                           <td className="py-5 px-8">
                              <div className="text-sm font-bold text-slate-800 uppercase tracking-widest">{mod.name}</div>
                              <div className="text-[11px] font-medium text-slate-500 mt-1">{mod.description}</div>
                           </td>
                           {actions.map(action => (
                             <td key={action} className="py-5 px-6 text-center">
                                <label className="relative inline-flex items-center cursor-pointer">
                                   <input 
                                      type="checkbox" 
                                      className="sr-only peer"
                                      checked={permissions[mod.id]?.[action] || false}
                                      onChange={() => togglePermission(mod.id, action)}
                                   />
                                   <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500 border border-transparent peer-focus:ring-2 peer-focus:ring-amber-300 transition-colors shadow-inner"></div>
                                </label>
                             </td>
                           ))}
                        </tr>
                      ))}
                   </tbody>
                </table>
              </div>
           </div>

           <div className="flex justify-end gap-4">
              <button 
                onClick={resetToDefault}
                className="px-6 py-3 bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 font-bold text-xs uppercase tracking-widest rounded-xl transition-all"
              >
                Reset to Baseline
              </button>
              <button 
                onClick={handleSave}
                disabled={saving}
                className="px-8 py-3 bg-amber-500 hover:bg-amber-600 text-slate-900 font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-amber-500/20 hover:-translate-y-0.5"
              >
                {saving ? 'UPDATING SECURITY POLICY...' : 'SAVE ACCESS POLICY'}
              </button>
           </div>

           <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl flex items-start gap-4 shadow-sm">
              <span className="material-symbols-outlined text-amber-500 mt-0.5">gpp_maybe</span>
              <div>
                 <p className="text-sm font-black text-amber-800 uppercase tracking-widest mb-1">Administrative Advisory</p>
                 <p className="text-sm text-amber-700 font-medium leading-relaxed">Changes to role permissions are applied in real-time to all system modules. Exercise caution when modifying core security parameters as it may impact mission-critical response operations.</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default PermissionMatrix;
