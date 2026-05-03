import { useState } from 'react';
import API from '../services/api';

const PublicReport = ({ isEmbedded = false }) => {
  const [form, setForm] = useState({
    location: '',
    disaster_type: '',
    severity: '',
    description: '',
    citizen_name: '',
    reporter_contact: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [reportId, setReportId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.description.length < 20) {
      setError('Description must be at least 20 characters.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await API.post('/emergency', form);
      setReportId(`RPT-${String(res.data.report_id).padStart(5, '0')}`);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className={`${isEmbedded ? 'py-12' : 'min-h-screen flex items-center justify-center'} bg-surface p-6 font-sans`}>
        <div className={`card-surface p-10 max-w-lg w-full text-center space-y-6 ${isEmbedded ? 'mx-auto' : ''}`}>
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-5xl">task_alt</span>
          </div>
          <h1 className="text-xl font-bold text-on-surface">Report Submitted</h1>
          <p className="text-body-base text-on-surface-variant">
            Thank you for reporting this incident. Your report has been recorded in our system.
          </p>
          <div className="bg-surface-container p-6 rounded-sm border border-outline-variant">
            <p className="text-data-label text-on-surface-variant uppercase mb-1">Reference Number</p>
            <p className="text-xl text-secondary font-bold tracking-widest">{reportId}</p>
          </div>
          <p className="text-[12px] text-on-surface-variant italic">
            Emergency teams have been notified. Please stay safe and follow local authority directives.
          </p>
          <button 
            onClick={() => window.location.href = '/'}
            className="btn-primary w-full py-4 mt-6"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${isEmbedded ? '' : 'min-h-screen'} bg-surface font-sans`}>
      {/* Public Header */}
      {!isEmbedded && (
        <header className="bg-surface border-b border-outline-variant px-6 py-4 flex items-center justify-between sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-secondary flex items-center justify-center rounded-sm">
              <span className="material-symbols-outlined text-white">campaign</span>
            </div>
            <div>
              <h1 className="text-headline-sm text-on-surface font-bold tracking-tighter">DISASTER MIS</h1>
              <p className="text-[10px] text-on-surface-variant uppercase tracking-widest font-bold">Public Emergency Portal</p>
            </div>
          </div>
          <button onClick={() => window.location.href = '/login'} className="text-body-sm text-secondary font-bold hover:underline">
            Personnel Login
          </button>
        </header>
      )}

      <main className={`max-w-2xl mx-auto ${isEmbedded ? 'py-4' : 'py-12'} px-6`}>
        <div className="mb-10 text-center">
          <h2 className="text-xl font-bold text-on-surface mb-2">Submit Emergency Report</h2>
          <p className="text-sm text-on-surface-variant">Provide accurate details to help us coordinate a faster response.</p>
        </div>

        <form onSubmit={handleSubmit} className="card-surface p-8 md:p-10 space-y-8 shadow-xl">
          {error && (
            <div className="bg-error-container text-on-error-container p-4 rounded-sm flex items-center gap-3 animate-pulse">
              <span className="material-symbols-outlined">error</span>
              <span className="text-body-sm font-semibold">{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-data-label text-on-surface-variant uppercase tracking-wider">Location of Incident *</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline">location_on</span>
                <input 
                  type="text" required value={form.location} 
                  onChange={e => setForm({...form, location: e.target.value})}
                  className="input-field !pl-12" placeholder="Street, Area, or Landmark" 
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-data-label text-on-surface-variant uppercase tracking-wider">Disaster Type *</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline">category</span>
                <select 
                  required value={form.disaster_type} 
                  onChange={e => setForm({...form, disaster_type: e.target.value})}
                  className="input-field !pl-12 appearance-none cursor-pointer"
                >
                  <option value="">Select Type</option>
                  <option value="Flood">Flood</option>
                  <option value="Earthquake">Earthquake</option>
                  <option value="Fire">Fire</option>
                  <option value="Landslide">Landslide</option>
                  <option value="Other">Other</option>
                </select>
                <span className="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline pointer-events-none">expand_more</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-data-label text-on-surface-variant uppercase tracking-wider">Severity Level *</label>
            <div className="flex flex-wrap gap-4">
              {['Low', 'Medium', 'High', 'Critical'].map(s => (
                <label key={s} className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-sm border border-outline-variant cursor-pointer transition-all ${form.severity === s ? 'bg-secondary/10 border-secondary text-secondary ring-1 ring-secondary' : 'hover:bg-surface-container-low'}`}>
                  <input 
                    type="radio" name="severity" value={s} required 
                    className="hidden" onChange={e => setForm({...form, severity: e.target.value})} 
                  />
                  <span className="text-body-sm font-bold uppercase tracking-widest">{s}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-data-label text-on-surface-variant uppercase tracking-wider">Detailed Description *</label>
            <textarea 
              required minLength={20} value={form.description} 
              onChange={e => setForm({...form, description: e.target.value})}
              className="w-full p-4 bg-white border border-outline-variant rounded-sm text-body-sm outline-none focus:border-secondary h-32 resize-none"
              placeholder="Describe what is happening, number of people affected, and immediate needs..."
            />
          </div>

          <hr className="border-outline-variant" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-data-label text-on-surface-variant uppercase tracking-wider">Your Name (Optional)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline">person</span>
                <input 
                  type="text" value={form.citizen_name} 
                  onChange={e => setForm({...form, citizen_name: e.target.value})}
                  className="input-field !pl-12" placeholder="Full Name" 
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-data-label text-on-surface-variant uppercase tracking-wider">Contact Number (Optional)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline">phone</span>
                <input 
                  type="tel" value={form.reporter_contact} 
                  onChange={e => setForm({...form, reporter_contact: e.target.value})}
                  className="input-field !pl-12" placeholder="+92 XXX XXXXXXX" 
                />
              </div>
            </div>
          </div>

          <button 
            type="submit" disabled={loading}
            className="w-full bg-error text-white text-headline-md py-5 flex items-center justify-center gap-3 active:scale-[0.98] transition-all hover:bg-error/90 shadow-lg"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
            {loading ? 'SUBMITTING REPORT...' : 'SUBMIT EMERGENCY REPORT'}
          </button>
        </form>
      </main>

      {!isEmbedded && (
        <footer className="bg-surface-container-low border-t border-outline-variant py-12 px-6 text-center">
          <p className="text-body-sm text-on-surface-variant mb-4">Official Emergency Response MIS Dashboard</p>
          <div className="flex justify-center gap-6 text-outline">
            <span className="material-symbols-outlined">security</span>
            <span className="material-symbols-outlined">health_and_safety</span>
            <span className="material-symbols-outlined">emergency</span>
          </div>
        </footer>
      )}
    </div>
  );
};

export default PublicReport;
