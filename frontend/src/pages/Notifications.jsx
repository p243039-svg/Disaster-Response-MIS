import { useState, useEffect } from 'react';
import API from '../services/api';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchNotifs();
  }, []);

  const fetchNotifs = async () => {
    try {
      const res = await API.get('/auth/alerts');
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const relativeTime = (dateStr) => {
    const diff = (Date.now() - new Date(dateStr)) / 1000;
    if (diff < 60) return `${Math.floor(diff)} seconds ago`;
    const mins = Math.floor(diff / 60);
    if (mins < 60) return `${mins} ${mins === 1 ? 'min' : 'mins'} ago`;
    const hours = Math.floor(diff / 3600);
    if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
    const days = Math.floor(diff / 86400);
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  };

  const filteredNotifs = notifications.filter(n => {
    if (filter === 'All') return true;
    if (filter === 'Critical') return n.type === 'critical';
    if (filter === 'Finance') return n.message.includes('Expense') || n.message.includes('Donation');
    if (filter === 'Reports') return n.message.includes('REPORT');
    return true;
  });

  return (
    <div className="p-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Intelligence Center</h1>
          <p className="text-slate-500 text-sm mt-1">Full history of system alerts and status updates</p>
        </div>
        <button 
          onClick={fetchNotifs}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-semibold hover:bg-slate-50 transition-all shadow-sm"
        >
          <span className="material-symbols-outlined text-[18px]">refresh</span>
          Refresh Feed
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1 space-y-2">
          {['All', 'Critical', 'Finance', 'Reports', 'Teams'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`w-full text-left px-4 py-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-all ${filter === f ? 'bg-sky-600 text-white shadow-lg shadow-sky-200' : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-100'}`}
            >
              {f} Alerts
            </button>
          ))}
        </div>

        {/* Main List */}
        <div className="lg:col-span-3">
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden divide-y divide-slate-100">
            {loading ? (
              <div className="p-12 text-center text-slate-400">Loading intelligence feed...</div>
            ) : filteredNotifs.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-dashed border-slate-200">
                  <span className="material-symbols-outlined text-[40px] text-slate-300">notifications_off</span>
                </div>
                <p className="text-slate-500 font-bold">No {filter !== 'All' ? filter : ''} notifications found</p>
              </div>
            ) : (
              filteredNotifs.map((n, i) => {
                const isCritical = n.type === 'critical';
                const isWarning = n.type === 'warning';
                
                let icon = 'notifications';
                let iconBg = 'bg-slate-100';
                let iconColor = 'text-slate-600';
                
                if (n.message.includes('REPORT') || n.message.includes('ALERT')) {
                  icon = 'warning'; iconBg = 'bg-red-50'; iconColor = 'text-red-500';
                } else if (n.message.includes('REQUEST') || n.message.includes('Warehouse')) {
                  icon = 'inventory_2'; iconBg = 'bg-blue-50'; iconColor = 'text-blue-500';
                } else if (n.message.includes('Expense') || n.message.includes('FINANCE')) {
                  icon = 'payments'; iconBg = 'bg-emerald-50'; iconColor = 'text-emerald-500';
                }

                return (
                  <div key={i} className="p-5 hover:bg-slate-50/50 transition-all flex items-start gap-4 group">
                    <div className={`w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center border border-slate-100 shadow-sm ${iconBg}`}>
                      <span className={`material-symbols-outlined text-[24px] ${iconColor}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                        {icon}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-tight">{relativeTime(n.created_at)}</span>
                          {isCritical && <span className="px-2 py-0.5 bg-red-600 text-white text-[9px] font-bold rounded-full uppercase tracking-tighter">Priority</span>}
                        </div>
                        <span className="material-symbols-outlined text-slate-300 text-[18px] opacity-0 group-hover:opacity-100 transition-opacity">more_vert</span>
                      </div>
                      <p className="text-slate-800 font-semibold text-[15px] leading-relaxed">{n.message}</p>
                      <div className="mt-3 flex gap-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                        <button className="hover:text-sky-600 flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">visibility</span> Details</button>
                        <button className="hover:text-sky-600 flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">archive</span> Archive</button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
