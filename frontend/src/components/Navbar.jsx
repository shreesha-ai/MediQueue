import React, { useState, useEffect, useCallback } from 'react';
import { useAuth, useTheme } from '../App';
import { LogOut, Menu, User, Bell, Sun, Moon, CheckCircle, ShieldAlert, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const all = await apiService.getNotifications();
      const relevant = all.filter(n => {
        if (user.role === 'Admin') return n.role === 'Admin';
        return n.role === user.role && String(n.userId) === String(user.id);
      });
      setNotifications(relevant);
      setUnreadCount(relevant.filter(n => !n.read).length);
    } catch (err) {
      console.warn('Failed to load notifications', err);
    }
  }, [user]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 7000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  const handleToggleNotifications = async () => {
    const nextState = !showNotifications;
    setShowNotifications(nextState);
    if (nextState && user) {
      try {
        await apiService.markNotificationsAsRead(user.role, user.id);
        loadNotifications();
      } catch (err) {
        console.warn(err);
      }
    }
  };

  const handleClearNotifications = async () => {
    try {
      const all = await apiService.getNotifications();
      const remaining = all.filter(n => {
        if (user.role === 'Admin') return n.role !== 'Admin';
        return !(n.role === user.role && String(n.userId) === String(user.id));
      });
      localStorage.setItem('mq_notifications', JSON.stringify(remaining));
      loadNotifications();
    } catch (err) {
      console.warn(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleBadgeStyle = (role) => {
    switch (role) {
      case 'Admin':
        return 'bg-purple-500/15 border-purple-500/30 text-purple-400';
      case 'Doctor':
        return 'bg-teal-500/15 border-teal-500/30 text-teal-400';
      default:
        return 'bg-teal-500/15 border-teal-500/30 text-teal-400';
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between w-full h-16 px-4 md:px-8 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 transition-colors duration-300">
      <div className="flex items-center space-x-3">
        {/* Mobile menu trigger */}
        <button
          onClick={onMenuClick}
          className="p-2 -ml-2 rounded-lg md:hidden text-slate-400 hover:text-white transition"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Brand on mobile */}
        <div className="flex items-center space-x-2 md:hidden">
          <Activity className="w-5 h-5 text-teal-500" />
          <span className="font-extrabold text-lg tracking-tight text-white">
            MediQueue
          </span>
        </div>

        <div className="hidden md:block">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Smart Hospital Queue System
          </h2>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-2 rounded-full text-slate-400 hover:text-teal-400 hover:bg-teal-400/10 transition-all duration-200"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={handleToggleNotifications}
            className={`relative p-2 rounded-full transition-all duration-200 ${showNotifications ? 'text-teal-400 bg-teal-400/10' : 'text-slate-400 hover:text-teal-400 hover:bg-teal-400/10'}`}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowNotifications(false)} />
              <div className="absolute right-0 mt-3 w-80 rounded-2xl shadow-2xl z-20 overflow-hidden animate-fade-in bg-slate-900 border border-slate-800">
                <div className="p-4 flex items-center justify-between border-b border-slate-800">
                  <h4 className="font-extrabold text-sm text-white">Notifications</h4>
                  {unreadCount > 0 && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded text-red-400 bg-red-500/10">
                      {unreadCount} Unread
                    </span>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs font-semibold text-slate-500">
                      No notifications for today.
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        className={`p-4 flex items-start gap-3 transition-all duration-150 border-b border-slate-800 ${!n.read ? 'bg-teal-500/5 hover:bg-teal-500/10' : 'hover:bg-slate-800/50'}`}
                      >
                        {n.message.includes('🚨') || n.message.includes('❌') || n.message.includes('⚠️') ? (
                          <div className="p-1.5 rounded-lg mt-0.5 bg-red-500/10 text-red-400">
                            <ShieldAlert className="w-4 h-4" />
                          </div>
                        ) : (
                          <div className="p-1.5 rounded-lg mt-0.5 bg-teal-500/10 text-teal-400">
                            <CheckCircle className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className={`text-xs leading-normal ${!n.read ? 'font-bold text-white' : 'font-medium text-slate-400'}`}>
                            {n.message}
                          </p>
                          <span className="text-[10px] mt-1 block text-slate-500">
                            {n.date} • {n.timestamp}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-3 text-center border-t border-slate-800 bg-slate-900/50">
                  <button
                    onClick={handleClearNotifications}
                    className="text-xs font-bold text-teal-400 hover:text-teal-300 transition-colors duration-200"
                  >
                    Clear Notification History
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="h-6 w-px bg-slate-700" />

        {/* User Profile */}
        <div className="flex items-center space-x-3">
          <div className="hidden sm:flex flex-col items-end text-right">
            <span className="text-xs font-bold text-white leading-none">{user?.name || 'User Profile'}</span>
            <span
              className={`mt-1.5 inline-flex items-center px-2.5 py-0.5 rounded-full border text-[9px] font-bold tracking-wider uppercase ${getRoleBadgeStyle(user?.role)}`}
            >
              {user?.role || 'Patient'}
            </span>
          </div>

          <button 
            onClick={() => navigate('/profile')}
            title="Edit Profile"
            className="flex items-center justify-center w-9 h-9 rounded-full bg-teal-600/20 border border-teal-500/30 hover:bg-teal-600/40 hover:scale-105 transition-all cursor-pointer"
          >
            <User className="w-4 h-4 text-teal-500" />
          </button>

          <button
            onClick={handleLogout}
            title="Sign Out"
            className="p-2 rounded-full text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
