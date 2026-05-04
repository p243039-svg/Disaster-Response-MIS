import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const menuItems = [
    // Primary Dashboards
    { name: 'Field Dashboard', path: '/field/dashboard', icon: 'dashboard', roles: ['FieldOfficer'] },
    { name: 'Admin Dashboard', path: '/admin/dashboard', icon: 'dashboard', roles: ['Admin'] },
    
    // Command & Emergency
    { name: 'Operator Center', path: '/operator/dashboard', icon: 'emergency_home', roles: ['Admin', 'EmergencyOperator'] },
    { name: 'Field Teams', path: '/teams', icon: 'settings_input_antenna', roles: ['Admin', 'EmergencyOperator', 'FieldOfficer'] },
    { name: 'Hospital Status', path: '/hospital', icon: 'local_hospital', roles: ['Admin', 'EmergencyOperator'] },
    { name: 'Deploy Approvals', path: '/operator/approvals', icon: 'fact_check', roles: ['Admin', 'EmergencyOperator'] },

    // Field Officer Details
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

    // Citizen
    { name: 'Citizen Dashboard', path: '/citizen/dashboard', icon: 'dashboard', roles: ['Citizen'] },
    { name: 'My Reports', path: '/citizen/my-reports', icon: 'history', roles: ['Citizen'] },
    { name: 'Submit Report', path: '/citizen/report', icon: 'add_alert', roles: ['Citizen'] },

    // Warehouse Manager
    { name: 'Warehouse Dashboard', path: '/warehouse/dashboard', icon: 'dashboard', roles: ['WarehouseManager'] },
    { name: 'Allocation Requests', path: '/warehouse/requests', icon: 'assignment_turned_in', roles: ['WarehouseManager'] },
    { name: 'Dispatched Tracker', path: '/warehouse/tracking', icon: 'local_shipping', roles: ['WarehouseManager'] },
    { name: 'Procurement', path: '/warehouse/procurement', icon: 'shopping_cart', roles: ['WarehouseManager'] },
    
    // Logistics & Admin Tools
    { name: 'Strategic Finance', path: '/finance/dashboard', icon: 'account_balance', roles: ['Admin'] },
    { name: 'System Approvals', path: '/approvals', icon: 'rule', roles: ['Admin', 'WarehouseManager', 'FinanceOfficer'] },
    { name: 'System Reports', path: '/reports', icon: 'analytics', roles: ['Admin', 'EmergencyOperator', 'WarehouseManager', 'FinanceOfficer'] },
    { name: 'User Management', path: '/admin/users', icon: 'manage_accounts', roles: ['Admin'] },
    { name: 'Security Matrix', path: '/admin/permissions', icon: 'shield_person', roles: ['Admin'] },
    { name: 'System Audit', path: '/admin/audit', icon: 'receipt_long', roles: ['Admin'] },
  ];

  const filteredMenu = menuItems.filter(item => 
    item.roles.includes(user?.role) || item.roles.includes('All')
  );

  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'AU';

  return (
    <div className="w-72 h-screen bg-[#07090e] border-r border-white/5 flex flex-col fixed left-0 top-0 z-[100] shadow-2xl">
      {/* Brand Section */}
      <div className="p-8 pb-4">
        <div className="flex items-center gap-3 mb-8 group cursor-default">
           <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.3)] group-hover:scale-110 transition-transform duration-300">
             <span className="material-symbols-outlined text-white text-[24px]">shield_with_heart</span>
           </div>
           <div>
             <h1 className="text-sm font-black tracking-tighter text-white uppercase tracking-[0.1em]">Resilience</h1>
             <p className="text-[9px] font-black text-blue-400 tracking-[0.2em] uppercase opacity-70">Tactical MIS</p>
           </div>
        </div>

        {/* User Mini-Profile */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-20 h-20 bg-blue-600 rounded-full blur-[40px] opacity-10 -mr-10 -mt-10"></div>
           <div className="flex items-center gap-3 relative z-10">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center font-black text-white text-xs shadow-lg">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-white truncate">{user?.name}</p>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{user?.role}</p>
              </div>
           </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-8 scrollbar-thin scrollbar-thumb-white/5 scrollbar-track-transparent">
        <div className="space-y-1">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 pl-4 opacity-50">Main Command</p>
          {filteredMenu.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={index}
                to={item.path}
                className={`flex items-center gap-3 px-5 py-3 rounded-xl transition-all duration-300 group ${
                  isActive 
                  ? 'bg-blue-600 text-white shadow-[0_4px_15px_rgba(37,99,235,0.4)]' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className={`material-symbols-outlined text-[20px] transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                  {item.icon}
                </span>
                <span className="text-[11px] font-black uppercase tracking-widest">
                  {item.name}
                </span>
                {isActive && (
                   <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
                )}
              </NavLink>
            );
          })}

          <div className="pt-8 mt-4 border-t border-white/5 space-y-1">
             <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 pl-4 opacity-50">Account Actions</p>
             <NavLink
               to="/profile"
               className={({ isActive }) => `flex items-center gap-3 px-5 py-3 rounded-xl transition-all duration-300 group ${isActive ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
             >
               <span className="material-symbols-outlined text-[20px]">person_outline</span>
               <span className="text-[11px] font-black uppercase tracking-widest">My Profile</span>
             </NavLink>
             <button
               onClick={() => { if(window.confirm('Terminate current session?')) logout(); }}
               className="w-full flex items-center gap-3 px-5 py-3 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-300 group"
             >
               <span className="material-symbols-outlined text-[20px] group-hover:rotate-12 transition-transform">logout</span>
               <span className="text-[11px] font-black uppercase tracking-widest">Secure Logout</span>
             </button>
          </div>
        </div>
      </div>

      {/* System Footer */}
      <div className="p-6 border-t border-white/5 bg-black/20">
         <div className="flex items-center justify-between text-[9px] font-black text-slate-500 uppercase tracking-widest">
            <span>v4.0.2 Stable</span>
            <div className="flex items-center gap-1.5">
               <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
               <span className="text-emerald-500">System Online</span>
            </div>
         </div>
      </div>
    </div>
  );
};

export default Sidebar;
