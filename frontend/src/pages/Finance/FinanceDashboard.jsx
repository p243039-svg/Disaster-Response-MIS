import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import API from '../../services/api';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'];

const FinanceDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [sumRes, txnRes, donRes] = await Promise.all([
        API.get('/finance/summary'),
        API.get('/finance/transactions'),
        API.get('/finance/donations'),
      ]);
      setSummary(sumRes.data);
      setTransactions(txnRes.data.slice(0, 10));
      setDonations(donRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-emerald-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium animate-pulse">Syncing Financial Data...</p>
      </div>
    );
  }

  const totalDonations = summary?.donations?.total_donations || 0;
  const totalExpenses = (summary?.transactions || []).filter(t => t.type === 'Expense').reduce((s, t) => s + Number(t.total_amount), 0);
  const netBalance = totalDonations - totalExpenses;
  const pendingApprovals = (summary?.transactions || []).filter(t => t.type === 'Pending').length;

  // Build monthly chart data from transactions
  const monthlyMap = {};
  transactions.forEach(t => {
    const m = new Date(t.created_at).toLocaleString('default', { month: 'short' });
    if (!monthlyMap[m]) monthlyMap[m] = { month: m, Expenses: 0, Donations: 0 };
    if (t.type === 'Expense') monthlyMap[m].Expenses += Number(t.amount);
  });
  donations.forEach(d => {
    const m = new Date(d.donated_at).toLocaleString('default', { month: 'short' });
    if (!monthlyMap[m]) monthlyMap[m] = { month: m, Expenses: 0, Donations: 0 };
    monthlyMap[m].Donations += Number(d.amount);
  });
  const chartData = Object.values(monthlyMap);

  // Pie data from expense categories
  const expenseByType = {};
  transactions.filter(t => t.type === 'Expense').forEach(t => {
    const cat = t.description?.split(' ')[0] || 'Other';
    expenseByType[cat] = (expenseByType[cat] || 0) + Number(t.amount);
  });
  const pieData = Object.entries(expenseByType).map(([name, value]) => ({ name, value }));
  if (pieData.length === 0) pieData.push({ name: 'Expenses', value: totalExpenses || 1 });

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">account_balance</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-1">Treasury Department</p>
          <h1 className="text-xl font-black tracking-tight">Finance Command Center</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Real-time fiscal overview & budget control</p>
        </div>
        
        <div className="flex gap-4 mt-6 md:mt-0 relative z-10">
          <Link to="/finance/donations" className="flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-black tracking-widest uppercase text-xs rounded-xl transition-all shadow-lg hover:-translate-y-0.5">
            <span className="material-symbols-outlined text-[20px]">volunteer_activism</span> ADD DONATION
          </Link>
          <Link to="/finance/expenses" className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all backdrop-blur-sm hover:-translate-y-0.5">
            <span className="material-symbols-outlined text-[20px]">receipt_long</span> LOG EXPENSE
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Donations', value: formatCurrency(totalDonations), icon: 'volunteer_activism', color: 'text-emerald-600', bg: 'bg-emerald-50', sub: 'All-time received' },
          { label: 'Total Expenses', value: formatCurrency(totalExpenses), icon: 'payments', color: 'text-red-600', bg: 'bg-red-50', sub: 'All-time spent' },
          { label: 'Net Balance', value: formatCurrency(netBalance), icon: 'account_balance_wallet', color: netBalance >= 0 ? 'text-sky-600' : 'text-amber-600', bg: netBalance >= 0 ? 'bg-sky-50' : 'bg-amber-50', sub: 'Donations − Expenses' },
          { label: 'Pending Approvals', value: formatNumber(pendingApprovals), icon: 'pending_actions', color: 'text-amber-600', bg: 'bg-amber-50', sub: 'Awaiting authorization' },
        ].map((card, i) => (
          <div key={i} className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all group overflow-hidden relative flex flex-col justify-between">
            <div className="flex justify-between items-start mb-6">
              <div className={`w-14 h-14 rounded-full ${card.bg} flex items-center justify-center`}>
                <span className={`material-symbols-outlined text-[28px] ${card.color}`}>{card.icon}</span>
              </div>
              <span className="material-symbols-outlined text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">arrow_outward</span>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 uppercase tracking-widest font-bold">{card.label}</p>
              <h3 className="text-slate-800 font-black mt-2 tracking-tight text-4xl leading-none">{card.value}</h3>
              <p className="text-[10px] text-slate-500 mt-4 font-bold uppercase tracking-wider bg-slate-50 inline-block px-2 py-1 rounded-md">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
          <div className="flex items-center justify-between mb-6">
             <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
               <span className="material-symbols-outlined text-sky-600">stacked_line_chart</span>
               Donations vs Expenses (Monthly)
             </h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} dy={10} />
              <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={v => formatCurrency(v)} dx={-10} />
              <Tooltip 
                 formatter={v => formatCurrency(v)} 
                 contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Line type="monotone" dataKey="Donations" stroke="#10b981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="Expenses" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
          <div className="flex items-center justify-between mb-6">
             <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
               <span className="material-symbols-outlined text-amber-500">pie_chart</span>
               Expense Breakdown
             </h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie 
                 data={pieData} 
                 cx="50%" 
                 cy="50%" 
                 innerRadius={60} 
                 outerRadius={90} 
                 dataKey="value" 
                 paddingAngle={5}
              >
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip 
                 formatter={v => formatCurrency(v)}
                 contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="bg-slate-50 p-6 border-b border-slate-200 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span className="material-symbols-outlined text-slate-500">receipt_long</span>
            Recent Transactions (Last 10)
          </h3>
          <Link to="/finance/audit" className="px-4 py-2 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors text-xs font-bold uppercase tracking-widest rounded-xl shadow-sm">
            Full Audit Trail →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white border-b border-slate-200">
                {['Type', 'Amount', 'Description', 'Linked Event', 'Date'].map(h => (
                  <th key={h} className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {transactions.map(t => (
                <tr key={t.txn_id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 text-[10px] font-black tracking-widest uppercase rounded-full flex items-center gap-1 w-fit ${t.type === 'Expense' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'}`}>
                       {t.type === 'Expense' ? <span className="material-symbols-outlined text-[12px]">arrow_downward</span> : <span className="material-symbols-outlined text-[12px]">arrow_upward</span>}
                       {t.type}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-black text-slate-800">{formatCurrency(t.amount)}</td>
                  <td className="py-4 px-6 text-sm text-slate-600 font-medium max-w-[250px] truncate" title={t.description || '—'}>{t.description || '—'}</td>
                  <td className="py-4 px-6 text-sm text-slate-500 italic">{t.disaster_name || '—'}</td>
                  <td className="py-4 px-6 text-sm text-slate-500 font-medium">{new Date(t.created_at).toLocaleDateString([], { dateStyle: 'medium' })}</td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                   <td colSpan="5" className="py-16 text-center">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                         <span className="material-symbols-outlined text-[32px] text-slate-300">receipt</span>
                      </div>
                      <p className="text-slate-500 font-medium">No transactions recorded yet.</p>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default FinanceDashboard;
