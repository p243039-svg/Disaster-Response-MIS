import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

const ProfilePage = () => {
  const { user, updateUser, logout } = useAuth();
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const validatePassword = (pw) => {
    if (pw.length < 8) return 'Password must be at least 8 characters.';
    if (!/\d/.test(pw)) return 'Password must include at least one number.';
    if (!/[^a-zA-Z0-9]/.test(pw)) return 'Password must include at least one symbol.';
    return '';
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError(''); setPwSuccess('');
    if (pwForm.newPw !== pwForm.confirm) return setPwError('New passwords do not match.');
    const err = validatePassword(pwForm.newPw);
    if (err) return setPwError(err);
    setSaving(true);
    try {
      await API.put('/auth/change-password', { currentPassword: pwForm.current, newPassword: pwForm.newPw });
      setPwSuccess('Password changed successfully!');
      setPwForm({ current: '', newPw: '', confirm: '' });
    } catch (err) {
      setPwError(err.response?.data?.message || 'Failed to change password.');
    } finally { setSaving(false); }
  };

  const memberSince = user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A';
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';

  const roleColors = {
    Admin: 'bg-red-500 text-white',
    EmergencyOperator: 'bg-amber-500 text-white',
    FieldOfficer: 'bg-emerald-500 text-white',
    WarehouseManager: 'bg-sky-500 text-white',
    FinanceOfficer: 'bg-indigo-500 text-white',
    Citizen: 'bg-slate-200 text-slate-700',
  };

  return (
    <div className="space-y-8 max-w-[900px] mx-auto w-full animate-in fade-in duration-500 py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[200px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">manage_accounts</span>
        
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-24 h-24 rounded-2xl bg-white border-2 border-emerald-500 text-slate-800 flex items-center justify-center font-black text-4xl shadow-lg">
            {initials}
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight">{user?.name}</h1>
            <p className="text-slate-400 font-medium text-sm mt-1">{user?.email}</p>
            <div className="flex items-center gap-4 mt-4">
              <span className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm ${roleColors[user?.role] || 'bg-slate-200 text-slate-700'}`}>
                {user?.role}
              </span>
              <span className="text-xs text-slate-400 font-medium italic">Member since {memberSince}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* Account Info — Read Only */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
          <h2 className="text-sm font-black uppercase tracking-widest text-slate-800 mb-6 flex items-center gap-3">
            <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
            Account Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { label: 'Full Name', value: user?.name, icon: 'person' },
              { label: 'Email Address', value: user?.email, icon: 'email' },
              { label: 'System Role', value: user?.role, icon: 'badge' },
              { label: 'Member Since', value: memberSince, icon: 'calendar_month' },
            ].map(f => (
              <div key={f.label}>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">{f.label}</label>
                <div className="flex items-center gap-4 border border-slate-200 bg-slate-50 p-4 rounded-xl">
                  <span className="material-symbols-outlined text-slate-400 text-[20px]">{f.icon}</span>
                  <span className="text-sm font-black text-slate-700">{f.value}</span>
                  <span className="ml-auto text-[9px] text-slate-300 font-bold uppercase tracking-widest">Read-Only</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Change Password */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
          <h2 className="text-sm font-black uppercase tracking-widest text-slate-800 mb-6 flex items-center gap-3">
            <span className="w-2 h-6 bg-amber-500 rounded-full"></span>
            Security Settings
          </h2>
          <form onSubmit={handlePasswordChange} className="space-y-6 max-w-md">
            <div className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-4 font-medium flex gap-3 items-start">
              <span className="material-symbols-outlined text-amber-500 text-[18px]">lock</span>
              Requirements: min 8 characters, at least 1 number, at least 1 symbol.
            </div>

            <div className="space-y-4">
                {[
                { label: 'Current Password', key: 'current', value: pwForm.current },
                { label: 'New Password', key: 'newPw', value: pwForm.newPw },
                { label: 'Confirm New Password', key: 'confirm', value: pwForm.confirm },
                ].map(f => (
                <div key={f.key}>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">{f.label}</label>
                    <input type="password" required minLength={f.key === 'current' ? 1 : 8} className="w-full border border-slate-200 bg-slate-50 p-4 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all placeholder:text-slate-400" value={f.value} onChange={e => setPwForm({...pwForm, [f.key]: e.target.value})} />
                </div>
                ))}
            </div>

            {pwError && <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 font-bold">{pwError}</div>}
            {pwSuccess && <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-600 font-bold">{pwSuccess}</div>}

            <button type="submit" disabled={saving} className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-emerald-500/20 hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0">
              {saving ? 'UPDATING CREDENTIALS...' : 'SAVE NEW PASSWORD'}
            </button>
          </form>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-50/50 border border-red-100 rounded-2xl shadow-sm p-8">
          <h2 className="text-sm font-black uppercase tracking-widest text-red-600 mb-6 flex items-center gap-3">
            <span className="w-2 h-6 bg-red-500 rounded-full"></span>
            Session Management
          </h2>
          <p className="text-sm text-slate-600 font-medium mb-6">Logging out will clear your active session token and securely redirect you to the login portal.</p>
          <button onClick={logout} className="px-8 py-4 bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-3 transition-all shadow-sm">
            <span className="material-symbols-outlined text-[18px]">logout</span>
            TERMINATE SESSION
          </button>
        </div>
      </div>
    </div>
  );
};
export default ProfilePage;
