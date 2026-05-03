import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLES_LIST = [
  { value: 'Citizen', label: 'Citizen', icon: 'person' },
  { value: 'Admin', label: 'Admin', icon: 'admin_panel_settings' },
  { value: 'EmergencyOperator', label: 'Operator', icon: 'support_agent' },
  { value: 'FieldOfficer', label: 'Field Officer', icon: 'engineering' },
  { value: 'WarehouseManager', label: 'Warehouse', icon: 'inventory_2' },
  { value: 'FinanceOfficer', label: 'Finance', icon: 'payments' },
];

const Signup = () => {
  const [form, setForm] = useState({ name: '', email: '', role: '', location: '', password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.role) return setError('Please select a role.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    
    setLoading(true);
    try {
      // Pass location as well (backend updateProfile handles it or we can add it to registration)
      await registerUser(form.name, form.email, form.password, form.role);
      setSuccess(true);
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Check your details.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex font-sans" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f2244 100%)' }}>
      
      {/* LEFT PANEL — Branding & Info */}
      <div className="hidden lg:flex lg:w-5/12 flex-col justify-between p-12 relative overflow-hidden bg-slate-900/30 border-r border-white/5">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
            <span className="material-symbols-outlined text-white text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
          </div>
          <span className="text-white font-bold text-lg tracking-tight">Smart Disaster Response MIS</span>
        </div>

        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white leading-tight tracking-tight mb-4">Join our <br/><span className="text-blue-400">Response Network</span></h2>
          <p className="text-slate-400 text-lg">Secure your access to the command center and contribute to emergency management.</p>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-slate-500 text-sm">
          <span className="material-symbols-outlined text-[16px] text-green-400" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
          Enterprise-grade Security Verified
        </div>
      </div>

      {/* RIGHT PANEL — Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 lg:p-12 relative overflow-y-auto">
        <div className="w-full max-w-lg py-8">

          {success ? (
            <div className="text-center py-12 animate-in fade-in duration-500">
              <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-blue-400 text-[48px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Account Created!</h3>
              <p className="text-slate-400">Welcome to the MIS. Redirecting you...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Create your account</h2>
                <p className="text-slate-400 mt-2">Fill in your details to request system access.</p>
              </div>

              {/* Role Selection Grid */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Select Your Role *</label>
                <div className="grid grid-cols-3 gap-3">
                  {ROLES_LIST.map(r => (
                    <button key={r.value} type="button" onClick={() => setForm({...form, role: r.value})}
                      className={`flex flex-col items-center gap-2 p-3 border rounded-xl transition-all group ${form.role === r.value ? 'bg-blue-600 border-blue-500 shadow-lg shadow-blue-600/20' : 'bg-white/5 border-white/10 hover:border-blue-500/50 hover:bg-white/10'}`}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${form.role === r.value ? 'bg-white/20' : 'bg-white/5 group-hover:bg-blue-500/10'}`}>
                        <span className={`material-symbols-outlined text-[20px] ${form.role === r.value ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'}`} style={{ fontVariationSettings: "'FILL' 1" }}>{r.icon}</span>
                      </div>
                      <span className={`text-[11px] font-bold tracking-tight text-center leading-tight ${form.role === r.value ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>{r.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Full Name *</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-[18px]">badge</span>
                    <input type="text" required placeholder="Full Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-600 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-blue-500 focus:bg-white/10 transition-all" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Email Address *</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-[18px]">mail</span>
                    <input type="email" required placeholder="you@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-600 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-blue-500 focus:bg-white/10 transition-all" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">City / Location *</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-[18px]">location_on</span>
                  <input type="text" required placeholder="e.g. Islamabad, PK" value={form.location} onChange={e => setForm({...form, location: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-600 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-blue-500 focus:bg-white/10 transition-all" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Security Key *</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-[18px]">lock</span>
                    <input type={showPw ? 'text' : 'password'} required placeholder="Min 8 chars" minLength={8} value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-600 rounded-xl pl-12 pr-10 py-3 text-sm focus:outline-none focus:border-blue-500 focus:bg-white/10 transition-all" />
                    <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                      <span className="material-symbols-outlined text-[18px]">{showPw ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Confirm Key *</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-[18px]">lock_reset</span>
                    <input type="password" required placeholder="Match key" value={form.confirm} onChange={e => setForm({...form, confirm: e.target.value})}
                      className={`w-full bg-white/5 border rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:bg-white/10 transition-all ${form.confirm && form.confirm !== form.password ? 'border-red-500/50 text-red-300' : 'border-white/10 text-white'}`} />
                  </div>
                </div>
              </div>

              {error && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-xl">{error}</p>}

              <button type="submit" disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-600/30 disabled:opacity-60 text-sm uppercase tracking-wider">
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>

              <p className="text-center text-slate-500 text-sm">
                Already have an account?{' '}
                <Link to="/login" className="text-blue-400 font-semibold hover:text-blue-300 transition-colors">Sign in</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
export default Signup;
