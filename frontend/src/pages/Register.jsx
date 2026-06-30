import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../App';
import { apiService } from '../services/api';
import { motion } from 'framer-motion';
import { Activity, Eye, EyeOff, AlertCircle, CheckCircle, Loader, User, Stethoscope, Mail, KeyRound, Phone, Hash, Star, Building } from 'lucide-react';

const ROLE_OPTIONS = [
  { value: 'Patient', label: 'Patient', icon: User,        desc: 'Book consultations & track wait times' },
  { value: 'Doctor',  label: 'Doctor',  icon: Stethoscope, desc: 'Call tokens & manage patients log' },
];

export default function Register() {
  const navigate      = useNavigate();
  const { register }  = useAuth();
  const [departments, setDepartments] = useState([]);
  const [selectedRole, setSelectedRole] = useState('Patient');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState(false);

  const [form, setForm] = useState({
    username: '', password: '', name: '',
    age: '', gender: 'Female', phoneNumber: '',
    specialization: '', departmentId: '',
  });

  useEffect(() => {
    apiService.getDepartments().then(setDepartments).catch(() => {});
  }, []);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const validate = () => {
    if (!form.username.trim()) return 'Email is required.';
    if (!form.password || form.password.length < 6) return 'Password must be at least 6 characters.';
    if (!form.name.trim()) return 'Full name is required.';
    if (selectedRole === 'Patient') {
      if (!form.age || isNaN(parseInt(form.age))) return 'Valid age is required.';
      if (!form.phoneNumber || form.phoneNumber.length < 10) return 'Valid 10-digit phone number required.';
    }
    if (selectedRole === 'Doctor') {
      if (!form.specialization.trim()) return 'Specialization is required.';
      if (!form.departmentId) return 'Please select a department.';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }
    setLoading(true);
    setError('');
    try {
      await register({ ...form, role: selectedRole });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message || 'Registration failed. Please check input parameters.');
    } finally {
      setLoading(false);
    }
  };

  // Success screen
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 bg-slate-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl p-12 shadow-xl border border-slate-100 text-center max-w-sm w-full"
        >
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 bg-emerald-50 border border-emerald-200">
            <CheckCircle className="w-8 h-8 text-emerald-500" />
          </div>
          <h2 className="text-xl font-black mb-2 text-slate-900">Account Configured!</h2>
          <p className="text-sm mb-6 text-slate-500 font-medium">Redirecting you to login portal...</p>
          <Loader className="w-6 h-6 mx-auto text-teal-600 animate-spin" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative py-12 px-6 flex flex-col justify-center overflow-hidden">
      
      {/* Background Image & Overlay */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=2000&q=80")' }}
      />
      <div className="fixed inset-0 z-0 bg-teal-950/80 backdrop-blur-[2px] mix-blend-multiply" />
      <div className="fixed inset-0 z-0 bg-gradient-to-t from-teal-950/80 via-teal-900/40 to-transparent" />

      <div className="w-full max-w-2xl mx-auto space-y-6 relative z-10 mt-8 mb-8">
        {/* Logo */}
        <div className="flex items-center space-x-3 justify-center mb-6">
          <div className="p-2 rounded-2xl bg-teal-500/20 border border-teal-400/30 backdrop-blur-md shadow-sm">
            <Activity className="w-6 h-6 text-teal-400" />
          </div>
          <span className="text-2xl font-black tracking-tight text-white drop-shadow-md">
            MediQueue
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2rem] p-8 sm:p-12 shadow-xl shadow-slate-200/50 border border-slate-100"
        >
          <h1 className="text-3xl font-black tracking-tight text-slate-900 text-center">Create Account</h1>
          <p className="text-sm mt-2 text-slate-500 font-medium text-center">Configure credentials and profile parameters to get started.</p>

          {/* Role selector */}
          <div className="mt-8 mb-8">
            <p className="text-[11px] font-bold uppercase tracking-widest mb-3 text-slate-400 text-center">Register as</p>
            <div className="grid grid-cols-2 gap-4">
              {ROLE_OPTIONS.map(role => {
                const Icon = role.icon;
                const isActive = selectedRole === role.value;
                return (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => { setSelectedRole(role.value); setError(''); }}
                    className={`flex flex-col items-center justify-center gap-2.5 p-4 rounded-2xl transition-all duration-200 border ${
                      isActive 
                        ? 'bg-teal-50 border-teal-200 ring-2 ring-teal-500/20 shadow-teal-500/10 shadow-sm' 
                        : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm'
                    }`}
                  >
                    <Icon className={`w-6 h-6 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
                    <span className={`text-sm font-bold ${isActive ? 'text-teal-700' : 'text-slate-700'}`}>{role.label}</span>
                    <span className={`text-[11px] text-center leading-normal font-medium ${isActive ? 'text-teal-600/80' : 'text-slate-500'}`}>{role.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl p-4 bg-red-50 border border-red-200">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" />
              <p className="text-xs font-semibold leading-normal text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Email */}
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Email / Username</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                  <input type="text" name="username" value={form.username} onChange={handleChange}
                    placeholder="e.g. user@mediqueue.com" 
                    className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-4 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Password</label>
                <div className="relative group">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                  <input type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange}
                    placeholder="Min 6 chars..." 
                    className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-10 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-600 transition-colors">
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Full Name</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                  <input type="text" name="name" value={form.name} onChange={handleChange}
                    placeholder="e.g. Priya Srinivasan" 
                    className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-4 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium"
                  />
                </div>
              </div>

              {/* Patient Fields */}
              {selectedRole === 'Patient' && (
                <>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Age</label>
                    <div className="relative group">
                      <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                      <input type="number" name="age" value={form.age} onChange={handleChange}
                        placeholder="e.g. 30" 
                        className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-4 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Gender</label>
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                      <select name="gender" value={form.gender} onChange={handleChange}
                        className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-4 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium cursor-pointer"
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Phone Number</label>
                    <div className="relative group">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                      <input type="text" name="phoneNumber" value={form.phoneNumber} onChange={handleChange}
                        placeholder="e.g. 9876543210" 
                        className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-4 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Doctor Fields */}
              {selectedRole === 'Doctor' && (
                <>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Specialization</label>
                    <div className="relative group">
                      <Star className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                      <input type="text" name="specialization" value={form.specialization} onChange={handleChange}
                        placeholder="e.g. Cardiologist" 
                        className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-4 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Department / Wing</label>
                    <div className="relative group">
                      <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                      <select name="departmentId" value={form.departmentId} onChange={handleChange}
                        className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-4 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium cursor-pointer"
                      >
                        <option value="">Select Department...</option>
                        {departments.map(d => (
                          <option key={d.departmentId} value={d.departmentId}>{d.departmentName}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="pt-4">
              <button type="submit" disabled={loading}
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl px-4 py-4 w-full transition-all shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 hover:-translate-y-0.5"
              >
                {loading ? <Loader className="w-5 h-5 animate-spin" /> : null}
                {loading ? 'Creating Account...' : 'Register'}
              </button>
            </div>
          </form>

          <div className="mt-8 text-center">
            <span className="text-sm text-slate-500 font-medium">Already registered? </span>
            <Link to="/login" className="text-sm font-bold text-teal-600 hover:text-teal-700 transition-colors">Log In</Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
