import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';

import PublicReport from './pages/PublicReport';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/Admin/AdminDashboard';
import CitizenDashboard from './pages/Citizen/CitizenDashboard';
import MyReports from './pages/Citizen/MyReports';
import SubmitReport from './pages/Citizen/SubmitReport';
import EmergencyDashboard from './pages/Emergency/EmergencyDashboard';
import UserManagement from './pages/Admin/UserManagement';
import InventoryList from './pages/Warehouse/InventoryList';
import ApprovalDashboard from './pages/Approvals/ApprovalDashboard';
import RescueTeamList from './pages/Rescue/RescueTeamList';
import HospitalDashboard from './pages/Hospitals/HospitalDashboard';
import IncidentManagement from './pages/Emergency/IncidentManagement';
import DeploymentApprovals from './pages/Emergency/DeploymentApprovals';
import AnalyticalReports from './pages/Reports/AnalyticalReports';
import FinanceDashboard from './pages/Finance/FinanceDashboard';
import DonationsTracker from './pages/Finance/DonationsTracker';
import ExpensesTracker from './pages/Finance/ExpensesTracker';
import BudgetPerEvent from './pages/Finance/BudgetPerEvent';
import FinancialAuditTrail from './pages/Finance/FinancialAuditTrail';
import FinanceApprovals from './pages/Finance/FinanceApprovals';
import ProfilePage from './pages/Profile';
import AuditLog from './pages/Admin/AuditLog';
import PermissionMatrix from './pages/Admin/PermissionMatrix';
import Analytics from './pages/Admin/Analytics';
import Notifications from './pages/Notifications';

// Field Officer
import FieldDashboard from './pages/Field/FieldDashboard';
import MyAssignments from './pages/Field/MyAssignments';
import ResourceRequest from './pages/Field/ResourceRequest';
import TeamStatus from './pages/Field/TeamStatus';
import ActivityLog from './pages/Field/ActivityLog';

// Warehouse Manager
import WarehouseDashboard from './pages/Warehouse/WarehouseDashboard';
import AllocationRequests from './pages/Warehouse/AllocationRequests';
import InventoryDashboard from './pages/Warehouse/InventoryDashboard';
import DispatchedTracker from './pages/Warehouse/DispatchedTracker';
import ProcurementForm from './pages/Warehouse/ProcurementForm';

const AppLayout = ({ children }) => (
  <div className="bg-[#07090e] min-h-screen flex text-white">
    <Sidebar />
    <div className="main-content flex flex-col min-h-screen flex-1 lg:ml-72 transition-all duration-300 overflow-x-hidden">
      <Navbar />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        {children}
      </main>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/report" element={<PublicReport />} />

          {/* Default Route handles landing and role-based redirect if already logged in */}
          <Route path="/" element={
            <ProtectedRoute>
              <AppLayout>
                <Dashboard />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/notifications" element={
            <ProtectedRoute>
              <AppLayout>
                <Notifications />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/citizen/dashboard" element={
            <ProtectedRoute roles={['Citizen']}>
              <AppLayout>
                <CitizenDashboard />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/citizen/my-reports" element={
            <ProtectedRoute roles={['Citizen']}>
              <AppLayout>
                <MyReports />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/citizen/report" element={
            <ProtectedRoute roles={['Citizen']}>
              <AppLayout>
                <SubmitReport />
              </AppLayout>
            </ProtectedRoute>
          } />

          {/* Operator Routes */}
          <Route path="/operator/dashboard" element={
            <ProtectedRoute roles={['Admin', 'EmergencyOperator']}>
              <AppLayout>
                <EmergencyDashboard />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/operator/incidents" element={
            <ProtectedRoute roles={['Admin', 'EmergencyOperator']}>
              <AppLayout>
                <IncidentManagement />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/operator/hospitals" element={
            <ProtectedRoute roles={['Admin', 'EmergencyOperator']}>
              <AppLayout>
                <HospitalDashboard />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/operator/approvals" element={
            <ProtectedRoute roles={['Admin', 'EmergencyOperator']}>
              <AppLayout>
                <DeploymentApprovals />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/emergency" element={
            <ProtectedRoute roles={['Admin', 'EmergencyOperator']}>
              <AppLayout>
                <EmergencyDashboard />
              </AppLayout>
            </ProtectedRoute>
          } />

          {/* Field Officer Routes */}
          <Route path="/field/dashboard" element={<ProtectedRoute roles={['Admin', 'FieldOfficer']}><AppLayout><FieldDashboard /></AppLayout></ProtectedRoute>} />
          <Route path="/field/assignments" element={<ProtectedRoute roles={['Admin', 'FieldOfficer']}><AppLayout><MyAssignments /></AppLayout></ProtectedRoute>} />
          <Route path="/field/request-resource" element={<ProtectedRoute roles={['Admin', 'FieldOfficer']}><AppLayout><ResourceRequest /></AppLayout></ProtectedRoute>} />
          <Route path="/field/team" element={<ProtectedRoute roles={['Admin', 'FieldOfficer']}><AppLayout><TeamStatus /></AppLayout></ProtectedRoute>} />
          <Route path="/field/log" element={<ProtectedRoute roles={['Admin', 'FieldOfficer']}><AppLayout><ActivityLog /></AppLayout></ProtectedRoute>} />

          {/* Warehouse Manager Routes */}
          <Route path="/warehouse/dashboard" element={<ProtectedRoute roles={['Admin', 'WarehouseManager']}><AppLayout><WarehouseDashboard /></AppLayout></ProtectedRoute>} />
          <Route path="/warehouse/requests" element={<ProtectedRoute roles={['Admin', 'WarehouseManager']}><AppLayout><AllocationRequests /></AppLayout></ProtectedRoute>} />
          <Route path="/warehouse/inventory" element={<ProtectedRoute roles={['Admin', 'WarehouseManager']}><AppLayout><WarehouseDashboard /></AppLayout></ProtectedRoute>} />
          <Route path="/warehouse/tracking" element={<ProtectedRoute roles={['Admin', 'WarehouseManager']}><AppLayout><DispatchedTracker /></AppLayout></ProtectedRoute>} />
          <Route path="/warehouse/procurement" element={<ProtectedRoute roles={['Admin', 'WarehouseManager']}><AppLayout><ProcurementForm /></AppLayout></ProtectedRoute>} />

          {/* Rest of Protected Routes */}
          <Route path="/warehouse" element={
            <ProtectedRoute roles={['Admin', 'WarehouseManager']}>
              <AppLayout>
                <InventoryList />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/approvals" element={
            <ProtectedRoute roles={['Admin', 'EmergencyOperator', 'WarehouseManager', 'FinanceOfficer']}>
              <AppLayout>
                <ApprovalDashboard />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/teams" element={
            <ProtectedRoute roles={['Admin', 'EmergencyOperator', 'FieldOfficer']}>
              <AppLayout>
                <RescueTeamList />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/hospital" element={
            <ProtectedRoute roles={['Admin', 'EmergencyOperator']}>
              <AppLayout>
                <HospitalDashboard />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/reports" element={
            <ProtectedRoute roles={['Admin', 'EmergencyOperator', 'WarehouseManager', 'FinanceOfficer']}>
              <AppLayout>
                <AnalyticalReports />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/finance" element={<ProtectedRoute roles={['Admin', 'FinanceOfficer']}><AppLayout><FinanceDashboard /></AppLayout></ProtectedRoute>} />
          <Route path="/finance/dashboard" element={<ProtectedRoute roles={['Admin', 'FinanceOfficer']}><AppLayout><FinanceDashboard /></AppLayout></ProtectedRoute>} />
          <Route path="/finance/donations" element={<ProtectedRoute roles={['Admin', 'FinanceOfficer']}><AppLayout><DonationsTracker /></AppLayout></ProtectedRoute>} />
          <Route path="/finance/expenses" element={<ProtectedRoute roles={['Admin', 'FinanceOfficer']}><AppLayout><ExpensesTracker /></AppLayout></ProtectedRoute>} />
          <Route path="/finance/budget" element={<ProtectedRoute roles={['Admin', 'FinanceOfficer']}><AppLayout><BudgetPerEvent /></AppLayout></ProtectedRoute>} />
          <Route path="/finance/audit" element={<ProtectedRoute roles={['Admin', 'FinanceOfficer']}><AppLayout><FinancialAuditTrail /></AppLayout></ProtectedRoute>} />
          <Route path="/finance/approvals" element={<ProtectedRoute roles={['Admin', 'FinanceOfficer']}><AppLayout><FinanceApprovals /></AppLayout></ProtectedRoute>} />

          {/* Common: Profile for all roles */}
          <Route path="/profile" element={<ProtectedRoute><AppLayout><ProfilePage /></AppLayout></ProtectedRoute>} />



          {/* Admin Specific Routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute roles={['Admin']}>
              <AppLayout>
                <AdminDashboard />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin/users" element={
            <ProtectedRoute roles={['Admin']}>
              <AppLayout>
                <UserManagement />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin/permissions" element={
            <ProtectedRoute roles={['Admin']}>
              <AppLayout>
                <PermissionMatrix />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin/audit" element={
            <ProtectedRoute roles={['Admin']}>
              <AppLayout>
                <AuditLog />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin/analytics" element={
            <ProtectedRoute roles={['Admin']}>
              <AppLayout>
                <Analytics />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
