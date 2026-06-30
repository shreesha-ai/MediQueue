import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import {
  LayoutDashboard,
  Stethoscope,
  Calendar,
  LogOut,
  X,
  Activity,
  Home,
  UserSquare2
} from 'lucide-react';

export default function Sidebar({ isOpen, setIsOpen }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/login');
  };

  const getNavLinks = () => {
    switch (user?.role) {
      case 'Patient':
        return [
          { name: 'Dashboard',   path: '/patient',       icon: LayoutDashboard },
          { name: 'Find Doctors', path: '/doctors',      icon: Stethoscope },
          { name: 'My Bookings', path: '/appointments',  icon: Calendar },
        ];
      case 'Doctor':
        return [
          { name: 'Dashboard',    path: '/doctor',       icon: LayoutDashboard },
          { name: 'All Doctors',  path: '/doctors',      icon: Stethoscope },
          { name: 'Consultations', path: '/appointments', icon: Calendar },
        ];
      case 'Admin':
        return [
          { name: 'Dashboard',       path: '/admin',         icon: LayoutDashboard },
          { name: 'Manage Doctors',  path: '/doctors',       icon: Stethoscope },
          { name: 'Track Schedules', path: '/appointments',  icon: Calendar },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-64 h-full bg-[#111827] border-r border-slate-800 transition-all duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full shadow-none'
        }`}
      >
        {/* Brand Banner */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-teal-600/20 border border-teal-500/30">
              <Activity className="w-5 h-5 text-teal-500" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-white">
              MediQueue
            </span>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-xl md:hidden text-slate-400 transition hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <p className="px-4 text-[10px] font-bold uppercase tracking-widest mb-3 text-slate-500">
            Main Panel
          </p>
          {navLinks.map((link, idx) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={idx}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center w-full px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 group ${
                    isActive
                      ? 'bg-teal-600 text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 mr-3 flex-shrink-0 transition-transform group-hover:scale-110" />
                {link.name}
              </NavLink>
            );
          })}

          <p className="px-4 text-[10px] font-bold uppercase tracking-widest mt-8 mb-3 text-slate-500">
            External
          </p>
          <NavLink
            to="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center w-full px-4 py-3 rounded-2xl text-sm font-semibold text-slate-400 hover:bg-slate-800 hover:text-white transition-all duration-300 group"
          >
            <Home className="w-4 h-4 mr-3 flex-shrink-0 transition-transform group-hover:scale-110" />
            Landing Page
          </NavLink>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <div className="flex items-center justify-between">
            <button 
              onClick={() => { setIsOpen(false); navigate('/profile'); }}
              className="flex items-center space-x-3 text-left hover:bg-slate-800 p-2 -ml-2 rounded-xl transition-colors cursor-pointer"
              title="Edit Profile"
            >
              <div className="p-2 rounded-xl bg-teal-600/20 border border-teal-500/30">
                <UserSquare2 className="w-4 h-4 text-teal-500" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-white truncate leading-none mb-1">
                  {user?.name || 'Guest'}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wide truncate leading-none text-teal-400">
                  {user?.role || 'User'}
                </span>
              </div>
            </button>

            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-all duration-200 hover:scale-110"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
