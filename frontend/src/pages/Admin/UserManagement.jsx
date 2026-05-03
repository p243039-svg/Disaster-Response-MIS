import { useState, useEffect } from 'react';
import API from '../../services/api';

const roleColor = (role) => {
  if (role === 'Admin') return 'bg-sky-50 text-sky-700 border-sky-200';
  if (role === 'EmergencyOperator') return 'bg-red-50 text-red-700 border-red-200';
  if (role === 'FinanceOfficer') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (role === 'WarehouseManager') return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-slate-50 text-slate-700 border-slate-200';
};

const statusBadge = (isActive) => {
  if (isActive) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  return 'bg-red-50 text-red-700 border-red-200';
};

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role_id: '', phone: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchInitialData(); }, []);

  const fetchInitialData = async () => {
    try {
      const [userRes, roleRes] = await Promise.all([API.get('/admin/users'), API.get('/admin/roles')]);
      setUsers(userRes.data);
      setRoles(roleRes.data.filter(r => r.role_name !== 'Citizen'));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleOpenModal = (user = null) => {
    if (user) {
      setIsEditing(true);
      setCurrentUser(user);
      setFormData({ name: user.name, email: user.email, password: '', role_id: user.role_id, phone: user.phone || '' });
    } else {
      setIsEditing(false);
      setCurrentUser(null);
      setFormData({ name: '', email: '', password: '', role_id: '', phone: '' });
    }
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError('');
    try {
      if (isEditing) {
        await API.put(`/admin/users/${currentUser.user_id}/status`, { 
            name: formData.name, role_id: formData.role_id, phone: formData.phone, status: currentUser.is_active ? 'Active' : 'Inactive'
        });
      } else {
        await API.post('/auth/register', { ...formData, role: roles.find(r => r.role_id === parseInt(formData.role_id))?.role_name });
      }
      fetchInitialData();
      setIsModalOpen(false);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Action failed');
    } finally { setSubmitting(false); }
  };

  const handleToggleStatus = async (user) => {
    try {
      await API.put(`/admin/users/${user.user_id}/status`, { status: user.is_active ? 'Inactive' : 'Active' });
      setUsers(u => u.map(x => x.user_id === user.user_id ? { ...x, is_active: !user.is_active } : x));
    } catch { alert('Failed to update status'); }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Permanently delete this account?')) return;
    try {
      try {
        await API.delete(`/admin/users/${userId}`);
      } catch (err) {
        if (err?.response?.status === 404 || err?.response?.status === 405) {
          await API.put(`/admin/users/${userId}/status`, { status: 'Inactive' });
        } else if (err?.response?.status === 409) {
          setUsers(u => u.map(x => x.user_id === userId ? { ...x, is_active: false } : x));
          return alert(err.response?.data?.message || 'Deactivated due to linked records.');
        } else throw err;
      }
      setUsers(u => u.filter(x => x.user_id !== userId));
    } catch (err) { alert('System error: Delete failed'); }
  };

  const filtered = users.filter(u => {
    const matchSearch = !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'All' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-sky-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse">Loading Personnel Data...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">manage_accounts</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-sky-400 font-bold uppercase tracking-widest mb-1">Human Resources</p>
          <h1 className="text-xl font-black tracking-tight">Personnel Directory</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Manage system-wide staff and access levels</p>
        </div>
        
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-6 py-3 bg-sky-500 hover:bg-sky-600 text-slate-900 font-black tracking-widest uppercase text-xs rounded-xl transition-all shadow-lg hover:-translate-y-0.5 mt-6 md:mt-0 relative z-10">
          <span className="material-symbols-outlined text-[20px]">person_add</span> PROVISION NEW USER
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
          <input 
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all placeholder:text-slate-400" 
            placeholder="Search personnel by name or email ID..." 
          />
        </div>
        <select 
          value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
          className="px-6 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 uppercase tracking-widest focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all cursor-pointer"
        >
          <option value="All">All Roles</option>
          {roles.map(r => <option key={r.role_id} value={r.role_name}>{r.role_name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Employee Details</th>
                <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Auth Role</th>
                <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Status</th>
                <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Last Active</th>
                <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest text-right">Access Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(u => (
                <tr key={u.user_id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-black border ${roleColor(u.role)} shadow-sm`}>
                        {u.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-800">{u.name}</div>
                        <div className="text-[12px] text-slate-500 font-medium">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-[11px] font-black text-slate-700 uppercase tracking-widest">{u.role}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold mt-0.5">Lvl {u.role_id} Security</div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border flex w-fit items-center gap-1 ${statusBadge(u.is_active)}`}>
                      <span className="material-symbols-outlined text-[12px]">{u.is_active ? 'check_circle' : 'cancel'}</span>
                      {u.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-sm text-slate-500 italic font-medium">
                    {u.created_at ? new Date(u.created_at).toLocaleDateString([], { dateStyle: 'medium' }) : '—'}
                  </td>
                  <td className="py-4 px-6 text-right">
                     <div className="flex justify-end gap-1.5">
                        <button onClick={() => handleOpenModal(u)} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors border border-transparent hover:border-sky-100" title="Edit Profile">
                          <span className="material-symbols-outlined text-[18px]">edit_square</span>
                        </button>
                        <button onClick={() => handleToggleStatus(u)} className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors border border-transparent ${u.is_active ? 'text-amber-500 hover:bg-amber-50 hover:border-amber-100 hover:text-amber-600' : 'text-emerald-500 hover:bg-emerald-50 hover:border-emerald-100 hover:text-emerald-600'}`} title={u.is_active ? 'Suspend' : 'Activate'}>
                          <span className="material-symbols-outlined text-[18px]">{u.is_active ? 'person_off' : 'how_to_reg'}</span>
                        </button>
                        <button onClick={() => handleDelete(u.user_id)} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100" title="Deactivate Permanently">
                          <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
                        </button>
                     </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-white max-w-xl w-full p-8 rounded-3xl shadow-2xl border border-slate-200 relative animate-in zoom-in-95 duration-200">
              <button onClick={() => setIsModalOpen(false)} className="absolute right-6 top-6 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>

              <div className="mb-8">
                 <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                   <span className="material-symbols-outlined text-sky-500">{isEditing ? 'manage_accounts' : 'person_add'}</span>
                   {isEditing ? 'Modify Personnel' : 'Provision Personnel'}
                 </h2>
                 <p className="text-[11px] text-slate-400 mt-1 uppercase tracking-widest font-bold">System Auth & Credentials Layer</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {formError && (
                  <div className="p-4 bg-red-50 text-red-700 text-sm font-bold flex items-start gap-3 rounded-xl border border-red-100">
                    <span className="material-symbols-outlined text-red-500">error</span>
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Full Name *</label>
                        <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                               className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all placeholder:text-slate-400" />
                    </div>
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Email Address *</label>
                        <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                               className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all placeholder:text-slate-400" />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Clearance Level *</label>
                        <select required value={formData.role_id} onChange={e => setFormData({...formData, role_id: e.target.value})}
                                className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all">
                            <option value="">Select Role</option>
                            {roles.map(r => <option key={r.role_id} value={r.role_id}>{r.role_name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Contact Number</label>
                        <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+92 XXX XXXXXXX"
                               className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all placeholder:text-slate-400" />
                    </div>
                </div>

                {!isEditing && (
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Temporary Password *</label>
                        <input type="password" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
                               className="w-full border border-slate-200 bg-slate-50 p-3.5 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all" />
                    </div>
                )}

                <div className="pt-4 flex justify-end gap-4 border-t border-slate-100">
                   <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 bg-white border border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all">Abort</button>
                   <button type="submit" disabled={submitting} className="px-8 py-3 bg-sky-500 hover:bg-sky-600 text-slate-900 font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-sky-500/20 hover:-translate-y-0.5">
                      {submitting ? 'EXECUTING...' : isEditing ? 'UPDATE CREDENTIALS' : 'PROVISION USER'}
                   </button>
                </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};
export default UserManagement;
