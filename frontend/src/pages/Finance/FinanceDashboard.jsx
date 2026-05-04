import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import DonationsTracker from './DonationsTracker';
import ExpensesTracker from './ExpensesTracker';
import BudgetPerEvent from './BudgetPerEvent';
import FinancialAuditTrail from './FinancialAuditTrail';
import FinanceApprovals from './FinanceApprovals';

const FinanceDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Transactions');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const res = await API.get('/finance/summary');
      setSummary(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const formatCurrency = (val) => {
    return 'PKR ' + Number(val || 0).toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-white/5 border-t-emerald-500 rounded-full animate-spin"></div>
        <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] animate-pulse">Syncing Treasury Stream...</p>
      </div>
    );
  }

  const totalDonations = summary?.donations?.total_donations || 0;
  const totalExpenses = (summary?.transactions || []).filter(t => t.type === 'Expense').reduce((s, t) => s + Number(t.total_amount), 0);
  const totalProcurement = (summary?.transactions || []).filter(t => t.type === 'Procurement').reduce((s, t) => s + Number(t.total_amount), 0);
  const netBalance = totalDonations - totalExpenses - totalProcurement;

  const tabs = [
    { id: 'Transactions', label: 'Transactions', icon: 'payments' },
    { id: 'Budget', label: 'Budget by Disaster', icon: 'analytics' },
    { id: 'Donations', label: 'Donations Tracker', icon: 'volunteer_activism' },
    { id: 'Expenses', label: 'Expenses Tracker', icon: 'receipt_long' },
    { id: 'Audit', label: 'Audit Trail', icon: 'history_edu' },
    { id: 'Approvals', label: 'Finance Approvals', icon: 'gavel' },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Budget': return <BudgetPerEvent embedded={true} />;
      case 'Donations': return <DonationsTracker embedded={true} />;
      case 'Expenses': return <ExpensesTracker embedded={true} />;
      case 'Audit': return <FinancialAuditTrail embedded={true} />;
      case 'Approvals': return <FinanceApprovals embedded={true} />;
      default: return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="bg-slate-900 border border-white/5 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-md">
              <div className="bg-black/20 p-10 border-b border-white/5 flex justify-between items-center">
                <h3 className="text-xl font-black text-white flex items-center gap-5 tracking-tighter uppercase">
                  <span className="w-2 h-10 bg-emerald-500 rounded-full"></span>
                  Tactical Transaction Ledger
                </h3>
              </div>
              <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                    <thead>
                       <tr className="bg-black/40 border-b border-white/5">
                          {['Type', 'Valuation', 'Description', 'Context', 'Timestamp'].map(h => (
                             <th key={h} className="py-6 px-10 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{h}</th>
                          ))}
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 bg-transparent">
                       {(summary?.transactions || []).slice(0, 10).map((t, i) => (
                          <tr key={i} className="hover:bg-white/5 transition-colors group">
                             <td className="py-6 px-10">
                                <span className={`px-4 py-2 text-[9px] font-black tracking-widest uppercase rounded-xl flex items-center gap-2 w-fit border ${t.type === 'Expense' ? 'bg-red-500/10 text-red-400 border-red-500/20' : t.type === 'Procurement' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                                   <span className="material-symbols-outlined text-[14px]">{t.type === 'Expense' ? 'trending_down' : t.type === 'Procurement' ? 'shopping_cart' : 'trending_up'}</span>
                                   {t.type}
                                </span>
                             </td>
                             <td className="py-6 px-10 font-black text-[13px] text-white tracking-tighter">{formatCurrency(t.total_amount)}</td>
                             <td className="py-6 px-10 text-[11px] text-slate-400 font-bold uppercase tracking-widest">General Operational Stream</td>
                             <td className="py-6 px-10">
                                <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest bg-blue-500/5 px-3 py-1 rounded-lg border border-blue-500/10">Global Fund</span>
                             </td>
                             <td className="py-6 px-10 text-[11px] font-black text-slate-500 uppercase tracking-widest">—</td>
                          </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
           </div>
        </div>
      );
    }
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6 text-white">
      
      {/* Tactical Header HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-950 p-10 rounded-3xl shadow-2xl relative overflow-hidden border border-white/5">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-600 rounded-full blur-[150px] -translate-y-1/2 translate-x-1/2 opacity-10 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-3">
             <span className="px-4 py-1.5 bg-emerald-600/10 text-emerald-400 border border-emerald-600/20 text-[10px] font-black tracking-[0.2em] rounded-full uppercase">Treasury Command</span>
             <span className="flex items-center gap-2 px-4 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-black tracking-[0.2em] rounded-full uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span> Fiscal Stream Active
             </span>
          </div>
          <h1 className="text-4xl font-black tracking-tighter uppercase">Finance Command Center</h1>
          <p className="text-slate-400 font-bold mt-2 text-sm uppercase tracking-[0.2em] opacity-60">Real-time fiscal overview & budget control</p>
        </div>
        
        <div className="flex gap-4 mt-8 md:mt-0 relative z-10">
          <button onClick={() => setActiveTab('Donations')} className="flex items-center gap-3 px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black tracking-[0.2em] uppercase text-[11px] rounded-2xl transition-all shadow-2xl shadow-emerald-600/20 hover:-translate-y-1">
            <span className="material-symbols-outlined text-[20px]">volunteer_activism</span> ADD DONATION
          </button>
          <button onClick={() => setActiveTab('Expenses')} className="flex items-center gap-3 px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-black text-[11px] uppercase tracking-[0.2em] rounded-2xl transition-all backdrop-blur-md hover:-translate-y-1">
            <span className="material-symbols-outlined text-[20px]">receipt_long</span> LOG EXPENSE
          </button>
        </div>
      </div>

      {/* Strategic Metrics HUD */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Donations', value: formatCurrency(totalDonations), icon: 'volunteer_activism', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', sub: 'All-time received' },
          { label: 'Total Expenses', value: formatCurrency(totalExpenses), icon: 'payments', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20', sub: 'All-time spent' },
          { label: 'Total Procurement', value: formatCurrency(totalProcurement), icon: 'shopping_cart', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', sub: 'Resource Acquisition' },
          { label: 'Net Balance', value: formatCurrency(netBalance), icon: 'account_balance_wallet', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20', sub: 'Net Liquidity' },
        ].map((card, i) => (
          <div key={i} className="bg-slate-900 p-8 border border-white/5 rounded-3xl shadow-xl relative overflow-hidden group hover:border-white/10 transition-all backdrop-blur-md">
            <div className="flex justify-between items-start mb-8">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${card.bg} ${card.color} border shadow-lg group-hover:scale-110 transition-transform duration-500`}>
                <span className="material-symbols-outlined text-3xl">{card.icon}</span>
              </div>
            </div>
            <div>
              <p className="text-[12px] text-slate-400 font-black uppercase tracking-[0.2em] mb-2">{card.label}</p>
              <h3 className="text-3xl font-black text-white tracking-tighter leading-none">{card.value}</h3>
              <p className="text-[10px] text-slate-500 font-black mt-5 uppercase tracking-[0.2em] opacity-40">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="bg-slate-950 p-2 rounded-3xl border border-white/5 flex flex-wrap gap-2">
         {tabs.map(tab => (
           <button
             key={tab.id}
             onClick={() => setActiveTab(tab.id)}
             className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
           >
             <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
             {tab.label}
           </button>
         ))}
      </div>

      {/* Dynamic Tab Content */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        {renderTabContent()}
      </div>

    </div>
  );
};
export default FinanceDashboard;
