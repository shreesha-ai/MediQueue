import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Phone, Hash, Star, Building, Loader, CheckCircle } from 'lucide-react';
import { apiService } from '../services/api';
import { useAuth } from '../App';

export default function ProfileModal({ isOpen, onClose }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    name: '', age: '', gender: 'Other', phoneNumber: '', specialization: '', departmentId: ''
  });
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    if (isOpen && user) {
      setForm(prev => ({ ...prev, name: user.name }));
      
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
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.updateProfile(user.role, user.id, form);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        window.location.reload(); // Refresh to update user details in auth state/ui
      }, 1500);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl overflow-hidden pointer-events-auto border border-slate-100"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50">
                <div>
                  <h2 className="text-xl font-black text-slate-900">Your Profile</h2>
                  <p className="text-xs text-slate-500 font-medium">Manage your personal information</p>
                </div>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 text-slate-400 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6">
                {success ? (
                  <div className="py-12 text-center flex flex-col items-center">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-emerald-50 border border-emerald-200 mb-4">
                      <CheckCircle className="w-8 h-8 text-emerald-500" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">Profile Updated!</h3>
                    <p className="text-sm text-slate-500 font-medium">Refreshing your dashboard...</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Name */}
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Full Name</label>
                      <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                        <input type="text" name="name" value={form.name} onChange={handleChange} required
                          className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-4 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium"
                        />
                      </div>
                    </div>

                    {user?.role === 'Patient' && (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Age</label>
                            <div className="relative group">
                              <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                              <input type="number" name="age" value={form.age} onChange={handleChange} required
                                className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-4 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Gender</label>
                            <div className="relative group">
                              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                              <select name="gender" value={form.gender} onChange={handleChange} required
                                className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-4 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium cursor-pointer"
                              >
                                <option value="Female">Female</option>
                                <option value="Male">Male</option>
                                <option value="Other">Other</option>
                              </select>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Phone Number</label>
                          <div className="relative group">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                            <input type="text" name="phoneNumber" value={form.phoneNumber} onChange={handleChange} required
                              className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-4 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {user?.role === 'Doctor' && (
                      <>
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Specialization</label>
                          <div className="relative group">
                            <Star className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                            <input type="text" name="specialization" value={form.specialization} onChange={handleChange} required
                              className="bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-2xl py-3.5 pr-4 pl-11 w-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-900 font-medium"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-500 ml-1">Department</label>
                          <div className="relative group">
                            <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                            <select name="departmentId" value={form.departmentId} onChange={handleChange} required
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

                    <div className="pt-4">
                      <button type="submit" disabled={loading}
                        className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl px-4 py-4 w-full transition-all shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 hover:-translate-y-0.5"
                      >
                        {loading ? <Loader className="w-5 h-5 animate-spin" /> : null}
                        {loading ? 'Saving...' : 'Save Profile Changes'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
