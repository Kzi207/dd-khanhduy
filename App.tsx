
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, Link, useNavigate, Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, BookOpen, LogOut, Menu, X, BarChart3, Settings as SettingsIcon, Globe, QrCode, Award, Home, Repeat, Search, Calendar, Calculator, FileText } from 'lucide-react';
import { isLoggedIn, logout, getCurrentUser } from './services/storage';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ClassManagement from './pages/ClassManagement';
import ActivityManager from './pages/ActivityManager';
import AttendanceScanner from './pages/AttendanceScanner';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import GuestView from './pages/GuestView';
import QuickScan from './pages/QuickScan';
import DRLManager from './pages/DRLManager';
import DRLForm from './pages/DRLForm';
import GradingPeriods from './pages/GradingPeriods';
import GPAManager from './pages/GPAManager';
import DRLStatistics from './pages/DRLStatistics';
import { BackupHome, BackupLocal, BackupCloud, BackupRestore } from './pages/backup';

const PrivateRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  return isLoggedIn() ? children : <Navigate to="/login" />;
};

const Sidebar: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = getCurrentUser();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isAdmin = currentUser?.role === 'admin';
  const isStudent = currentUser?.role === 'student';
  
  // Determine System Mode
  const isDRLMode = location.pathname.startsWith('/drl');
  const isGPAMode = location.pathname.startsWith('/gpa');

  // --- MENU CONFIGURATION ---
  let menuItems: any[] = [];
  let systemName = "Hệ thống Điểm Danh";
  let themeColor = "blue"; // Default theme

  if (isDRLMode) {
      // === MODE: ĐIỂM RÈN LUYỆN (INDIGO) ===
      systemName = "Hệ thống DRL";
      themeColor = "indigo";

      menuItems = [
          { path: '/drl', icon: Award, label: 'Chấm Điểm Rèn Luyện' },
      ];

      // Thêm Menu Quản lý cho Admin/BCH/Lớp trưởng
      if (['admin', 'monitor', 'bch', 'doankhoa'].includes(currentUser?.role || '')) {
           menuItems.push({ path: '/drl/statistics', icon: FileText, label: 'Thống Kê ĐRL' });
           menuItems.push({ path: '/drl/classes', icon: Users, label: 'Quản lý Lớp & SV' });
      }
      
      // Thêm Menu Quản lý Đợt chấm cho Admin
      if (currentUser?.role === 'admin') {
           menuItems.push({ path: '/drl/periods', icon: Calendar, label: 'Quản lý Đợt chấm' });
      }

      // Settings luôn ở cuối
      menuItems.push({ path: '/drl/settings', icon: SettingsIcon, label: 'Cài Đặt / Cá nhân' });

  } else if (isGPAMode) {
      // === MODE: QUẢN LÝ ĐÀO TẠO (GREEN) ===
      systemName = "Quản lý Đào tạo";
      themeColor = "green";

      menuItems = [
          { path: '/gpa', icon: Calculator, label: 'Tính điểm GPA' },
      ];

      if (isAdmin) {
          // Sử dụng các route con bắt đầu bằng /gpa để giữ ngữ cảnh
          menuItems.push({ path: '/gpa/periods', icon: Calendar, label: 'Quản lý Học kỳ' }); 
          menuItems.push({ path: '/gpa/classes', icon: Users, label: 'Quản lý Lớp & SV' });
          
          menuItems.push({ path: '/gpa/settings', icon: SettingsIcon, label: 'Cài Đặt Hệ Thống' });
      }

  } else {
      // === MODE: ĐIỂM DANH (BLUE - DEFAULT) ===
      systemName = "Hệ thống Điểm Danh";
      themeColor = "blue";

      if (['admin', 'monitor', 'doankhoa'].includes(currentUser?.role || '')) {
          menuItems = [
              { path: '/dashboard', icon: LayoutDashboard, label: 'Tổng Quan' },
              { path: '/classes', icon: Users, label: 'Lớp Học & SV' },
              { path: '/activities', icon: BookOpen, label: 'Học Phần & Điểm Danh' }, 
              { path: '/scan', icon: QrCode, label: 'Quét Nhanh' },
              { path: '/reports', icon: BarChart3, label: 'Báo Cáo Thống Kê' },
          ];
      } else if (currentUser?.role === 'student') {
          // Menu cho Sinh viên
          menuItems = [
              { path: '/public', icon: Search, label: 'Tra cứu Điểm danh' },
              { path: '/settings', icon: SettingsIcon, label: 'Cài đặt Tài khoản' },
          ];
      }
      if (!isStudent) {
        menuItems.push({ path: '/settings', icon: SettingsIcon, label: 'Cài Đặt / Cá nhân' });
      }
  }

  // Dynamic Theme Classes
  const bgSoft = `bg-${themeColor}-50`;
  const textDark = `text-${themeColor}-900`;
  const textPrimary = `text-${themeColor}-700`;
  const textIcon = `text-${themeColor}-600`;
  const borderSoft = `border-${themeColor}-100`;
  const tagBg = `bg-${themeColor}-100`;

  const overlayClass = isOpen ? "fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden" : "hidden";
  const sidebarClass = `fixed top-0 left-0 h-full w-64 bg-white shadow-xl z-30 transform transition-transform duration-300 md:translate-x-0 md:static md:shadow-none ${isOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col font-[Segoe UI,Arial,sans-serif]`;

  return (
    <>
      <div className="hidden">{/* Preload */}</div>
      <div className={overlayClass} onClick={onClose}></div>
      <div className={sidebarClass}>
        {/* BRAND HEADER */}
        <div className="flex flex-col items-center px-4 py-6 border-b border-gray-100 shrink-0 bg-white text-center relative">
           <button onClick={onClose} className="md:hidden text-gray-400 hover:text-gray-600 absolute top-4 right-4"><X /></button>
           <div className="mb-4">
             <img src="./logo_khoaktck_ctut.png" alt="Logo" className="w-[56px] h-[56px] object-contain mx-auto" />
           </div>
           <div className="w-full">
             <div className="font-bold text-[#1e3a8a] text-[10px] uppercase mb-0.5">TRƯỜNG ĐẠI HỌC</div>
             <div className="font-black text-[#1e3a8a] text-[12px] uppercase leading-tight mb-2">KỸ THUẬT – CÔNG NGHỆ CẦN THƠ</div>
             
             <div className="w-12 h-[2px] bg-blue-600 mx-auto mb-2"></div>
             
             <div className="font-black text-blue-700 text-[11px] uppercase tracking-wide">KHOA KỸ THUẬT CƠ KHÍ</div>
           </div>
           <div className={`mt-4 px-3 py-1 rounded-full text-[10px] font-bold uppercase w-fit tracking-wide ${tagBg} ${textPrimary}`}>
               {systemName}
           </div>
        </div>
        
        {/* USER INFO */}
        <div className={`px-4 py-3 border-b ${bgSoft} ${borderSoft}`}>
             <div className={`text-xs font-bold uppercase tracking-wide ${textIcon}`}>Xin chào</div>
             <div className={`text-sm font-bold truncate ${textDark}`}>{currentUser?.name}</div>
             <div className={`text-xs capitalize ${textIcon}`}>{currentUser?.role}</div>
        </div>

        {/* NAVIGATION LINKS */}
        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => { if(window.innerWidth < 768) onClose() }}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${location.pathname === item.path ? `${bgSoft} ${textIcon}` : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <item.icon size={20} />
              {item.label}
            </Link>
          ))}
        </nav>

        {/* FOOTER ACTIONS */}
        <div className="p-4 border-t border-gray-100 shrink-0 space-y-2">
          {/* Nút chuyển hệ thống: Ẩn đối với sinh viên */}
          {!isStudent && (
              <Link 
                to="/"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors border border-gray-200"
                title="Quay về màn hình chọn hệ thống"
              >
                <Repeat size={20} /> Chuyển hệ thống
              </Link>
          )}

          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut size={20} /> Đăng xuất
          </button>
        </div>
      </div>
    </>
  );
};

const Layout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const location = useLocation();
  const isScanner = location.pathname.includes('/attendance/');
  
  const isDRLMode = location.pathname.startsWith('/drl');
  const isGPAMode = location.pathname.startsWith('/gpa');

  let headerColor = "text-blue-700";
  let headerTitle = "Điểm Danh QR";

  if (isDRLMode) {
      headerColor = "text-indigo-700";
      headerTitle = "Điểm Rèn Luyện";
  } else if (isGPAMode) {
      headerColor = "text-green-700";
      headerTitle = "Quản lý Đào tạo";
  }

  if (isScanner) return <>{children || <Outlet />}</>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white h-16 border-b border-gray-100 flex items-center px-4 md:hidden shrink-0">
          <button onClick={() => setIsSidebarOpen(true)} className="text-gray-600">
            <Menu />
          </button>
          <span className={`ml-4 font-bold ${headerColor}`}>
              {headerTitle}
          </span>
        </header>
        <main className="flex-1 overflow-y-auto">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/public" element={<GuestView />} />
        
        {/* BACKUP MANAGER - Tách biệt hoàn toàn với web chính */}
        <Route path="/backup" element={<BackupHome />} />
        <Route path="/backup/local" element={<BackupLocal />} />
        <Route path="/backup/cloud" element={<BackupCloud />} />
        <Route path="/backup/restore" element={<BackupRestore />} />
        
        {/* PUBLIC ACCESS FOR SETTINGS (To allow config before login) */}
        <Route path="/settings" element={<Settings />} />

        <Route path="/attendance/:activityId" element={<AttendanceScanner />} />
        
        {/* Catch-all for protected routes */}
        <Route path="*" element={
          <PrivateRoute>
            <Layout>
              <Routes>
                {/* --- ROUTES HỆ THỐNG DRL --- */}
                <Route path="/drl" element={<DRLManager />} />
                <Route path="/drl/form/:studentId" element={<DRLForm />} />
                <Route path="/drl/statistics" element={<DRLStatistics />} />
                <Route path="/drl/classes" element={<ClassManagement />} />
                <Route path="/drl/periods" element={<GradingPeriods />} />
                <Route path="/drl/settings" element={<Settings />} />
                
                {/* --- ROUTES HỆ THỐNG ĐIỂM DANH --- */}
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/scan" element={<QuickScan />} />
                <Route path="/classes" element={<ClassManagement />} />
                <Route path="/activities" element={<ActivityManager />} />
                <Route path="/reports" element={<Reports />} />
                
                {/* --- ROUTES HỆ THỐNG ĐÀO TẠO (GPA) - ĐỘC LẬP --- */}
                <Route path="/gpa" element={<GPAManager />} /> 
                <Route path="/gpa/classes" element={<ClassManagement />} />
                <Route path="/gpa/periods" element={<GradingPeriods />} />
                <Route path="/gpa/settings" element={<Settings />} />
                
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </Layout>
          </PrivateRoute>
        } />
      </Routes>
    </HashRouter>
  );
};

export default App;
