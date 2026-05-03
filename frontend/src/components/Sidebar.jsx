import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const menuItems = [
    // Field Officer
    { name: 'Field Dashboard', path: '/field/dashboard', icon: 'dashboard', roles: ['FieldOfficer'] },
    { name: 'My Assignments', path: '/field/assignments', icon: 'assignment', roles: ['FieldOfficer'] },
    { name: 'Request Resource', path: '/field/request-resource', icon: 'inventory', roles: ['FieldOfficer'] },
    { name: 'Team Status', path: '/field/team', icon: 'group', roles: ['FieldOfficer'] },
    { name: 'Activity Log', path: '/field/log', icon: 'history', roles: ['FieldOfficer'] },

    // Finance Officer
    { name: 'Finance Dashboard', path: '/finance/dashboard', icon: 'account_balance', roles: ['FinanceOfficer'] },
    { name: 'Donations', path: '/finance/donations', icon: 'volunteer_activism', roles: ['FinanceOfficer'] },
    { name: 'Expenses', path: '/finance/expenses', icon: 'receipt_long', roles: ['FinanceOfficer'] },
    { name: 'Budget by Event', path: '/finance/budget', icon: 'pie_chart', roles: ['FinanceOfficer'] },
    { name: 'Audit Trail', path: '/finance/audit', icon: 'history_edu', roles: ['FinanceOfficer'] },
    { name: 'My Approvals', path: '/finance/approvals', icon: 'gavel', roles: ['FinanceOfficer'] },

    // Public/Shared
    // Citizen
    { name: 'Dashboard', path: '/citizen/dashboard', icon: 'dashboard', roles: ['Citizen'] },
    { name: 'My Reports', path: '/citizen/my-reports', icon: 'history', roles: ['Citizen'] },
    { name: 'Submit Report', path: '/citizen/report', icon: 'add_alert', roles: ['Citizen'] },

    // Emergency Operations
    { name: 'Operator Center', path: '/operator/dashboard', icon: 'emergency_home', roles: ['Admin', 'EmergencyOperator'] },
    { name: 'Field Teams', path: '/teams', icon: 'settings_input_antenna', roles: ['Admin', 'EmergencyOperator', 'FieldOfficer'] },
    { name: 'Hospital Status', path: '/hospital', icon: 'local_hospital', roles: ['Admin', 'EmergencyOperator'] },

    // Warehouse Manager
    { name: 'Warehouse Dashboard', path: '/warehouse/dashboard', icon: 'dashboard', roles: ['WarehouseManager'] },
    { name: 'Allocation Requests', path: '/warehouse/requests', icon: 'assignment_turned_in', roles: ['WarehouseManager'] },
    { name: 'Dispatched Tracker', path: '/warehouse/tracking', icon: 'local_shipping', roles: ['WarehouseManager'] },
    { name: 'Procurement', path: '/warehouse/procurement', icon: 'shopping_cart', roles: ['WarehouseManager'] },
    
    // Logistics & Finance
    { name: 'Finance Dashboard', path: '/finance/dashboard', icon: 'account_balance', roles: ['Admin'] },
    { name: 'Donations', path: '/finance/donations', icon: 'volunteer_activism', roles: ['Admin'] },
    { name: 'Expenses', path: '/finance/expenses', icon: 'receipt_long', roles: ['Admin'] },
    { name: 'Budget by Event', path: '/finance/budget', icon: 'pie_chart', roles: ['Admin'] },
    { name: 'Finance Audit', path: '/finance/audit', icon: 'history_edu', roles: ['Admin'] },
    { name: 'Deploy Approvals', path: '/operator/approvals', icon: 'fact_check', roles: ['Admin', 'EmergencyOperator'] },
    { name: 'System Approvals', path: '/approvals', icon: 'rule', roles: ['Admin', 'WarehouseManager', 'FinanceOfficer'] },
    
    // Analytics & Admin
    { name: 'System Reports', path: '/reports', icon: 'analytics', roles: ['Admin', 'EmergencyOperator', 'WarehouseManager', 'FinanceOfficer'] },
    { name: 'Strategic Analytics', path: '/admin/analytics', icon: 'insights', roles: ['Admin'] },
    { name: 'User Management', path: '/admin/users', icon: 'manage_accounts', roles: ['Admin'] },
    { name: 'Permissions', path: '/admin/permissions', icon: 'shield_person', roles: ['Admin'] },
    { name: 'System Audit', path: '/admin/audit', icon: 'receipt_long', roles: ['Admin'] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(user?.role));

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'DA';

  return (
    <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-screen w-[280px] bg-slate-950 border-r border-slate-800 z-50 py-6 font-sans shadow-2xl transition-all duration-300 overflow-hidden">
      
      {/* Brand / Logo Area */}
      <div className="px-6 mb-8 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center shadow-lg shadow-sky-500/30">
           <span className="material-symbols-outlined text-white text-[20px]">stream</span>
        </div>
        <span className="text-white font-black tracking-tight text-lg uppercase">Nexus<span className="text-sky-500">MIS</span></span>
      </div>

      {/* Profile Header */}
      <div className="px-6 pb-6 mb-4">
        <div className="flex items-center gap-4 bg-slate-900/50 p-3 rounded-2xl border border-slate-800/50">
          <div className="w-10 h-10 rounded-full bg-sky-900 text-sky-300 flex items-center justify-center font-black text-sm shadow-inner ring-2 ring-sky-500/20">
            {initials}
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-sm font-bold text-slate-200 truncate">{user?.name || 'Dispatcher'}</span>
            <div className="flex items-center gap-1.5 mt-0.5">
               <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
               <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest truncate">{user?.role}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="px-4 mb-2">
         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2 mb-2">Main Menu</p>
      </div>
      
      <nav className="flex-1 overflow-y-auto px-4 space-y-1 overscroll-contain pb-6 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        {filteredItems.map((item) => {
          const isActive = location.pathname === item.path || 
                          (item.path === '/' && (
                            (user?.role === 'FinanceOfficer' && location.pathname === '/finance/dashboard') ||
                            (user?.role === 'WarehouseManager' && location.pathname === '/warehouse/dashboard') ||
                            (user?.role === 'FieldOfficer' && location.pathname === '/field/dashboard') ||
                            (user?.role === 'Citizen' && location.pathname === '/citizen/dashboard') ||
                            (user?.role === 'EmergencyOperator' && location.pathname === '/operator/dashboard') ||
                            (user?.role === 'Admin' && location.pathname === '/admin/dashboard')
                          ));
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-4 py-3 gap-3 transition-all duration-300 rounded-xl group relative overflow-hidden ${
                isActive
                  ? 'bg-sky-600/10 text-sky-400 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {isActive && (
                 <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-sky-500 rounded-r-full shadow-[0_0_10px_rgba(14,165,233,0.5)]"></div>
              )}
              <span className={`material-symbols-outlined text-[20px] transition-transform duration-300 group-hover:scale-110 ${isActive ? 'fill-1' : ''}`} 
                    style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
                {item.icon}
              </span>
              <span className="text-xs font-semibold tracking-wide">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="px-4 pt-4 mt-auto">
         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2 mb-2">Preferences</p>
        
        {/* Profile */}
        <Link to="/profile"
          className={`flex items-center px-4 py-3 gap-3 transition-all duration-300 rounded-xl group relative ${
            location.pathname === '/profile'
              ? 'bg-sky-600/10 text-sky-400 font-bold'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}>
          {location.pathname === '/profile' && (
             <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-sky-500 rounded-r-full shadow-[0_0_10px_rgba(14,165,233,0.5)]"></div>
          )}
          <span className={`material-symbols-outlined text-[20px] group-hover:rotate-12 transition-transform duration-300 ${location.pathname === '/profile' ? 'fill-1' : ''}`}>manage_accounts</span>
          <span className="text-xs font-semibold tracking-wide">My Profile</span>
        </Link>

        {/* Sign Out */}
        <button
          onClick={logout}
          className="mt-1 flex items-center px-4 py-3 gap-3 text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-300 w-full rounded-xl group"
        >
          <span className="material-symbols-outlined text-[20px] group-hover:-translate-x-1 transition-transform duration-300">logout</span>
          <span className="text-xs font-semibold tracking-wide">Secure Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
