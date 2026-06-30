import React, { useState, useEffect } from 'react';
import { 
  User, Phone, Hash, Star, Building, Loader, CheckCircle, 
  Activity, Heart, Plus, ShieldAlert, Pill, TrendingUp, Calendar, 
  ClipboardList, Stethoscope, Droplet
} from 'lucide-react';
import { apiService } from '../services/api';
import { useAuth } from '../App';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend 
} from 'recharts';

export default function Profile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Profile basic states
  const [form, setForm] = useState({
    name: '', age: '', gender: 'Other', phoneNumber: '', specialization: '', departmentId: ''
  });
  const [departments, setDepartments] = useState([]);
  
  // Rich Patient Metadata states
  const [medicalHistory, setMedicalHistory] = useState(() => {
    const saved = localStorage.getItem(`mq_medical_history_${user?.id}`);
    return saved ? JSON.parse(saved) : ['Hypertension', 'Seasonal Allergies'];
  });
  const [allergies, setAllergies] = useState(() => {
    const saved = localStorage.getItem(`mq_allergies_${user?.id}`);
    return saved ? JSON.parse(saved) : ['Penicillin', 'Peanuts'];
  });
  const [bloodGroup, setBloodGroup] = useState(() => {
    const saved = localStorage.getItem(`mq_blood_group_${user?.id}`);
    return saved || 'O+';
  });
  
  // Input helpers for tags
  const [newHist, setNewHist] = useState('');
  const [newAllergy, setNewAllergy] = useState('');

  // Recharts Vitals Trend data
  const [vitals, setVitals] = useState(() => {
    const saved = localStorage.getItem(`mq_vitals_${user?.id}`);
    return saved ? JSON.parse(saved) : [
      { date: '10 May', systolic: 120, diastolic: 80, pulse: 72 },
      { date: '24 May', systolic: 122, diastolic: 82, pulse: 75 },
      { date: '05 Jun', systolic: 125, diastolic: 85, pulse: 78 },
      { date: '15 Jun', systolic: 118, diastolic: 79, pulse: 70 },
      { date: '22 Jun', systolic: 121, diastolic: 80, pulse: 72 },
      { date: '29 Jun', systolic: 119, diastolic: 78, pulse: 71 },
    ];
  });

  // Dynamic new vital inputs
  const [newVital, setNewVital] = useState({ systolic: 120, diastolic: 80, pulse: 72, date: '' });
  const [showVitalForm, setShowVitalForm] = useState(false);

  // Visit histories from API
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    if (user) {
      setForm(prev => ({ ...prev, name: user.name }));
      
      // Load standard profiles
      if (user.role === 'Patient') {
        apiService.getPatients().then(patients => {
          const patient = patients.find(p => String(p.patientId) === String(user.id));
          if (patient) {
            setForm(prev => ({
              ...prev,
              age: patient.age || '',
              gender: patient.gender || 'Other',
              phoneNumber: patient.phoneNumber || ''
            }));
          }
        });

        // Load appointments for logs
        apiService.getAppointments().then(setAppointments);
      } else if (user.role === 'Doctor') {
        apiService.getDoctors().then(doctors => {
          const doctor = doctors.find(d => String(d.doctorId) === String(user.id));
          if (doctor) {
            setForm(prev => ({
              ...prev,
              specialization: doctor.specialization || '',
              departmentId: doctor.department?.departmentId || ''
            }));
          }
        });
        apiService.getDepartments().then(setDepartments);
      }
    }
  }, [user]);

  // Persist patient additions
  useEffect(() => {
    if (user && user.role === 'Patient') {
      localStorage.setItem(`mq_medical_history_${user.id}`, JSON.stringify(medicalHistory));
    }
  }, [medicalHistory, user]);

  useEffect(() => {
    if (user && user.role === 'Patient') {
      localStorage.setItem(`mq_allergies_${user.id}`, JSON.stringify(allergies));
    }
  }, [allergies, user]);

  useEffect(() => {
    if (user && user.role === 'Patient') {
      localStorage.setItem(`mq_blood_group_${user.id}`, bloodGroup);
    }
  }, [bloodGroup, user]);

  useEffect(() => {
    if (user && user.role === 'Patient') {
      localStorage.setItem(`mq_vitals_${user.id}`, JSON.stringify(vitals));
    }
  }, [vitals, user]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAddHistory = (e) => {
    e.preventDefault();
    if (newHist.trim() && !medicalHistory.includes(newHist.trim())) {
      setMedicalHistory(prev => [...prev, newHist.trim()]);
      setNewHist('');
    }
  };

  const handleRemoveHistory = (item) => {
    setMedicalHistory(prev => prev.filter(h => h !== item));
  };

  const handleAddAllergy = (e) => {
    e.preventDefault();
    if (newAllergy.trim() && !allergies.includes(newAllergy.trim())) {
      setAllergies(prev => [...prev, newAllergy.trim()]);
      setNewAllergy('');
    }
  };

  const handleRemoveAllergy = (item) => {
    setAllergies(prev => prev.filter(a => a !== item));
  };

  const handleAddVital = (e) => {
    e.preventDefault();
    const dateStr = newVital.date || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    const reading = {
      date: dateStr,
      systolic: parseInt(newVital.systolic) || 120,
      diastolic: parseInt(newVital.diastolic) || 80,
      pulse: parseInt(newVital.pulse) || 72
    };
    setVitals(prev => [...prev, reading]);
    setNewVital({ systolic: 120, diastolic: 80, pulse: 72, date: '' });
    setShowVitalForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.updateProfile(user.role, user.id, form);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        window.location.reload(); 
      }, 1500);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Compile appointment logs for patient
  const patientApps = appointments.filter(
    a => String(a.patient?.patientId) === String(user?.id) ||
         a.patient?.patientName?.toLowerCase() === user?.name?.toLowerCase()
  );
  
  const completedApps = patientApps.filter(a => a.status === 'Completed');
  const upcomingApps = patientApps.filter(a => a.status === 'Scheduled' || a.status === 'Booked');

  const lastVisit = completedApps.length > 0 ? completedApps[completedApps.length - 1] : null;
  const nextVisit = upcomingApps.length > 0 ? upcomingApps[0] : null;

  // Gather list of unique doctors consulted
  const uniqueDocs = [];
  completedApps.forEach(app => {
    if (app.doctor && !uniqueDocs.find(d => d.doctorId === app.doctor.doctorId)) {
      const count = completedApps.filter(a => a.doctor?.doctorId === app.doctor.doctorId).length;
      uniqueDocs.push({
        ...app.doctor,
        count
      });
    }
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Your Health Dashboard & Profile</h1>
        <p className="text-sm text-slate-500 font-medium mt-1">Manage credentials, review visit history, and monitor medical metrics.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Profile info & Medical records (1 Span) */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* Main Credentials Box */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 dark:border-slate-800"
          >
            <h2 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-wider mb-6 flex items-center gap-2">
              <User className="w-4.5 h-4.5 text-teal-600" />
              General Profile Details
            </h2>

            {success ? (
              <div className="py-12 text-center flex flex-col items-center">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 mb-4">
                  <CheckCircle className="w-7 h-7 text-emerald-500" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Profile Updated!</h3>
                <p className="text-sm text-slate-500 font-medium">Refreshing your details...</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                    <input type="text" name="name" value={form.name} onChange={handleChange} required
                      className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/50 focus:bg-white dark:focus:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 pr-4 pl-11 w-full text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-slate-900 dark:text-white font-semibold"
                    />
                  </div>
                </div>

                {user?.role === 'Patient' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Age</label>
                        <div className="relative group">
                          <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                          <input type="number" name="age" value={form.age} onChange={handleChange} required
                            className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/50 focus:bg-white dark:focus:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 pr-4 pl-11 w-full text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-slate-900 dark:text-white font-semibold"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Gender</label>
                        <div className="relative group">
                          <select name="gender" value={form.gender} onChange={handleChange} required
                            className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/50 focus:bg-white dark:focus:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 pr-4 pl-4 w-full text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-slate-900 dark:text-white font-semibold cursor-pointer"
                          >
                            <option value="Female">Female</option>
                            <option value="Male">Male</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Phone Number</label>
                      <div className="relative group">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                        <input type="text" name="phoneNumber" value={form.phoneNumber} onChange={handleChange} required
                          className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/50 focus:bg-white dark:focus:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 pr-4 pl-11 w-full text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-slate-900 dark:text-white font-semibold"
                        />
                      </div>
                    </div>
                  </>
                )}

                {user?.role === 'Doctor' && (
                  <>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Specialization</label>
                      <div className="relative group">
                        <Star className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                        <input type="text" name="specialization" value={form.specialization} onChange={handleChange} required
                          className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/50 focus:bg-white dark:focus:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 pr-4 pl-11 w-full text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-slate-900 dark:text-white font-semibold"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Department</label>
                      <div className="relative group">
                        <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                        <select name="departmentId" value={form.departmentId} onChange={handleChange} required
                          className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/50 focus:bg-white dark:focus:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 pr-4 pl-11 w-full text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-slate-900 dark:text-white font-semibold cursor-pointer"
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

                <button type="submit" disabled={loading}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl py-3 w-full transition-all shadow-md shadow-teal-600/10 flex items-center justify-center gap-2 hover:-translate-y-0.5 mt-2 text-xs"
                >
                  {loading ? <Loader className="w-4 h-4 animate-spin" /> : null}
                  {loading ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </form>
            )}
          </motion.div>

          {/* Medical Records (Blood group, Allergies, Chronics) */}
          {user?.role === 'Patient' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 dark:border-slate-800 space-y-6"
            >
              <h2 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <ClipboardList className="w-4.5 h-4.5 text-teal-600" />
                Medical Parameters
              </h2>

              {/* Blood Group Selector */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-2.5 text-slate-500 flex items-center gap-1">
                  <Droplet className="w-3.5 h-3.5 text-red-500" />
                  Blood Classification
                </label>
                <div className="flex gap-1.5 flex-wrap">
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                    <button
                      key={bg}
                      onClick={() => setBloodGroup(bg)}
                      className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold transition-all ${
                        bloodGroup === bg 
                          ? 'bg-red-500 border-red-500 text-white shadow-sm'
                          : 'border-slate-200 text-slate-600 dark:text-slate-400 hover:border-red-400'
                      }`}
                    >
                      {bg}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chronic Health Conditions */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-2 text-slate-500 flex items-center gap-1">
                  <Pill className="w-3.5 h-3.5 text-teal-500" />
                  Chronic Conditions
                </label>
                <form onSubmit={handleAddHistory} className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={newHist}
                    onChange={e => setNewHist(e.target.value)}
                    placeholder="e.g. Asthma, Diabetes"
                    className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 flex-1 text-xs focus:outline-none focus:border-teal-500"
                  />
                  <button type="submit" className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-white rounded-xl transition">
                    <Plus className="w-4 h-4" />
                  </button>
                </form>
                <div className="flex flex-wrap gap-1.5">
                  {medicalHistory.map(h => (
                    <span key={h} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-600 dark:text-teal-400 text-[10px] font-bold uppercase">
                      {h}
                      <button type="button" onClick={() => handleRemoveHistory(h)} className="hover:text-red-500 text-slate-400 font-bold">×</button>
                    </span>
                  ))}
                  {medicalHistory.length === 0 && <p className="text-[10px] text-slate-400 italic">No health conditions declared.</p>}
                </div>
              </div>

              {/* Allergies log */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-2 text-slate-500 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                  Allergies
                </label>
                <form onSubmit={handleAddAllergy} className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={newAllergy}
                    onChange={e => setNewAllergy(e.target.value)}
                    placeholder="e.g. Dust, Lactose"
                    className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 flex-1 text-xs focus:outline-none focus:border-teal-500"
                  />
                  <button type="submit" className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-white rounded-xl transition">
                    <Plus className="w-4 h-4" />
                  </button>
                </form>
                <div className="flex flex-wrap gap-1.5">
                  {allergies.map(a => (
                    <span key={a} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-bold uppercase">
                      {a}
                      <button type="button" onClick={() => handleRemoveAllergy(a)} className="hover:text-red-500 text-slate-400 font-bold">×</button>
                    </span>
                  ))}
                  {allergies.length === 0 && <p className="text-[10px] text-slate-400 italic text-left">No allergies declared.</p>}
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* RIGHT COLUMN: Vitals graphical representations & appointments timeline (2 Spans) */}
        {user?.role === 'Patient' ? (
          <div className="lg:col-span-2 space-y-8">
            
            {/* Vitals Graph (Graphical representation) */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 dark:border-slate-800"
            >
              <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <div>
                  <h2 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Activity className="w-4.5 h-4.5 text-teal-600" />
                    Health Metric Trends
                  </h2>
                  <p className="text-xs text-slate-400 font-semibold mt-0.5">Blood Pressure (mmHg) & Pulse Rate (bpm)</p>
                </div>
                <button
                  onClick={() => setShowVitalForm(!showVitalForm)}
                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-teal-600 dark:text-white rounded-xl px-3 py-1.5 font-bold transition text-[10px] uppercase flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {showVitalForm ? 'Close Vital form' : 'Log New vital'}
                </button>
              </div>

              {/* Toggleable Dynamic Vital log */}
              <AnimatePresence>
                {showVitalForm && (
                  <motion.form
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    onSubmit={handleAddVital}
                    className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4 overflow-hidden"
                  >
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Systolic (BP)</label>
                      <input
                        type="number"
                        required
                        value={newVital.systolic}
                        onChange={e => setNewVital(prev => ({ ...prev, systolic: e.target.value }))}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs w-full focus:outline-none focus:border-teal-500 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Diastolic (BP)</label>
                      <input
                        type="number"
                        required
                        value={newVital.diastolic}
                        onChange={e => setNewVital(prev => ({ ...prev, diastolic: e.target.value }))}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs w-full focus:outline-none focus:border-teal-500 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Pulse Rate</label>
                      <input
                        type="number"
                        required
                        value={newVital.pulse}
                        onChange={e => setNewVital(prev => ({ ...prev, pulse: e.target.value }))}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs w-full focus:outline-none focus:border-teal-500 font-bold"
                      />
                    </div>
                    <div className="flex flex-col justify-end">
                      <button type="submit" className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl py-2.5 w-full text-xs shadow-sm hover:scale-[1.01] transition-all">
                        Log Metric
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Recharts Graphical Chart */}
              <div className="h-64 sm:h-80 w-full pr-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={vitals} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '16px', 
                        borderColor: '#E2E8F0',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)'
                      }} 
                    />
                    <Legend wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', paddingTop: '10px' }} />
                    <Line type="monotone" dataKey="systolic" name="Systolic BP" stroke="#0f9688" strokeWidth={2.5} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="diastolic" name="Diastolic BP" stroke="#3b82f6" strokeWidth={2.5} />
                    <Line type="monotone" dataKey="pulse" name="Pulse Rate" stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="4 4" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Visit Details Overview (Next visit, Last visit) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Last Visit Date/Doctor card */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl text-slate-500">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Last Consultation</h3>
                    <p className="text-sm font-black text-slate-800 dark:text-white mt-0.5">
                      {lastVisit ? lastVisit.appointmentDate : 'No previous visits'}
                    </p>
                  </div>
                </div>

                {lastVisit ? (
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-2 mt-2">
                    <p className="text-xs font-bold text-slate-800 dark:text-white leading-normal">{lastVisit.doctor?.doctorName}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase leading-none">{lastVisit.doctor?.specialization}</p>
                    {lastVisit.notes && (
                      <p className="text-[10px] text-slate-600 leading-normal italic pt-1 border-t border-slate-200 mt-2">
                        "{lastVisit.notes}"
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 font-medium italic mt-2">No completed diagnostic logs available.</p>
                )}
              </motion.div>

              {/* Next Visit Date/Doctor card */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl text-slate-500">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Next Scheduled Visit</h3>
                    <p className="text-sm font-black text-slate-800 dark:text-white mt-0.5">
                      {nextVisit ? `${nextVisit.appointmentDate} @ ${nextVisit.appointmentTime}` : 'No upcoming visits'}
                    </p>
                  </div>
                </div>

                {nextVisit ? (
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-2 mt-2">
                    <p className="text-xs font-bold text-slate-800 dark:text-white leading-normal">{nextVisit.doctor?.doctorName}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase leading-none">{nextVisit.doctor?.specialization}</p>
                    <span className="inline-block mt-2 text-[9px] bg-teal-600/10 border border-teal-500/20 text-teal-600 font-black uppercase px-2 py-0.5 rounded">
                      {nextVisit.status}
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 font-medium italic mt-2">No scheduled appointments logged.</p>
                )}
              </motion.div>
            </div>

            {/* Doctors Consulted Logs list */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 dark:border-slate-800"
            >
              <h2 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                <Stethoscope className="w-4.5 h-4.5 text-teal-600" />
                Consulted Physicians Registry
              </h2>

              {uniqueDocs.length === 0 ? (
                <p className="text-xs text-slate-500 font-medium italic">You haven't consulted any doctors yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {uniqueDocs.map(doc => (
                    <div key={doc.doctorId} className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-teal-600/10 border border-teal-500/20 text-teal-600 flex items-center justify-center font-bold text-xs">
                          {doc.doctorName?.replace('Dr. ','').split(' ').map(n=>n[0]).slice(0,2).join('')}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800 dark:text-white">{doc.doctorName}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{doc.specialization}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-black text-slate-500 bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-lg">
                        {doc.count} {doc.count === 1 ? 'Visit' : 'Visits'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>

          </div>
        ) : (
          /* Doctor Layout placeholder for spacing consistency, since Doctor is 1 span on left */
          <div className="lg:col-span-2 bg-slate-50 dark:bg-slate-800/20 rounded-3xl p-8 border border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 font-bold text-sm text-center">
            Physician analytic grids are managed in the Doctor Dashboard panel.
          </div>
        )}
      </div>
    </div>
  );
}
