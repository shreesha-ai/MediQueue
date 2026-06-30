import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { apiService } from '../services/api';
import DoctorCard from '../components/DoctorCard';
import { LoadingSpinner, ErrorCard, EmptyState } from '../components/StatusComponents';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, RefreshCw, PlusCircle, X, Check, Stethoscope } from 'lucide-react';

export default function Doctors() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');

  // Admin add-doctor form
  const [showForm, setShowForm] = useState(false);
  const [newDoc, setNewDoc] = useState({ doctorName: '', specialization: '', departmentId: '' });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [docs, depts] = await Promise.all([apiService.getDoctors(), apiService.getDepartments()]);
      setDoctors(docs);
      setDepartments(depts);
    } catch {
      setError('Could not load doctors directory.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const filtered = doctors.filter(d => {
    const matchSearch = !search.trim() ||
      d.doctorName?.toLowerCase().includes(search.toLowerCase()) ||
      d.specialization?.toLowerCase().includes(search.toLowerCase());
    const matchDept = selectedDept === 'all' || d.department?.departmentId === parseInt(selectedDept);
    return matchSearch && matchDept;
  });

  const handleBook = (doctor) => {
    navigate('/patient', { state: { openBooking: true, selectedDoctor: doctor } });
  };

  const handleAddDoctor = async () => {
    if (!newDoc.doctorName || !newDoc.specialization || !newDoc.departmentId) {
      setFormError('All fields are required.');
      return;
    }
    setFormLoading(true);
    setFormError('');
    try {
      await apiService.createDoctor(newDoc);
      setNewDoc({ doctorName: '', specialization: '', departmentId: '' });
      setShowForm(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Failed to add doctor.');
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading doctors database..." />;
  if (error) return <ErrorCard title="Database Error" message={error} onRetry={loadData} />;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-855 dark:text-white tracking-tight">Doctors Directory</h1>
          <p className="text-slate-550 dark:text-slate-400 text-sm mt-1">
            {filtered.length} doctor{filtered.length !== 1 ? 's' : ''} found
            {selectedDept !== 'all' ? ` in ${departments.find(d => d.departmentId === parseInt(selectedDept))?.departmentName}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={loadData} className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 transition">
            <RefreshCw className="w-4 h-4" />
          </button>
          {user?.role === 'Admin' && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 px-4 py-2.5 bg-teal-650 hover:bg-teal-700 text-white font-extrabold rounded-2xl shadow-lg shadow-teal-500/10 border border-teal-550 transition text-xs"
            >
              <PlusCircle className="w-4 h-4" />
              Register Doctor
            </button>
          )}
        </div>
      </div>

      {/* Admin Add Doctor Form Modal/Panel */}
      <AnimatePresence>
        {showForm && user?.role === 'Admin' && (
          <motion.div 
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="bg-teal-50/50 dark:bg-teal-950/10 border-2 border-teal-200/50 dark:border-teal-900/20 rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-teal-900 dark:text-teal-400 flex items-center gap-2 text-sm uppercase tracking-wider">
                <Stethoscope className="w-4.5 h-4.5" />
                Register New Physician
              </h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-xl hover:bg-teal-100 dark:hover:bg-teal-900/50 text-teal-600 dark:text-teal-450 transition">
                <X className="w-4 h-4" />
              </button>
            </div>
            {formError && <p className="text-red-650 text-xs font-semibold">{formError}</p>}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Full name (Dr. ...)"
                value={newDoc.doctorName}
                onChange={e => setNewDoc(p => ({ ...p, doctorName: e.target.value }))}
                className="px-4 py-3 rounded-2xl border border-teal-200/60 dark:border-teal-900/35 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
              />
              <input
                type="text"
                placeholder="Specialization"
                value={newDoc.specialization}
                onChange={e => setNewDoc(p => ({ ...p, specialization: e.target.value }))}
                className="px-4 py-3 rounded-2xl border border-teal-200/60 dark:border-teal-900/35 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
              />
              <select
                value={newDoc.departmentId}
                onChange={e => setNewDoc(p => ({ ...p, departmentId: e.target.value }))}
                className="px-4 py-3 rounded-2xl border border-teal-200/60 dark:border-teal-900/35 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
              >
                <option value="">Select Department/Wing...</option>
                {departments.map(d => <option key={d.departmentId} value={d.departmentId}>{d.departmentName}</option>)}
              </select>
            </div>
            <div className="flex justify-end gap-3 pt-1">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-teal-200 dark:border-teal-900/30 text-teal-850 dark:text-teal-350 font-bold rounded-xl hover:bg-white dark:hover:bg-slate-900 transition text-xs">
                Cancel
              </button>
              <button
                onClick={handleAddDoctor}
                disabled={formLoading}
                className="flex items-center gap-1.5 px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-extrabold rounded-xl transition text-xs disabled:opacity-50 border border-teal-550 shadow-md"
              >
                {formLoading ? <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Check className="w-4 h-4" />}
                Confirm Register
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or specialization..."
            className="w-full pl-11 pr-4 py-3 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-primary text-slate-800 dark:text-slate-200 transition"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 sm:pb-0 scrollbar-thin">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <button
            onClick={() => setSelectedDept('all')}
            className={`flex-shrink-0 px-4 py-2 text-[10px] font-extrabold uppercase tracking-wider rounded-xl border transition ${selectedDept === 'all' ? 'bg-brand-primary text-white border-brand-primary' : 'border-slate-200 dark:border-slate-800 text-slate-655 dark:text-slate-355 bg-white dark:bg-slate-900'}`}
          >
            All
          </button>
          {departments.map(dept => (
            <button
              key={dept.departmentId}
              onClick={() => setSelectedDept(dept.departmentId.toString())}
              className={`flex-shrink-0 px-4 py-2 text-[10px] font-extrabold uppercase tracking-wider rounded-xl border transition ${selectedDept === dept.departmentId.toString() ? 'bg-brand-primary text-white border-brand-primary' : 'border-slate-200 dark:border-slate-800 text-slate-655 dark:text-slate-355 bg-white dark:bg-slate-900'}`}
            >
              {dept.departmentName}
            </button>
          ))}
        </div>
      </div>

      {/* Doctor Cards Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No Doctors Listed"
          description={search ? `No results match your search query "${search}"` : 'No doctors registered in this department yet.'}
          actionLabel={user?.role === 'Admin' ? 'Add Doctor' : undefined}
          onAction={user?.role === 'Admin' ? () => setShowForm(true) : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((doc, i) => (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              key={doc.doctorId}
            >
              <DoctorCard 
                doctor={doc} 
                onBook={user?.role === 'Patient' ? handleBook : undefined}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
