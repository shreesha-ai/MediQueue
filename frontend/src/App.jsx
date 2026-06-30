import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { apiService } from './services/api';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import Profile from './pages/Profile';
import { LoadingSpinner } from './components/StatusComponents';

// Auth Context Definition
const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

// Theme Context Definition
const ThemeContext = createContext({
  theme: 'light',
  toggleTheme: () => {}
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const storedTheme = localStorage.getItem('mq_theme');
    if (storedTheme) return storedTheme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('mq_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already logged in (persisted in localStorage)
    const storedUser = localStorage.getItem('mq_current_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    setLoading(true);
    try {
      const data = await apiService.login(username, password);
      setUser(data);
      localStorage.setItem('mq_current_user', JSON.stringify(data));
      return data;
    } finally {
      setLoading(false);
    }
  };

  const adminLogin = async (username, password, otp) => {
    setLoading(true);
    try {
      const data = await apiService.adminLogin(username, password, otp);
      setUser(data);
      localStorage.setItem('mq_current_user', JSON.stringify(data));
      return data;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const response = await apiService.register(userData);
      return response;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('mq_current_user');
    sessionStorage.removeItem('mq_auth_token');
  };

  // 15-minute Inactivity Timeout
  useEffect(() => {
    if (!user) return;

    let timeoutId;
    const INACTIVITY_LIMIT = 15 * 60 * 1000; // 15 minutes

    const resetTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        logout();
        navigate('/login', { state: { message: 'You have been logged out due to inactivity.' } });
      }, INACTIVITY_LIMIT);
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach(e => window.addEventListener(e, resetTimer));

    resetTimer();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      events.forEach(e => window.removeEventListener(e, resetTimer));
    };
  }, [user, navigate]);

  return (
    <AuthContext.Provider value={{ user, loading, login, adminLogin, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Route wrapper that checks for authentication
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner />
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Route wrapper that checks for role authorization
const RoleProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner />
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    // Redirect unauthorized roles to their respective dashboards
    const defaultPaths = {
      Patient: '/patient',
      Doctor: '/doctor',
      Admin: '/admin'
    };
    return <Navigate to={defaultPaths[user.role] || '/'} replace />;
  }

  return children;
};

// Layout Wrapper to inject Sidebar and Navbar conditionally on dashboard screens
const MainLayout = ({ children }) => {
  const { logout, user } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // If we are on public pages, do not render layout decorations
  const isPublicPage = ['/', '/login', '/register', '/hospital-control-panel'].includes(location.pathname);

  if (isPublicPage) {
    return <div className="min-h-screen w-full flex flex-col">{children}</div>;
  }

  return (
    <div className="min-h-screen flex transition-colors duration-300">
      {/* Sidebar Nav */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen md:pl-64">
        {/* Navbar */}
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        
        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in focus:outline-none">
          {children}
        </main>
      </div>
    </div>
  );
};

const AppRoutes = () => {
  const { user } = useAuth();
  
  // Dynamic dashboard route getter for redirection
  const getDashboardRedirect = () => {
    if (!user) return '/';
    if (user.role === 'Patient') return '/patient';
    if (user.role === 'Doctor') return '/doctor';
    if (user.role === 'Admin') return '/admin';
    return '/';
  };

  return (
    <MainLayout>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route 
          path="/login" 
          element={user ? <Navigate to={getDashboardRedirect()} replace /> : <Login />} 
        />
        <Route 
          path="/hospital-control-panel" 
          element={user ? <Navigate to={getDashboardRedirect()} replace /> : <AdminLogin />} 
        />
        <Route 
          path="/register" 
          element={user ? <Navigate to={getDashboardRedirect()} replace /> : <Register />} 
        />

        {/* Patient Only Routes */}
        <Route 
          path="/patient" 
          element={
            <RoleProtectedRoute allowedRoles={['Patient']}>
              <PatientDashboard />
            </RoleProtectedRoute>
          } 
        />

        {/* Doctor Only Routes */}
        <Route 
          path="/doctor" 
          element={
            <RoleProtectedRoute allowedRoles={['Doctor']}>
              <DoctorDashboard />
            </RoleProtectedRoute>
          } 
        />

        {/* Admin Only Routes */}
        <Route 
          path="/admin" 
          element={
            <RoleProtectedRoute allowedRoles={['Admin']}>
              <AdminDashboard />
            </RoleProtectedRoute>
          } 
        />

        {/* Multi-role Protected Routes */}
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/doctors" 
          element={
            <ProtectedRoute>
              <Doctors />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/appointments" 
          element={
            <ProtectedRoute>
              <Appointments />
            </ProtectedRoute>
          } 
        />

        {/* Fallback Catch-all Redirect */}
        <Route path="*" element={<Navigate to={getDashboardRedirect()} replace />} />
      </Routes>
    </MainLayout>
  );
};

export default function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}
