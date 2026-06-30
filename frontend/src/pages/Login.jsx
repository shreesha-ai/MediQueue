import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../App';
import { Activity, Eye, EyeOff, AlertCircle, Loader, KeyRound, Mail, User, Stethoscope } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [activeTab, setActiveTab] = useState('Patient');
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (location.state?.message) {
      setError(location.state.message);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const doLogin = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) { setError('Please provide both username and password.'); return; }
    
    setLoading(true);
    setError('');
    try {
      const user = await login(form.username, form.password);
      const paths = { Patient: '/patient', Doctor: '/doctor', Admin: '/admin' };
      navigate(paths[user.role] || '/');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setForm({ username: '', password: '' });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white text-slate-900">
      {/* LEFT PANEL — Image Background */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden text-white border-r border-slate-200">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=2000&q=80")' }}
        />
        <div className="absolute inset-0 z-0 bg-teal-950/85 mix-blend-multiply" />
        <div className="absolute inset-0 z-0 bg-gradient-to-t from-teal-950 via-teal-950/60 to-transparent" />

        {/* Logo */}
        <div className="relative z-10 flex items-center space-x-3">
          <div className="p-2 rounded-2xl bg-teal-500/20 border border-teal-400/30 backdrop-blur-md">
            <Activity className="w-6 h-6 text-teal-400" />
          </div>
          <span className="text-2xl font-black tracking-tight text-white drop-shadow-md">
            MediQueue
          </span>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-md mt-auto mb-10">
          <h2 className="text-5xl font-black text-white leading-[1.1] mb-6 tracking-tight drop-shadow-sm">
            Consultation flows,<br />
            <span className="text-teal-400">orchestrated dynamically.</span>
          </h2>
          <p className="text-base leading-relaxed text-teal-100/90 font-medium">
            Intelligent waitlist predictions and real-time token tracking to optimize hospital queues. 
            Sign in to access your secure portal.
          </p>
        </div>

        <p className="relative z-10 text-xs text-teal-200/60 font-semibold tracking-wide">
          © {new Date().getFullYear()} MediQueue. Smart Hospital Logistics.
        </p>
      </div>

      {/* RIGHT PANEL — Form */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 bg-slate-50 relative">
        <div className="w-full max-w-[420px] mx-auto relative z-10">
          {/* Mobile logo */}
          <div className="flex items-center justify-center space-x-3 mb-10 lg:hidden">
            <div className="p-2 rounded-2xl bg-teal-600/10 border border-teal-500/20">
              <Activity className="w-6 h-6 text-teal-600" />
            </div>
            <span className="text-2xl font-black tracking-tight text-slate-900">
              MediQueue
            </span>
          </div>

          <div className="bg-white rounded-[2rem] p-8 sm:p-10 shadow-xl shadow-slate-200/50 border border-slate-100">
            <div className="mb-8">
              <h1 className="text-3xl font-black tracking-tight text-slate-900">Welcome back</h1>
              <p className="text-sm mt-2 text-slate-500 font-medium">Please select your role and sign in.</p>
            </div>

            {/* Role Selection Tabs */}
            <div className="flex p-1 bg-slate-100 rounded-2xl mb-8">
              <button
                type="button"
                onClick={() => { setActiveTab('Patient'); setError(''); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold transition-all ${activeTab === 'Patient' ? 'bg-white text-teal-700 shadow-sm border border-slate-200/60' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <User className="w-4 h-4" />
                Patient
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('Staff'); setError(''); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold transition-all ${activeTab === 'Staff' ? 'bg-white text-teal-700 shadow-sm border border-slate-200/60' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Stethoscope className="w-4 h-4" />
                Hospital Staff
              </button>
            </div>

            {error && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl p-4 bg-red-50 border border-red-200">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" />
                <p className="text-xs font-semibold leading-normal text-red-600">{error}</p>
              </div>
            )}

            <form onSubmit={doLogin} className="space-y-5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Username / Email</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                  <input
                    type="text" name="username" value={form.username} onChange={handleChange}
                    placeholder={activeTab === 'Patient' ? "e.g. patient@mediqueue.com" : "e.g. doctor@mediqueue.com"} disabled={loading}
                    className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-4 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Password</label>
                <div className="relative group">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                  <input
                    type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange}
                    placeholder="••••••••" disabled={loading}
                    className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-10 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-600 transition-colors">
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button type="submit" disabled={loading}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl px-4 py-4 w-full transition-all shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 hover:-translate-y-0.5"
                >
                  {loading ? <Loader className="w-5 h-5 animate-spin" /> : null}
                  {loading ? 'Authenticating...' : `Sign In as ${activeTab}`}
                </button>
              </div>
            </form>

            <div className="mt-8 text-center space-y-3">
              <div>
                <span className="text-sm text-slate-500 font-medium">Don't have an account? </span>
                <Link to="/register" className="text-sm font-bold text-teal-600 hover:text-teal-700 transition-colors">
                  Register now
                </Link>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <Link to="/hospital-control-panel" className="text-xs font-black text-teal-600 hover:text-teal-700 transition-colors uppercase tracking-widest">
                  Administrative Staff Portal
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
