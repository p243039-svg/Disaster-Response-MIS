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
    <header className="bg-slate-950/90 backdrop-blur-3xl border-b border-white/5 sticky top-0 z-40 w-full px-6 py-2 transition-all duration-300">
      <div className="max-w-[1920px] mx-auto flex justify-between items-center h-10 gap-8">
        
        {/* Left: Mobile Menu & Dynamic Portal Title */}
        <div className="flex items-center gap-6 min-w-[240px] pl-4">
          <button className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all active:scale-90">
             <span className="material-symbols-outlined text-[20px]">menu</span>
          </button>
          <div className="hidden lg:flex flex-col">
             <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 leading-none mb-1.5 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(14,165,233,0.5)]"></span>
                {user?.role === 'Admin' ? 'Command Headquarters' :
                 user?.role === 'FieldOfficer' ? 'Field Operations' :
                 user?.role === 'WarehouseManager' ? 'Logistics Hub' :
                 user?.role === 'FinanceOfficer' ? 'Economic Division' : 'Operational Node'}
             </p>
             <p className="text-[15px] font-black text-slate-900 leading-none tracking-tight">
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
                    placeholder="Search System..." 
                    className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-12 pr-24 text-[13px] font-bold text-white placeholder-slate-500 placeholder:text-center outline-none focus:bg-white/10 focus:border-white/20 focus:ring-[6px] focus:ring-white/5 transition-all shadow-inner"
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <kbd className="hidden sm:inline-block px-2 py-0.5 text-[9px] font-black text-slate-400 bg-white/5 border border-white/10 rounded-md shadow-sm tracking-tighter">⌘ K</kbd>
                </div>
            </div>

            {/* Search Results Dropdown */}
            {showResults && (
                <div className="absolute top-12 left-0 right-0 bg-slate-900 border border-white/10 rounded-[20px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="max-h-[400px] overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-white/10">
                        {searchResults.length > 0 ? (
                            <div className="space-y-1">
                                {Array.from(new Set(searchResults.map(r => r.type))).map(type => (
                                    <div key={type} className="mb-2">
                                        <div className="flex items-center gap-3 px-3 py-1">
                                            <span className="h-px flex-1 bg-white/5"></span>
                                            <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.25em]">{type}s</h4>
                                            <span className="h-px flex-1 bg-white/5"></span>
                                        </div>
                                        <div className="space-y-0.5">
                                            {searchResults.filter(r => r.type === type).map(result => (
                                                <button
                                                    key={`${result.type}-${result.id}`}
                                                    onClick={() => handleResultClick(result.link)}
                                                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-all text-left group active:scale-[0.98]"
                                                >
                                                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-400 group-hover:bg-white group-hover:text-black transition-all border border-white/5 group-hover:border-white/10 shadow-sm">
                                                        <span className="material-symbols-outlined text-[18px]">
                                                            {result.type === 'User' ? 'person' : 
                                                             result.type === 'Resource' ? 'inventory_2' : 
                                                             result.type === 'Incident' ? 'warning' : 
                                                             result.type === 'Warehouse' ? 'warehouse' : 'info'}
                                                        </span>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-[13px] font-black text-white truncate group-hover:text-white transition-colors">{result.title}</p>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight truncate">{result.subtitle}</p>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-8 text-center">
                                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-dashed border-white/10">
                                    <span className="material-symbols-outlined text-[24px] text-slate-400">search_off</span>
                                </div>
                                <p className="text-sm font-black text-white tracking-tight">No Results</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4 min-w-[240px] justify-end">
          
          {/* Status Badge */}
          <div className="hidden xl:flex items-center gap-3 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full backdrop-blur-md">
             <div className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></span>
             </div>
             <span className="text-[9px] font-black uppercase tracking-[0.15em] text-emerald-400">Live Secure</span>
          </div>

          <div className="h-6 w-px bg-white/10 hidden md:block mx-1"></div>

          {/* Notification Center */}
          <div ref={notifRef} className="relative">
            <button 
               onClick={handleNotifOpen} 
               className={`relative w-9 h-9 rounded-xl transition-all flex items-center justify-center group active:scale-90 border ${showNotifs ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_15px_rgba(37,99,235,0.4)]' : 'bg-white/5 text-slate-300 hover:bg-white/10 border-white/10 hover:border-white/20'}`}
            >
              <span className={`material-symbols-outlined text-[20px] transition-transform duration-300 ${showNotifs ? 'scale-110' : 'group-hover:rotate-[15deg]'}`}>notifications</span>
              {unread > 0 && !showNotifs && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-900 animate-pulse shadow-[0_0_5px_rgba(239,68,68,0.5)]"></span>
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-[-40px] top-12 w-[350px] bg-[#0f172a] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in slide-in-from-top-4 duration-200 origin-top-right">
                <div className="p-4 border-b border-white/5 flex justify-between items-center bg-blue-600">
                   <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Live Alerts</h3>
                   <span className="text-[9px] font-black text-blue-100 bg-black/20 px-2 py-0.5 rounded-lg">{unread} NEW</span>
                </div>
                
                <div className="max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent bg-slate-900/50">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center opacity-30">
                      <span className="material-symbols-outlined text-3xl mb-2 text-white">notifications_off</span>
                      <p className="text-[9px] font-black uppercase tracking-widest text-white">Channel Silent</p>
                    </div>
                  ) : (
                    notifications.map((n, i) => (
                      <div key={i} className="p-3 border-b border-white/5 hover:bg-white/5 transition-all cursor-pointer group">
                        <div className="flex gap-3">
                          <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex-shrink-0 flex items-center justify-center text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all border border-blue-500/20 group-hover:border-blue-400">
                             <span className="material-symbols-outlined text-[16px]">info</span>
                          </div>
                          <div className="flex-1 min-w-0 pt-0.5">
                             <div className="flex justify-between items-center mb-1">
                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{relativeTime(n.created_at)}</span>
                                {!n.is_read && <span className="w-1.5 h-1.5 bg-blue-500 rounded-full shadow-[0_0_5px_rgba(59,130,246,0.5)]"></span>}
                             </div>
                             <p className="text-[11px] font-bold text-slate-300 leading-relaxed truncate group-hover:text-white transition-all">{n.message}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Console */}
          <div ref={profileRef} className="relative">
            <button 
               onClick={() => { setShowProfile(v => !v); setShowNotifs(false); }}
               className={`flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl transition-all border shadow-lg ${showProfile ? 'bg-blue-600 border-blue-400 text-white' : 'bg-white/5 border-white/10 hover:border-white/20 text-slate-300'}`}
            >
               <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-[10px] shadow-inner ${showProfile ? 'bg-white text-blue-600' : 'bg-blue-600 text-white'}`}>
                 {initials}
               </div>
               <span className={`material-symbols-outlined text-[16px] transition-transform duration-300 ${showProfile ? 'rotate-180' : ''}`}>expand_more</span>
            </button>
                
            {showProfile && (
              <div className="absolute right-0 top-12 w-56 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in slide-in-from-top-4 duration-200 origin-top-right p-1">
                <div className="p-3 bg-white/5 rounded-xl mb-1 flex items-center gap-3">
                   <div className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center font-black text-xs shadow-inner">
                      {initials}
                   </div>
                   <div className="min-w-0">
                      <p className="font-black text-white text-[11px] truncate uppercase tracking-tighter">{user?.name}</p>
                      <p className="text-[8px] font-bold text-blue-400 uppercase tracking-widest mt-0.5">{user?.role}</p>
                   </div>
                </div>
                
                <div className="p-1 space-y-0.5">
                  <Link to="/profile" onClick={() => setShowProfile(false)}
                    className="flex items-center gap-3 px-4 py-2 text-[11px] font-black text-blue-100 hover:bg-white/5 hover:text-blue-400 rounded-xl transition-all uppercase tracking-widest">
                    <span className="material-symbols-outlined text-[18px]">person</span>
                    Profile
                  </Link>
                  <button onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-2 text-[11px] font-black text-red-400 hover:bg-red-500/10 rounded-xl transition-all w-full text-left uppercase tracking-widest">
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
