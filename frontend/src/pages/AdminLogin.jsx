import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../App';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, ShieldAlert, KeyRound, Mail, Loader, ShieldCheck, 
  ArrowLeft, ArrowRight, Lock, Eye, EyeOff 
} from 'lucide-react';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { adminLogin } = useAuth();

  const [step, setStep] = useState(1); // 1 = Credentials, 2 = OTP
  const [form, setForm] = useState({ username: '', password: '' });
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      setError('Please provide both username and password.');
      return;
    }
    if (form.username.toLowerCase() !== 'admin@mediqueue.com') {
      setError('Invalid Admin credentials.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError('MFA passcode must be 6 digits.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await adminLogin(form.username, form.password, otp);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Staff verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative py-12 px-6 flex flex-col justify-center overflow-hidden">
      
      {/* Background Image & Overlay */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=2000&q=80")' }}
      />
      <div className="fixed inset-0 z-0 bg-slate-950/85 backdrop-blur-[2px] mix-blend-multiply" />
      <div className="fixed inset-0 z-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md mx-auto relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 rounded-2xl mb-3 bg-teal-600/20 border border-teal-500/30 backdrop-blur-md">
            <Activity className="w-8 h-8 text-teal-400 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">
            MediQueue Terminal
          </h2>
          <p className="text-[10px] mt-1.5 font-bold uppercase tracking-wider text-teal-400">Hospital Staff Portal</p>
        </div>

        <div className="bg-white rounded-[2rem] p-8 sm:p-10 shadow-2xl shadow-slate-950/50 border border-slate-100 relative overflow-hidden">
          {/* Top color bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-teal-600" />

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-6">
                  <h1 className="text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2">
                    <Lock className="w-5 h-5 text-teal-600" />
                    Security Gateway
                  </h1>
                  <p className="text-slate-500 text-sm mt-1 font-medium">Authenticate using administrative staff credentials.</p>
                </div>

                {error && (
                  <div className="mb-5 flex items-start gap-3 rounded-2xl p-4 bg-red-50 border border-red-200">
                    <ShieldAlert className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs font-semibold leading-normal text-red-600">{error}</p>
                  </div>
                )}

                <form onSubmit={handleNextStep} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Admin Email / ID</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                      <input
                        type="text" name="username" value={form.username} onChange={handleChange}
                        placeholder="admin@mediqueue.com"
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
                        placeholder="••••••••"
                        className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-10 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-600 transition-colors">
                        {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                      </button>
                    </div>
                  </div>

                  <button type="submit"
                    className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl px-4 py-4 w-full transition-all shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 hover:-translate-y-0.5 mt-4"
                  >
                    Proceed to Verification
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-6">
                  <h1 className="text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-teal-600" />
                    Two-Factor Auth
                  </h1>
                  <p className="text-slate-500 text-sm mt-1 font-medium">Provide your 6-digit MFA passcode to confirm access authorization.</p>
                </div>

                {error && (
                  <div className="mb-5 flex items-start gap-3 rounded-2xl p-4 bg-red-50 border border-red-200">
                    <ShieldAlert className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs font-semibold leading-normal text-red-600">{error}</p>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 text-center">Enter 6-Digit Security Passcode</label>
                    <div className="relative">
                      <input
                        type="text" maxLength="6" value={otp}
                        onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '')); setError(''); }}
                        placeholder="••••••"
                        className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-4 w-full text-center text-2xl tracking-[0.5em] font-extrabold focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase text-center mt-2.5">Use default code <span className="text-teal-600">123456</span> for test environment</p>
                  </div>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => { setStep(1); setError(''); }} disabled={loading}
                      className="border border-slate-200 hover:bg-slate-50 text-slate-500 font-bold rounded-2xl py-4 flex-1 transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 text-sm"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </button>
                    <button type="submit" disabled={loading}
                      className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl py-4 flex-[2] transition-all shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 hover:-translate-y-0.5 text-sm"
                    >
                      {loading ? <Loader className="w-4 h-4 animate-spin" /> : null}
                      {loading ? 'Authorizing...' : 'Verify & Enter'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-8 text-center">
          <Link to="/login" className="text-sm font-bold text-teal-400 hover:text-teal-300 transition-colors inline-flex items-center gap-1.5">
            <ArrowLeft className="w-4 h-4" /> Return to Patient Portal
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
