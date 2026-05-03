import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const searchInputRef = useRef(null);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef(null);

  // Keyboard shortcut for search (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setShowResults(false);
        setSearchQuery('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Global Search Logic
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.length >= 2) {
        setIsSearching(true);
        setShowResults(true);
        try {
          const res = await API.get(`/search?q=${searchQuery}`);
          setSearchResults(res.data);
        } catch (err) {
          console.error('Search error:', err);
          setSearchResults([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowResults(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Close search results on outside click
  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleResultClick = (link) => {
    navigate(link);
    setShowResults(false);
    setSearchQuery('');
  };

  // Fetch notifications
  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const res = await API.get('/auth/alerts').catch(() => ({ data: [] }));
        const data = Array.isArray(res.data) ? res.data.slice(0, 20) : [];
        setNotifications(data);
        setUnread(data.filter(n => !n.is_read).length);
      } catch { setNotifications([]); }
    };
    if (user) fetchNotifs();
  }, [user]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleNotifOpen = () => {
    setShowNotifs(v => !v);
    setShowProfile(false);
    setUnread(0);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'DA';

  const relativeTime = (dateStr) => {
    const diff = (Date.now() - new Date(dateStr)) / 1000;
    if (diff < 60) return `${Math.floor(diff)}s ago`;
    const mins = Math.floor(diff / 60);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(diff / 3600);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <header className="bg-white/80 backdrop-blur-3xl border-b border-slate-200/50 sticky top-0 z-40 w-full px-10 py-3.5 transition-all duration-300">
      <div className="max-w-[1920px] mx-auto flex justify-between items-center h-12 gap-8">
        
        {/* Left: Mobile Menu & Dynamic Portal Title */}
        <div className="flex items-center gap-6 min-w-[280px] pl-4">
          <button className="lg:hidden w-11 h-11 flex items-center justify-center rounded-2xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all active:scale-90">
             <span className="material-symbols-outlined text-[24px]">menu</span>
          </button>
          <div className="hidden lg:flex flex-col">
             <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 leading-none mb-2 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(14,165,233,0.5)]"></span>
                {user?.role === 'Admin' ? 'Command Headquarters' :
                 user?.role === 'FieldOfficer' ? 'Field Operations' :
                 user?.role === 'WarehouseManager' ? 'Logistics Hub' :
                 user?.role === 'FinanceOfficer' ? 'Economic Division' : 'Operational Node'}
             </p>
             <p className="text-[17px] font-black text-slate-900 leading-none tracking-tight">
                {user?.role === 'Admin' ? 'Central Administration' :
                 user?.role === 'FieldOfficer' ? 'Sector Control' :
                 user?.role === 'WarehouseManager' ? 'Inventory Control' :
                 user?.role === 'FinanceOfficer' ? 'Fiscal Management' : 'Sector Control'}
             </p>
          </div>
        </div>

        {/* Center: Command Search Bar */}
        <div className="hidden md:flex flex-1 max-w-2xl justify-center relative" ref={searchRef}>
            <div className="relative w-full group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                    {isSearching ? (
                        <div className="w-4 h-4 border-2 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <span className="material-symbols-outlined text-[22px] text-slate-400 group-focus-within:text-sky-500 transition-all">search</span>
                    )}
                </div>
                <input 
                    ref={searchInputRef}
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => searchQuery.length >= 2 && setShowResults(true)}
                    placeholder="Search" 
                    className="w-full bg-slate-100/60 border border-slate-200/40 rounded-full py-3 pl-14 pr-24 text-sm font-bold text-slate-700 placeholder-slate-400 outline-none focus:bg-white focus:border-sky-400 focus:ring-[6px] focus:ring-sky-500/10 transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]"
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <kbd className="hidden sm:inline-block px-2.5 py-1 text-[10px] font-black text-slate-400 bg-white border border-slate-200 rounded-lg shadow-sm tracking-tighter opacity-80 group-focus-within:opacity-100 transition-opacity">⌘ K</kbd>
                </div>
            </div>

            {/* Search Results Dropdown */}
            {showResults && (
                <div className="absolute top-16 left-0 right-0 bg-white border border-slate-200/60 rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="max-h-[480px] overflow-y-auto p-3 scrollbar-thin scrollbar-thumb-slate-200">
                        {searchResults.length > 0 ? (
                            <div className="space-y-2">
                                {Array.from(new Set(searchResults.map(r => r.type))).map(type => (
                                    <div key={type} className="mb-4">
                                        <div className="flex items-center gap-3 px-4 py-2">
                                            <span className="h-px flex-1 bg-slate-100"></span>
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">{type}s</h4>
                                            <span className="h-px flex-1 bg-slate-100"></span>
                                        </div>
                                        <div className="space-y-1">
                                            {searchResults.filter(r => r.type === type).map(result => (
                                                <button
                                                    key={`${result.type}-${result.id}`}
                                                    onClick={() => handleResultClick(result.link)}
                                                    className="w-full flex items-center gap-4 px-4 py-3.5 rounded-[20px] hover:bg-slate-50 transition-all text-left group active:scale-[0.98]"
                                                >
                                                    <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-white group-hover:text-sky-500 transition-all border border-transparent group-hover:border-slate-100 shadow-sm">
                                                        <span className="material-symbols-outlined text-[22px]">
                                                            {result.type === 'User' ? 'person' : 
                                                             result.type === 'Resource' ? 'inventory_2' : 
                                                             result.type === 'Incident' ? 'warning' : 
                                                             result.type === 'Warehouse' ? 'warehouse' : 'info'}
                                                        </span>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-[15px] font-black text-slate-800 truncate group-hover:text-sky-700 transition-colors">{result.title}</p>
                                                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight truncate">{result.subtitle}</p>
                                                    </div>
                                                    <span className="material-symbols-outlined text-slate-300 opacity-0 group-hover:opacity-100 transition-all -translate-x-3 group-hover:translate-x-0">arrow_forward</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-16 text-center">
                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-dashed border-slate-200">
                                    <span className="material-symbols-outlined text-[40px] text-slate-300">search_off</span>
                                </div>
                                <p className="text-base font-black text-slate-800 tracking-tight">No Intelligence Found</p>
                                <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-[0.1em]">Adjust your filters or verify permissions</p>
                            </div>
                        )}
                    </div>
                    <div className="p-4 bg-slate-50/80 backdrop-blur-sm border-t border-slate-100 flex justify-center gap-8">
                        <div className="flex items-center gap-2.5">
                            <kbd className="px-2 py-1 text-[10px] font-black text-slate-500 bg-white border border-slate-200 rounded-lg shadow-sm">ESC</kbd>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Close</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                            <kbd className="px-2 py-1 text-[10px] font-black text-slate-500 bg-white border border-slate-200 rounded-lg shadow-sm">↵</kbd>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Execute</span>
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4 min-w-[280px] justify-end">
          
          {/* Status Badge */}
          <div className="hidden xl:flex items-center gap-3 bg-emerald-500/5 border border-emerald-500/10 px-4 py-2 rounded-full">
             <div className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></span>
             </div>
             <span className="text-[10px] font-black uppercase tracking-[0.15em] text-emerald-700">Live Secure Connection</span>
          </div>

          <div className="h-8 w-px bg-slate-200/60 hidden md:block mx-1"></div>

          {/* Notification Center */}
          <div ref={notifRef} className="relative">
            <button 
               onClick={handleNotifOpen} 
               className={`relative w-11 h-11 rounded-2xl transition-all flex items-center justify-center group active:scale-90 ${showNotifs ? 'bg-sky-500 text-white shadow-[0_8px_20px_rgba(14,165,233,0.3)]' : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200/50'}`}
            >
              <span className={`material-symbols-outlined text-[24px] transition-transform duration-300 ${showNotifs ? 'scale-110' : 'group-hover:rotate-[15deg]'}`}>notifications</span>
              {unread > 0 && !showNotifs && (
                <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse shadow-sm"></span>
              )}
            </button>
            {/* ... rest of notification dropdown ... */}

            {showNotifs && (
              <div className="absolute right-[-40px] top-14 w-[400px] bg-white border border-slate-200 rounded-3xl shadow-2xl z-50 overflow-hidden animate-in slide-in-from-top-4 duration-200 origin-top-right">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                   <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">System Alerts</h3>
                   <span className="text-[10px] font-black text-sky-600 bg-sky-100 px-2.5 py-1 rounded-lg">{unread} NEW</span>
                </div>
                
                <div className="max-h-[380px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                  {notifications.length === 0 ? (
                    <div className="p-12 text-center opacity-30">
                      <span className="material-symbols-outlined text-4xl mb-2">notifications_off</span>
                      <p className="text-[10px] font-black uppercase tracking-widest">Channel Silent</p>
                    </div>
                  ) : (
                    notifications.map((n, i) => (
                      <div key={i} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-all cursor-pointer group">
                        <div className="flex gap-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 flex-shrink-0 flex items-center justify-center text-slate-400 group-hover:bg-white transition-colors border border-transparent group-hover:border-slate-100">
                             <span className="material-symbols-outlined text-[18px]">info</span>
                          </div>
                          <div className="flex-1 min-w-0 pt-0.5">
                             <div className="flex justify-between items-center mb-1">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{relativeTime(n.created_at)}</span>
                                {!n.is_read && <span className="w-1.5 h-1.5 bg-sky-500 rounded-full"></span>}
                             </div>
                             <p className="text-xs font-bold text-slate-600 leading-relaxed truncate group-hover:text-slate-900 group-hover:whitespace-normal transition-all">{n.message}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
                  <Link to="/notifications" onClick={() => setShowNotifs(false)} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-sky-600 transition-colors">Audit Historical Logs</Link>
                </div>
              </div>
            )}
          </div>

          {/* User Console */}
          <div ref={profileRef} className="relative">
            <button 
               onClick={() => { setShowProfile(v => !v); setShowNotifs(false); }}
               className={`flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-2xl transition-all border ${showProfile ? 'bg-slate-900 border-slate-900 shadow-xl' : 'bg-slate-100 border-transparent hover:border-slate-200'}`}
            >
               <div className="w-8 h-8 rounded-xl bg-sky-500 text-white flex items-center justify-center font-black text-xs shadow-lg">
                 {initials}
               </div>
               <span className={`material-symbols-outlined text-[18px] transition-transform duration-300 ${showProfile ? 'rotate-180 text-white' : 'text-slate-400'}`}>expand_more</span>
            </button>

            {showProfile && (
              <div className="absolute right-0 top-14 w-64 bg-white border border-slate-200 rounded-3xl shadow-2xl z-50 overflow-hidden animate-in slide-in-from-top-4 duration-200 origin-top-right p-1.5">
                <div className="p-4 bg-slate-900 rounded-2xl mb-1 flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center font-black text-sm shadow-inner">
                      {initials}
                   </div>
                   <div className="min-w-0">
                      <p className="font-black text-white text-xs truncate uppercase tracking-tighter">{user?.name}</p>
                      <p className="text-[9px] font-bold text-sky-400 uppercase tracking-widest mt-0.5">{user?.role}</p>
                   </div>
                </div>
                
                <div className="p-1 space-y-0.5">
                  <Link to="/profile" onClick={() => setShowProfile(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-[11px] font-black text-slate-600 hover:bg-slate-50 hover:text-sky-700 rounded-xl transition-all uppercase tracking-widest">
                    <span className="material-symbols-outlined text-[18px]">person</span>
                    Profile
                  </Link>
                  <button onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-2.5 text-[11px] font-black text-red-600 hover:bg-red-50 rounded-xl transition-all w-full text-left uppercase tracking-widest">
                    <span className="material-symbols-outlined text-[18px]">logout</span>
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
