import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import PrivateRoute from './PrivateRoute';
import LoginPage from './pages/auth/LoginPage';
import SetupPasswordPage from './pages/auth/SetupPasswordPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import WeeklyRegistrationPage from './pages/registration/WeeklyRegistrationPage';
import ApprovalPage from './pages/registration/ApprovalPage';
import AttendancePage from './pages/attendance/AttendancePage';
import EmployeeListPage from './pages/employees/EmployeeListPage';
import ShiftListPage from './pages/shifts/ShiftListPage';
import StageListPage from './pages/stages/StageListPage';
import ReportPage from './pages/reports/ReportPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/setup-password" element={<SetupPasswordPage />} />
        
        {/* Protected Routes */}
        <Route element={<PrivateRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            
            {/* Roles guarded individually inside the real views or by checking here, simplified for MVP */}
            <Route path="/dang-ky-ca" element={<WeeklyRegistrationPage />} />
            <Route path="/duyet-ca" element={<ApprovalPage />} />
            <Route path="/diem-danh" element={<AttendancePage />} />
            <Route path="/qlnv" element={<EmployeeListPage />} />
            <Route path="/shifts" element={<ShiftListPage />} />
            <Route path="/stages" element={<StageListPage />} />
            <Route path="/reports" element={<ReportPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
