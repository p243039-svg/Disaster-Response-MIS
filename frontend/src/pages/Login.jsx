import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

const ROLES = [
  { label: 'Citizen', icon: 'person', email: 'citizen@mis.com' },
  { label: 'Admin', icon: 'admin_panel_settings', email: 'admin@mis.com' },
  { label: 'Operator', icon: 'support_agent', email: 'operator@mis.com' },
  { label: 'Field Officer', icon: 'engineering', email: 'officer@mis.com' },
  { label: 'Warehouse', icon: 'inventory_2', email: 'warehouse@mis.com' },
  { label: 'Finance', icon: 'payments', email: 'finance@mis.com' },
];

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Forgot password
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmNewPw, setConfirmNewPw] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const user = await login(email, password);
      navigate('/');
    } catch (err) {
      setError('Invalid email or password. Please try again.');
    } finally { setLoading(false); }
  };

  const handleForgotStep1 = async (e) => {
    e.preventDefault(); setLoading(true);
    try { await API.post('/auth/forgot-password', { email: forgotEmail }); setForgotStep(2); }
    catch { setError('Could not send OTP. Check the email address.'); }
    finally { setLoading(false); }
  };

  const handleForgotStep2 = async (e) => {
    e.preventDefault(); setLoading(true);
    try { await API.post('/auth/verify-otp', { email: forgotEmail, otp }); setForgotStep(3); }
    catch { setError('Invalid or expired OTP code.'); }
    finally { setLoading(false); }
  };

  const handleForgotStep3 = async (e) => {
    e.preventDefault();
    if (newPw !== confirmNewPw) return setError('Passwords do not match.');
    setLoading(true);
    try {
      await API.post('/auth/reset-password', { email: forgotEmail, otp, newPassword: newPw });
      setForgotMode(false); setForgotStep(1); setError('');
      alert('Password reset successfully! You can now log in.');
    } catch { setError('Reset failed. Please try again.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex font-sans" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f2244 100%)' }}>
      
      {/* LEFT PANEL — Branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
        {/* Background geometric shapes */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-3xl"></div>
          {/* Grid lines */}
          <svg className="absolute inset-0 w-full h-full opacity-5" xmlns="http://www.w3.org/2000/svg">
            <defs><pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M 50 0 L 0 0 0 50" fill="none" stroke="white" strokeWidth="0.5"/></pattern></defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
            <span className="material-symbols-outlined text-white text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
          </div>
          <span className="text-white font-bold text-lg tracking-tight">Smart Disaster Response MIS</span>
        </div>

        {/* Center content */}
        <div className="relative z-10 space-y-8">
          <div>
            <h1 className="text-2xl font-bold text-white leading-tight tracking-tighter mb-4">
              Command.<br/>Respond.<br/>
              <span className="text-blue-400">Save Lives.</span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed max-w-sm">
              A unified platform for real-time disaster coordination, resource management, and emergency response.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { val: '24/7', label: 'Active Monitoring' },
              { val: '6', label: 'Roles & Modules' },
              { val: '100%', label: 'Secure Access' },
            ].map(s => (
              <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
                <p className="text-blue-400 text-2xl font-bold">{s.val}</p>
                <p className="text-slate-400 text-xs mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center gap-2 text-slate-500 text-sm">
          <span className="material-symbols-outlined text-[16px] text-green-400" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
          Secured with enterprise-grade authentication
        </div>
      </div>

      {/* RIGHT PANEL — Login Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 relative">
        <div className="w-full max-w-md bg-slate-900/40 border border-white/5 rounded-[2.5rem] p-10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-blue-600/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2"></div>

          {!forgotMode ? (
            <>
              <div className="mb-8">
                <h2 className="text-xl font-bold text-white tracking-tight">Welcome back</h2>
                <p className="text-slate-400 mt-2">Sign in to your account to continue.</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Email Address</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-[20px]">mail</span>
                    <input type="email" required placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-12 pr-4 py-4 text-sm focus:outline-none focus:border-blue-500 focus:bg-white/10 transition-all" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="block text-xs font-bold uppercase tracking-widest text-slate-400">Password</label>
                    <button type="button" onClick={() => { setForgotMode(true); setForgotEmail(email); setError(''); }}
                      className="text-xs text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-[20px]">lock</span>
                    <input type={showPw ? 'text' : 'password'} required placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-12 pr-12 py-4 text-sm focus:outline-none focus:border-blue-500 focus:bg-white/10 transition-all" />
                    <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                      <span className="material-symbols-outlined text-[20px]">{showPw ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                    <span className="material-symbols-outlined text-red-400 text-[18px]">error</span>
                    <p className="text-red-400 text-sm">{error}</p>
                  </div>
                )}

                <button type="submit" disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-600/30 disabled:opacity-60 text-sm uppercase tracking-wider">
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>

              <p className="text-center text-slate-500 text-sm mt-8">
                New citizen?{' '}
                <Link to="/signup" className="text-blue-400 font-semibold hover:text-blue-300 transition-colors">Create an account</Link>
              </p>
            </>
          ) : (
            /* Forgot Password */
            <>
              <button onClick={() => { setForgotMode(false); setForgotStep(1); setError(''); }}
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6 text-sm">
                <span className="material-symbols-outlined text-[18px]">arrow_back</span> Back to login
              </button>
              <h2 className="text-xl font-bold text-white tracking-tight mb-2">Reset Password</h2>
              <p className="text-slate-400 mb-8">
                {forgotStep === 1 && "Enter your email to receive a verification code."}
                {forgotStep === 2 && `Enter the 6-digit code sent to ${forgotEmail}.`}
                {forgotStep === 3 && "Set your new password."}
              </p>

              {/* Step indicator */}
              <div className="flex items-center gap-2 mb-8">
                {[1, 2, 3].map(s => (
                  <div key={s} className={`flex-1 h-1 rounded-full transition-all ${s <= forgotStep ? 'bg-blue-500' : 'bg-white/10'}`}></div>
                ))}
              </div>

              {forgotStep === 1 && (
                <form onSubmit={handleForgotStep1} className="space-y-5">
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-[20px]">mail</span>
                    <input type="email" required placeholder="Email address" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-12 pr-4 py-4 text-sm focus:outline-none focus:border-blue-500 transition-all" />
                  </div>
                  {error && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-xl">{error}</p>}
                  <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all text-sm uppercase tracking-wider disabled:opacity-60">
                    {loading ? 'Sending...' : 'Send OTP Code'}
                  </button>
                </form>
              )}
              {forgotStep === 2 && (
                <form onSubmit={handleForgotStep2} className="space-y-5">
                  <input type="text" required placeholder="000000" maxLength={6} value={otp} onChange={e => setOtp(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl px-4 py-4 text-sm text-center tracking-[0.5em] font-bold focus:outline-none focus:border-blue-500 transition-all" />
                  {error && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-xl">{error}</p>}
                  <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all text-sm uppercase tracking-wider disabled:opacity-60">
                    {loading ? 'Verifying...' : 'Verify Code'}
                  </button>
                </form>
              )}
              {forgotStep === 3 && (
                <form onSubmit={handleForgotStep3} className="space-y-4">
                  <input type="password" required placeholder="New Password (min 8 chars)" minLength={8} value={newPw} onChange={e => setNewPw(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-blue-500 transition-all" />
                  <input type="password" required placeholder="Confirm New Password" value={confirmNewPw} onChange={e => setConfirmNewPw(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-blue-500 transition-all" />
                  {error && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-xl">{error}</p>}
                  <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all text-sm uppercase tracking-wider disabled:opacity-60">
                    {loading ? 'Resetting...' : 'Reset Password'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
export default Login;
