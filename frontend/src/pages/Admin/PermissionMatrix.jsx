import { useState, useEffect } from 'react';
import API from '../../services/api';

const PermissionMatrix = () => {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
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
      alert('Security policy updated successfully.');
      fetchRoles();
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
      <div className="w-12 h-12 border-4 border-white/5 border-t-blue-500 rounded-full animate-spin"></div>
      <p className="text-slate-400 font-medium animate-pulse uppercase tracking-widest text-[10px]">Loading Security Matrix...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-950 p-8 rounded-2xl shadow-2xl relative overflow-hidden text-white border border-white/5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-10 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">security</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-blue-400 font-black uppercase tracking-[0.2em] mb-1">Access Control</p>
          <h1 className="text-xl font-black tracking-tight">RBAC SECURITY MATRIX</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Define module-level authorization for system roles</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Role Selector Sidebar */}
        <div className="lg:col-span-1 space-y-4">
           <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] pl-2">Authority Profiles</h3>
           <div className="flex flex-col gap-3">
             {roles.map(role => (
               <button 
                  key={role.role_id}
                  onClick={() => handleRoleSelect(role)}
                  className={`w-full flex items-center justify-between p-5 rounded-2xl border transition-all text-left group overflow-hidden ${selectedRole?.role_id === role.role_id ? 'bg-blue-600 text-white border-blue-500 shadow-xl shadow-blue-500/20' : 'bg-slate-900 text-slate-400 border-white/5 hover:border-white/20'}`}
               >
                  <div className="flex items-center gap-3 min-w-0">
                     <span className="material-symbols-outlined text-[24px] flex-shrink-0">shield_person</span>
                     <span className="text-[10px] font-black uppercase tracking-widest truncate block w-full">{role.role_name}</span>
                  </div>
                  <span className="material-symbols-outlined text-[20px] flex-shrink-0 transition-transform group-hover:translate-x-1">chevron_right</span>
               </button>
             ))}
           </div>
        </div>

        {/* Matrix Main */}
        <div className="lg:col-span-3 space-y-6">
           <div className="bg-slate-900 border border-white/5 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead>
                      <tr className="bg-white/5 border-b border-white/10">
                         <th className="py-5 px-8 text-[10px] font-black text-slate-500 uppercase tracking-widest">Functional Module</th>
                         {actions.map(action => (
                           <th key={action} className="py-5 px-6 text-center text-[10px] font-black text-slate-500 uppercase tracking-widest">{action}</th>
                         ))}
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-white/5">
                      {modules.map(mod => (
                        <tr key={mod.id} className="hover:bg-white/5 transition-colors group">
                           <td className="py-5 px-8">
                              <div className="text-[11px] font-black text-white uppercase tracking-widest">{mod.name}</div>
                              <div className="text-[10px] font-medium text-slate-400 mt-1">{mod.description}</div>
                           </td>
                           {actions.map(action => (
                             <td key={action} className="py-5 px-6 text-center">
                                <button 
                                   onClick={() => togglePermission(mod.id, action)}
                                   className={`px-3 py-1 rounded text-[9px] font-black uppercase tracking-widest transition-all ${permissions[mod.id]?.[action] ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/40' : 'bg-white/5 text-slate-500 hover:text-white'}`}
                                >
                                   {action}
                                </button>
                             </td>
                           ))}
                        </tr>
                      ))}
                   </tbody>
                </table>
              </div>
           </div>

           <div className="flex justify-end gap-4">
              <button onClick={resetToDefault} className="btn-secondary text-red-400 border-red-900/30 hover:bg-red-900/10">Reset to Baseline</button>
              <button onClick={handleSave} disabled={saving} className="btn-success">
                {saving ? 'UPDATING...' : 'SAVE ACCESS POLICY'}
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default PermissionMatrix;
