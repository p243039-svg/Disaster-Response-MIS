import { useState, useEffect } from 'react';
import API from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

const BudgetPerEvent = ({ embedded = false }) => {
  const [disasters, setDisasters] = useState([]);
  const [selected, setSelected] = useState('');
  const [budget, setBudget] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/finance/disasters'),
      API.get('/finance/donations')
    ]).then(([disRes, donRes]) => {
      setDisasters(disRes.data);
      setDonations(donRes.data);
      if (disRes.data.length > 0) {
        setSelected(disRes.data[0].disaster_id);
      } else {
        setLoading(false);
      }
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    API.get(`/finance/budget/${selected}`)
      .then(r => { setBudget(r.data); })
      .catch(() => setBudget(null))
      .finally(() => setLoading(false));
  }, [selected]);

  const earmarkedDonations = donations.filter(d => d.disaster_id == selected).reduce((s, d) => s + Number(d.amount), 0);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
      <div className="w-10 h-10 border-4 border-white/5 border-t-sky-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] animate-pulse">Syncing Budget Allocation...</p>
    </div>
  );

  if (!budget) return (
    <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
      <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mb-2">
        <span className="material-symbols-outlined text-[48px] text-slate-500">event_busy</span>
      </div>
      <h3 className="text-xl font-bold text-white tracking-tight">No Active Budgets</h3>
      <p className="text-slate-500 font-medium">Select a disaster event to view its financial allocation.</p>
    </div>
  );

  const isOverBudget = budget ? Number(budget.total_spent) > Number(budget.budget) : false;
  const pct = budget ? Math.min(100, budget.budget > 0 ? (Number(budget.total_spent) / Number(budget.budget)) * 100 : 0) : 0;
  const net = budget ? earmarkedDonations - Number(budget.total_spent) : 0;

  return (
    <div className={`space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 ${embedded ? '' : 'py-6'}`}>
      
      {!embedded && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white border border-white/5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
          <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">pie_chart</span>
          
          <div className="relative z-10">
            <p className="text-[10px] text-sky-400 font-bold uppercase tracking-widest mb-1">Financial Analysis</p>
            <h1 className="text-3xl font-black tracking-tight uppercase">Budget per Disaster</h1>
            <p className="text-slate-400 font-medium mt-1 text-lg">Allocation and spend tracking by event</p>
          </div>
        </div>
      )}

      {/* Selector Control */}
      <div className="bg-slate-900/40 border border-white/5 p-6 rounded-[2rem] flex flex-col md:flex-row items-center gap-6 backdrop-blur-md">
          <div className="w-14 h-14 bg-sky-600/10 rounded-2xl flex items-center justify-center border border-sky-500/20 shrink-0">
             <span className="material-symbols-outlined text-3xl text-sky-400">public</span>
          </div>
          <div className="flex-1 w-full">
             <label className="block text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">Operational Event Context</label>
             <select className="w-full bg-black/40 border border-white/10 text-white rounded-2xl px-6 py-3.5 text-sm font-bold focus:outline-none focus:border-sky-500 transition-all cursor-pointer" value={selected} onChange={e => setSelected(e.target.value)}>
                {disasters.map(d => <option key={d.disaster_id} value={d.disaster_id} className="bg-slate-900 text-white">{d.name}</option>)}
             </select>
          </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
           <div className="w-12 h-12 border-4 border-slate-200 border-t-sky-500 rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {isOverBudget && (
            <div className="bg-gradient-to-r from-red-50 to-white border border-red-200 rounded-2xl p-5 flex items-center gap-4 shadow-sm animate-in zoom-in-95 duration-300">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                 <span className="material-symbols-outlined text-[24px] text-red-600">warning</span>
              </div>
              <div>
                <p className="font-black text-red-700 text-sm tracking-widest uppercase mb-1">Critical: Over Budget Warning</p>
                <p className="text-sm text-red-800 font-medium">Total expenses <strong className="font-black">{formatCurrency(budget.total_spent)}</strong> exceed the allocated budget of <strong className="font-black">{formatCurrency(budget.budget)}</strong>.</p>
              </div>
            </div>
          )}

          {/* Budget Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { label: 'Allocated Budget', value: formatCurrency(budget.budget), icon: 'account_balance', color: 'text-sky-600', bg: 'bg-sky-50' },
              { label: 'Earmarked Donations', value: formatCurrency(earmarkedDonations), icon: 'volunteer_activism', color: 'text-emerald-600', bg: 'bg-emerald-50' },
              { label: 'Total Expenses', value: formatCurrency(budget.total_spent), icon: 'payments', color: 'text-red-600', bg: 'bg-red-50' },
              { label: 'Net (Donations − Expenses)', value: formatCurrency(net), icon: 'balance', color: net >= 0 ? 'text-emerald-600' : 'text-amber-600', bg: net >= 0 ? 'bg-emerald-50' : 'bg-amber-50' },
              { label: 'Remaining Budget', value: formatCurrency(budget.remaining_budget), icon: 'savings', color: budget.remaining_budget >= 0 ? 'text-sky-600' : 'text-red-600', bg: budget.remaining_budget >= 0 ? 'bg-sky-50' : 'bg-red-50' },
            ].map((c, i) => (
              <div key={i} className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden relative flex flex-col justify-between min-h-[140px]">
                <div className="flex justify-between items-start mb-4">
                  <div className={`w-12 h-12 rounded-full ${c.bg} flex items-center justify-center`}>
                    <span className={`material-symbols-outlined text-[24px] ${c.color}`}>{c.icon}</span>
                  </div>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 uppercase tracking-widest font-bold">{c.label}</p>
                  <h3 className="text-3xl lg:text-2xl xl:text-3xl text-slate-800 font-black mt-1 tracking-tight leading-none">{c.value}</h3>
                </div>
              </div>
            ))}

            {/* Progress Bar Card */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute right-0 bottom-0 opacity-5 -translate-y-4 translate-x-4 pointer-events-none">
                 <span className="material-symbols-outlined text-[120px] text-slate-900">data_usage</span>
              </div>
              <div className="relative z-10">
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-1">Budget Utilization</p>
                <div className="flex items-baseline gap-2">
                   <p className="text-4xl font-black tracking-tight text-slate-800 leading-none">{pct.toFixed(1)}</p>
                   <span className="text-xl font-black text-slate-400">%</span>
                </div>
              </div>
              <div className="relative z-10 mt-6">
                <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden shadow-inner">
                  <div className={`h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden ${isOverBudget ? 'bg-red-500' : pct > 80 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }}>
                     <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite] -translate-x-full" style={{ backgroundImage: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)' }}></div>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mt-3 font-medium bg-slate-50 inline-block px-2 py-1 rounded-md">
                   <strong className="text-slate-700">{formatCurrency(budget.total_spent)}</strong> of {formatCurrency(budget.budget)} spent
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
export default BudgetPerEvent;
