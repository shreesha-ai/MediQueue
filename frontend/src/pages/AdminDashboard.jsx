import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { apiService } from '../services/api';
import { LoadingSpinner, ErrorCard, EmptyState } from '../components/StatusComponents';
import { ResponsiveContainer, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import {
  Users, Stethoscope, Building2, Activity, RefreshCw,
  PlusCircle, X, Check, Trash2, LayoutGrid,
  ListOrdered, Search, Volume2, Megaphone, Clock, Award
} from 'lucide-react';

const DAILY_FLOW = [
  { time: '08 AM', flow: 15 },
  { time: '10 AM', flow: 45 },
  { time: '12 PM', flow: 32 },
  { time: '02 PM', flow: 58 },
  { time: '04 PM', flow: 64 },
  { time: '06 PM', flow: 20 },
];

function StatCard({ label, value, icon: Icon, color, sub }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-155 dark:border-slate-850 hover:shadow-md transition duration-300">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{label}</span>
        <div className={`w-9 h-9 ${color} rounded-xl flex items-center justify-center shadow-md`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className="text-3xl font-black text-slate-850 dark:text-white leading-none">{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-2.5 leading-none">{sub}</p>}
    </div>
  );
}

function EditDoctorModal({ doctor, departments, onClose, onSuccess }) {
  const [name, setName] = useState(doctor.doctorName || '');
  const [specialization, setSpecialization] = useState(doctor.specialization || '');
  const [departmentId, setDepartmentId] = useState(doctor.department?.departmentId || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name || !specialization || !departmentId) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await apiService.updateDoctor(doctor.doctorId, {
        doctorName: name,
        specialization,
        departmentId: parseInt(departmentId)
      });
      onSuccess();
    } catch (err) {
      setError('Failed to update doctor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-955/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-6 shadow-2xl w-full max-w-md space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-805 dark:text-white font-black">Edit Practitioner</h3>
            <p className="text-xs text-slate-500">Update wing assignment or specialty credentials</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-50 dark:hover:bg-slate-950 text-slate-400 transition focus:outline-none">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {error && <p className="text-red-505 text-xs font-semibold">{error}</p>}
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Practitioner Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-205 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-805 dark:text-slate-250 focus:ring-1 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Specialization</label>
            <input
              type="text"
              required
              value={specialization}
              onChange={e => setSpecialization(e.target.value)}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-205 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-805 dark:text-slate-250 focus:ring-1 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Wing Assignment</label>
            <select
              value={departmentId}
              onChange={e => setDepartmentId(e.target.value)}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-205 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-805 dark:text-slate-250 focus:ring-1 focus:ring-teal-500 focus:outline-none"
            >
              <option value="">Select Department Wing...</option>
              {departments.map(d => <option key={d.departmentId} value={d.departmentId}>{d.departmentName}</option>)}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 py-2.5 border border-slate-200 dark:border-slate-805 text-slate-600 dark:text-slate-400 font-bold rounded-xl text-xs uppercase tracking-wider transition hover:bg-slate-50 dark:hover:bg-slate-950"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 bg-teal-650 hover:bg-teal-700 text-white font-extrabold rounded-xl text-xs uppercase tracking-widest shadow-md transition disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [queues, setQueues] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [currentTab, setCurrentTab] = useState('analytics');
  const [patientSearch, setPatientSearch] = useState('');

  // Search & Filter state for queue table
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Emergency alerts state
  const [emergencyAlerts, setEmergencyAlerts] = useState(() => {
    return JSON.parse(localStorage.getItem('mq_emergency_alerts') || '[]');
  });
  const [customAlert, setCustomAlert] = useState('');

  // Department form
  const [showDeptForm, setShowDeptForm] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const [deptLoading, setDeptLoading] = useState(false);

  // Doctor form
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [newDoctor, setNewDoctor] = useState({ doctorName: '', specialization: '', departmentId: '' });
  const [doctorLoading, setDoctorLoading] = useState(false);

  // Editing state
  const [editingDoctor, setEditingDoctor] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [p, d, q, dept, feed] = await Promise.all([
        apiService.getPatients(),
        apiService.getDoctors(),
        apiService.getQueue(),
        apiService.getDepartments(),
        apiService.getFeedback()
      ]);
      setPatients(p);
      setDoctors(d);
      setQueues(q);
      setDepartments(dept);
      setFeedback(feed);
    } catch {
      setError('Failed to load admin logs. Please retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = sessionStorage.getItem('mq_auth_token');
    if (!token) {
      logout();
      navigate('/login', { state: { message: 'Security check failed. Please log in through the secure portal.' } });
      return;
    }
    loadAll();
  }, [loadAll, navigate, logout]);

  const broadcastAlert = async (message) => {
    if (!message.trim()) return;
    const newAlert = {
      id: Date.now(),
      message: message.trim(),
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      date: new Date().toLocaleDateString('en-IN'),
      status: 'ACTIVE'
    };
    const updated = [newAlert, ...emergencyAlerts];
    setEmergencyAlerts(updated);
    localStorage.setItem('mq_emergency_alerts', JSON.stringify(updated));
    
    // Broadcast to notifications log too
    await apiService.addNotification('Admin', null, `🚨 EMERGENCY BROADCAST: ${message.trim()}`);
    setCustomAlert('');
  };

  const clearAlert = (id) => {
    const updated = emergencyAlerts.map(a => a.id === id ? { ...a, status: 'CLEARED' } : a);
    setEmergencyAlerts(updated);
    localStorage.setItem('mq_emergency_alerts', JSON.stringify(updated));
  };

  const handleQueueStatusChange = async (queueId, newStatus) => {
    try {
      await apiService.updateQueueStatus(queueId, newStatus);
      await loadAll();
    } catch { }
  };

  const addDepartment = async () => {
    if (!newDeptName.trim()) return;
    setDeptLoading(true);
    try {
      await apiService.createDepartment({ departmentName: newDeptName.trim() });
      setNewDeptName('');
      setShowDeptForm(false);
      await loadAll();
    } finally {
      setDeptLoading(false);
    }
  };

  const addDoctor = async () => {
    if (!newDoctor.doctorName || !newDoctor.specialization || !newDoctor.departmentId) return;
    setDoctorLoading(true);
    try {
      await apiService.createDoctor(newDoctor);
      setNewDoctor({ doctorName: '', specialization: '', departmentId: '' });
      setShowDoctorForm(false);
      await loadAll();
    } finally {
      setDoctorLoading(false);
    }
  };

  const handleDeleteDepartment = async (departmentId) => {
    const activeDocs = doctors.filter(d => d.department?.departmentId === departmentId);
    if (activeDocs.length > 0) {
      if (!window.confirm(`Warning: This department wing has ${activeDocs.length} assigned doctor(s). Deleting it will leave them without an assigned wing. Proceed?`)) {
        return;
      }
    } else {
      if (!window.confirm("Are you sure you want to delete this department wing?")) {
        return;
      }
    }
    try {
      await apiService.deleteDepartment(departmentId);
      await loadAll();
    } catch (err) {
      setError('Failed to delete department.');
    }
  };

  if (loading) return <LoadingSpinner message="Loading hospital admin logs..." />;
  if (error) return <ErrorCard title="Admin logs error" message={error} onRetry={loadAll} />;

  const openQueues = queues.filter(q => q.status !== 'COMPLETED');
  const activeQueues = queues.filter(q => q.status === 'ACTIVE');
  const waitingQueues = queues.filter(q => q.status === 'WAITING');
  const completedVisitsToday = queues.filter(q => q.status === 'COMPLETED').length;

  const totalWaiting = waitingQueues.length;
  const averageWaitTimeMins = totalWaiting * 12;

  // Filter queues based on query and status filter
  const filteredQueues = queues.filter(entry => {
    const matchesSearch = 
      entry.queueNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.appointment?.patient?.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.appointment?.doctor?.doctorName?.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = statusFilter === 'ALL' || entry.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-50 dark:bg-emerald-955/20 text-emerald-700 dark:text-emerald-400 border-emerald-150';
      case 'COMPLETED':
        return 'bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-205 dark:border-slate-800';
      default:
        return 'bg-amber-50 dark:bg-amber-955/20 text-amber-700 dark:text-amber-400 border-amber-150';
    }
  };

  const getDeptStats = (deptId) => {
    const deptQueues = queues.filter(q => q.appointment?.doctor?.department?.departmentId === deptId);
    const waiting = deptQueues.filter(q => q.status === 'WAITING').length;
    const active = deptQueues.filter(q => q.status === 'ACTIVE').length;
    const waitTime = waiting * 12;
    let health = 'GREEN';
    let healthColor = 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (waitTime > 30) {
      health = 'CRITICAL';
      healthColor = 'text-red-500 bg-red-500/10 border-red-500/20 animate-pulse';
    } else if (waitTime > 15) {
      health = 'WARNING';
      healthColor = 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    }
    return { waiting, active, waitTime, health, healthColor };
  };

  const deptRecommendations = departments.map(d => {
    const stats = getDeptStats(d.departmentId);
    return { ...d, ...stats };
  }).sort((a, b) => b.waitTime - a.waitTime);

  const busiestDept = deptRecommendations.find(d => d.waitTime > 0) || deptRecommendations[0];
  const recommendedDept = [...deptRecommendations].reverse().find(d => d.waitTime >= 0) || deptRecommendations[deptRecommendations.length - 1];

  const filteredPatients = patients.filter(p => {
    return p.patientName?.toLowerCase().includes(patientSearch.toLowerCase()) ||
           p.phoneNumber?.includes(patientSearch);
  });

  // Dynamically compute department stats for BarChart workload analytics
  const dynamicDeptAnalytics = departments.map(d => {
    const deptQueues = queues.filter(q => q.appointment?.doctor?.department?.departmentId === d.departmentId);
    const completedCount = deptQueues.filter(q => q.status === 'COMPLETED').length;
    const activeCount = deptQueues.filter(q => q.status === 'WAITING' || q.status === 'ACTIVE').length;
    return {
      name: d.departmentName,
      consultations: completedCount + 2, // baseline offset for visualization rendering
      activeQueues: activeCount
    };
  });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-855 dark:text-white tracking-tight">Admin Console</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Hospital-wide logistics audit, department setup, and token tracker.</p>
        </div>
        <button onClick={loadAll} className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 transition flex items-center gap-2 text-xs font-bold">
          <RefreshCw className="w-4 h-4" />
          Synchronize Log
        </button>
      </div>

      {/* Tab Selectors */}
      <div className="flex border-b border-slate-205 dark:border-slate-805 gap-2">
        {[
          { id: 'analytics', label: 'Operations & Analytics' },
          { id: 'queues', label: 'Live Queue Monitor' },
          { id: 'patients', label: 'Patient Registry Log' },
          { id: 'feedback', label: 'Feedback & Reviews' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setCurrentTab(tab.id)}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
              currentTab === tab.id
                ? 'border-teal-600 text-teal-650 font-black border-teal-600'
                : 'border-transparent text-slate-400 hover:text-slate-650 dark:hover:text-slate-205'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {currentTab === 'analytics' && (
        <>
          {/* Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Patients" value={patients.length} icon={Users} color="bg-teal-500/10 text-teal-700 dark:bg-teal-950/30 dark:text-teal-400" sub="Registered patients" />
            <StatCard label="Doctors Duty" value={doctors.length} icon={Stethoscope} color="bg-teal-600/10 text-teal-600 dark:bg-teal-950/30 dark:text-teal-400" sub="Active practitioners" />
            <StatCard label="Active Queues" value={openQueues.length} icon={ListOrdered} color="bg-amber-600/10 text-amber-600 dark:bg-amber-955/30 dark:text-amber-400" sub={`Est. Wait: ${averageWaitTimeMins} mins (${totalWaiting} waiting)`} />
            <StatCard label="Completed Visits" value={completedVisitsToday} icon={Check} color="bg-emerald-650/10 text-emerald-600 dark:bg-emerald-955/30 dark:text-emerald-450" sub="Consultations today" />
          </div>

          {/* Smart Suggestions & Hospital Insights Banner */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-teal-50/30 dark:bg-teal-950/10 border border-teal-205/50 dark:border-teal-900/20 rounded-3xl p-5 shadow-sm">
            <div>
              <h3 className="text-xs font-bold text-teal-800 dark:text-teal-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                💡 Smart Queue Suggestions
              </h3>
              <p className="text-xs text-slate-655 dark:text-slate-400 leading-relaxed font-semibold">
                {busiestDept && busiestDept.waitTime > 0 ? (
                  <>
                    <strong className="text-teal-900 dark:text-teal-300">{busiestDept.departmentName}</strong> wing is currently experiencing peak traffic (wait: <strong className="text-red-500">{busiestDept.waitTime}m</strong>). We recommend directing new patient arrivals to the less crowded <strong className="text-teal-900 dark:text-teal-300">{recommendedDept?.departmentName || 'Dermatology'}</strong> wing (wait: <strong className="text-emerald-500">{recommendedDept?.waitTime || 0}m</strong>) or scheduling after 02:00 PM.
                  </>
                ) : (
                  "All department wings are currently operating within nominal parameters. Waiting times are under 10 minutes."
                )}
              </p>
            </div>
            <div className="border-t md:border-t-0 md:border-l border-teal-100 dark:border-teal-900/30 pt-4 md:pt-0 md:pl-5 flex flex-col justify-center">
              <p className="text-[10px] font-bold text-teal-800 dark:text-teal-400 uppercase tracking-wide">Wing Health Summary</p>
              <div className="flex flex-wrap items-center gap-4 mt-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                  Nominal: {deptRecommendations.filter(d => d.health === 'GREEN').length}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold">
                  <span className="w-2 h-2 bg-amber-500 rounded-full" />
                  Warning: {deptRecommendations.filter(d => d.health === 'WARNING').length}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold">
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  Critical: {deptRecommendations.filter(d => d.health === 'CRITICAL').length}
                </div>
              </div>
            </div>
          </div>

          {/* Emergency Alert Broadcaster Widget */}
          <div className="bg-white dark:bg-slate-900 border border-red-200/50 dark:border-red-955/35 rounded-3xl p-6 shadow-sm relative overflow-hidden">
            {/* Flashing Alert Top Line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-red-500 animate-pulse" />
            
            <div className="flex items-center gap-2 mb-4">
              <Megaphone className="w-5 h-5 text-red-500 animate-bounce" />
              <h3 className="text-sm font-black text-slate-855 dark:text-white tracking-tight">Emergency Alerts Broadcaster</h3>
              <span className="ml-auto text-[9px] font-bold text-red-500 dark:text-red-400 uppercase tracking-widest bg-red-50 dark:bg-red-955/20 border border-red-150 dark:border-red-900/30 px-2 py-0.5 rounded-full animate-pulse">Critical Control</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Broadcast Form */}
              <div className="md:col-span-7 space-y-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Broadcast critical emergency announcements hospital-wide. Alerts will register in the event logs.</p>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customAlert}
                    onChange={(e) => setCustomAlert(e.target.value)}
                    placeholder="Enter custom alert (e.g. Cardiac Alert in Wing B)..."
                    className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-red-500 bg-slate-50/50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors"
                  />
                  <button
                    onClick={() => broadcastAlert(customAlert)}
                    disabled={!customAlert.trim()}
                    className="px-4 py-2.5 bg-red-650 hover:bg-red-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition flex items-center gap-1.5 shadow-md shadow-red-500/10 disabled:opacity-50"
                  >
                    <Volume2 className="w-4 h-4" />
                    Broadcast
                  </button>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Quick Presets</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Code Blue - Cardiology Wing A',
                      'Code Red - Emergency Dept',
                      'Power Outage - Backup Online',
                      'Extreme Wait Times - Wing B'
                    ].map(preset => (
                      <button
                        key={preset}
                        onClick={() => broadcastAlert(preset)}
                        className="text-[10px] font-bold text-red-700 hover:text-white border border-red-205 dark:border-red-900/35 hover:bg-red-650 bg-red-50/50 dark:bg-red-955/15 rounded-xl px-3 py-1.5 transition"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Broadcast Log */}
              <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-850 pt-4 md:pt-0 md:pl-6 flex flex-col">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <p className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider">Recent Broadcast History</p>
                </div>

                <div className="flex-1 overflow-y-auto max-h-[140px] space-y-2.5 pr-1">
                  {emergencyAlerts.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center py-6 text-center">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">No active broadcasts</span>
                    </div>
                  ) : (
                    emergencyAlerts.map(alert => (
                      <div key={alert.id} className="flex items-start justify-between gap-3 p-3 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-150 dark:border-slate-850 transition">
                        <div className="space-y-1 min-w-0 flex-1">
                          <p className={`text-xs font-bold leading-normal truncate ${alert.status === 'ACTIVE' ? 'text-red-650 dark:text-red-400' : 'text-slate-500'}`}>
                            {alert.message}
                          </p>
                          <p className="text-[9px] text-slate-400 font-semibold">{alert.date} @ {alert.timestamp}</p>
                        </div>
                        {alert.status === 'ACTIVE' ? (
                          <button
                            onClick={() => clearAlert(alert.id)}
                            className="text-[9px] font-bold text-slate-550 hover:text-emerald-600 border border-slate-200 dark:border-slate-800 hover:border-emerald-200 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 px-2 py-0.5 rounded-lg transition shrink-0"
                          >
                            Clear
                          </button>
                        ) : (
                          <span className="text-[9px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-900 border border-slate-205 dark:border-slate-850 px-2 py-0.5 rounded-lg shrink-0">Cleared</span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Analytics Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Dept chart (Workload Analytics) */}
            <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-855 rounded-3xl p-6 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4">Volume by Department Wing</h3>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dynamicDeptAnalytics} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '11px' }} />
                    <Bar dataKey="consultations" fill="#14B8A6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Attendance Flow Chart */}
            <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-855 rounded-3xl p-6 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4">Patient Flow Intensity</h3>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={DAILY_FLOW} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="flowGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#14B8A6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '11px' }} />
                    <Area type="monotone" dataKey="flow" stroke="#14B8A6" strokeWidth={2} fillOpacity={1} fill="url(#flowGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Two Columns: Department & Doctor Setup */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Department Panel */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-850 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-105 dark:border-slate-850">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-purple-500" />
                  Wings / Departments
                </h2>
                <button
                  onClick={() => setShowDeptForm(!showDeptForm)}
                  className="flex items-center gap-1.5 text-[10px] font-bold text-purple-650 dark:text-purple-400 bg-purple-50 dark:bg-purple-955/20 border border-purple-200 dark:border-purple-900/30 px-3 py-1.5 rounded-xl transition"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Add Wing
                </button>
              </div>

              {showDeptForm && (
                <div className="px-6 py-4 bg-purple-50/50 dark:bg-purple-950/10 border-b border-purple-100 dark:border-purple-900/20 flex items-center gap-3">
                  <input
                    type="text"
                    value={newDeptName}
                    onChange={e => setNewDeptName(e.target.value)}
                    placeholder="Name (e.g. Oncology, Neurology)..."
                    className="flex-1 px-3 py-2 text-sm rounded-xl border border-purple-200 dark:border-purple-900/30 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-955 text-slate-800 dark:text-slate-100"
                  />
                  <button
                    onClick={addDepartment}
                    disabled={deptLoading || !newDeptName.trim()}
                    className="p-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition disabled:opacity-40"
                  >
                    {deptLoading ? <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Check className="w-4 h-4" />}
                  </button>
                  <button onClick={() => setShowDeptForm(false)} className="p-2 text-slate-405 hover:text-slate-600 rounded-xl hover:bg-white dark:hover:bg-slate-900 transition">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="divide-y divide-slate-100 dark:divide-slate-850 max-h-56 overflow-y-auto">
                {deptRecommendations.map(dept => (
                  <div key={dept.departmentId} className="flex items-center justify-between px-6 py-3 hover:bg-slate-50 dark:hover:bg-slate-950/20 transition">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 dark:bg-purple-955/35 rounded-lg flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-slate-805 dark:text-slate-205">{dept.departmentName}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border ${dept.healthColor}`}>
                            {dept.health}
                          </span>
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-semibold">Est. Wait: {dept.waitTime}m</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mr-2">
                        {doctors.filter(d => d.department?.departmentId === dept.departmentId).length} STAFF
                      </span>
                      <button
                        onClick={() => handleDeleteDepartment(dept.departmentId)}
                        className="p-1 text-slate-400 hover:text-red-500 transition"
                        title="Delete Department Wing"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Doctor Setup Panel */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-850 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-105 dark:border-slate-855">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-teal-600" />
                  Staff Members / Doctors
                </h2>
                <button
                  onClick={() => setShowDoctorForm(!showDoctorForm)}
                  className="flex items-center gap-1.5 text-[10px] font-bold text-teal-650 dark:text-teal-400 bg-teal-550/10 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-900/30 px-3 py-1.5 rounded-xl transition"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Add Practitioner
                </button>
              </div>

              {showDoctorForm && (
                <div className="px-6 py-4 bg-teal-50/50 dark:bg-teal-955/10 border-b border-teal-100 dark:border-teal-900/20 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Practitioner Name (Dr. ...)"
                      value={newDoctor.doctorName}
                      onChange={e => setNewDoctor(p => ({ ...p, doctorName: e.target.value }))}
                      className="px-3 py-2 text-sm rounded-xl border border-teal-200 dark:border-teal-900/30 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white dark:bg-slate-950 text-slate-850 dark:text-slate-100"
                    />
                    <input
                      type="text"
                      placeholder="Specialization"
                      value={newDoctor.specialization}
                      onChange={e => setNewDoctor(p => ({ ...p, specialization: e.target.value }))}
                      className="px-3 py-2 text-sm rounded-xl border border-teal-205 dark:border-teal-900/30 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white dark:bg-slate-950 text-slate-855 dark:text-slate-100"
                    />
                  </div>
                  <div className="flex gap-3">
                    <select
                      value={newDoctor.departmentId}
                      onChange={e => setNewDoctor(p => ({ ...p, departmentId: e.target.value }))}
                      className="flex-1 px-3 py-2 text-sm rounded-xl border border-teal-200 dark:border-teal-900/30 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white dark:bg-slate-950 text-slate-850 dark:text-slate-205"
                    >
                      <option value="">Select Wing...</option>
                      {departments.map(d => <option key={d.departmentId} value={d.departmentId}>{d.departmentName}</option>)}
                    </select>
                    <button
                      onClick={addDoctor}
                      disabled={doctorLoading || !newDoctor.doctorName || !newDoctor.specialization || !newDoctor.departmentId}
                      className="p-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl transition disabled:opacity-40 flex-shrink-0"
                    >
                      {doctorLoading ? <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Check className="w-4 h-4" />}
                    </button>
                    <button onClick={() => setShowDoctorForm(false)} className="p-2 text-slate-400 hover:text-slate-655 rounded-xl hover:bg-white dark:hover:bg-slate-900 transition">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="divide-y divide-slate-100 dark:divide-slate-850 max-h-56 overflow-y-auto">
                {doctors.map(doc => (
                  <div key={doc.doctorId} className="flex items-center justify-between px-6 py-3 hover:bg-slate-50 dark:hover:bg-slate-950/20 transition">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-teal-100 dark:bg-teal-955/35 rounded-lg flex items-center justify-center text-teal-750 dark:text-teal-400 text-xs font-bold">
                        {doc.doctorName?.replace('Dr. ', '').split(' ').map(n => n[0]).slice(0, 2).join('')}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-805 dark:text-slate-200 truncate">{doc.doctorName}</p>
                        <p className="text-[10px] text-slate-455 text-slate-400 truncate">{doc.specialization}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-855 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider mr-2">
                        {doc.department?.departmentName || 'General'}
                      </span>
                      <button
                        onClick={() => setEditingDoctor(doc)}
                        className="text-[10px] font-bold text-teal-650 hover:text-teal-700 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded hover:bg-slate-50 dark:hover:bg-slate-950 transition"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {currentTab === 'queues' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-3xl shadow-sm overflow-hidden p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-455 text-slate-400 flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-primary" />
              Global Queue Controller
            </h2>
            
            <div className="flex flex-col sm:flex-row gap-2.5">
              {/* Search Input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search token, patient..."
                  className="pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-205 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-primary bg-slate-50/50 dark:bg-slate-950 text-slate-800 dark:text-slate-205 w-full sm:w-56"
                />
              </div>
              {/* Status Filter Tabs */}
              <div className="flex border border-slate-205 dark:border-slate-800 rounded-xl overflow-hidden text-xs bg-slate-50/50 dark:bg-slate-955 p-0.5">
                {['ALL', 'WAITING', 'ACTIVE', 'COMPLETED'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setStatusFilter(tab)}
                    className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase tracking-wider transition ${statusFilter === tab ? 'bg-teal-605 bg-teal-600 text-white shadow' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredQueues.length === 0 ? (
            <EmptyState title="No Records Match" description="Try adjusting your filters or search query." />
          ) : (
            <div className="overflow-x-auto border border-slate-105 dark:border-slate-800 rounded-2xl">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left border-b border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-955/50">
                    <th className="px-5 py-3 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Token</th>
                    <th className="px-5 py-3 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Patient Details</th>
                    <th className="px-5 py-3 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Attending Doctor</th>
                    <th className="px-5 py-3 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Schedule Time</th>
                    <th className="px-5 py-3 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Status</th>
                    <th className="px-5 py-3 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {filteredQueues.map(entry => (
                    <tr key={entry.queueId} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition">
                      <td className="px-5 py-3.5 font-bold text-slate-800 dark:text-slate-100">{entry.queueNumber}</td>
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-slate-805 dark:text-slate-205">{entry.appointment?.patient?.patientName}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Age: {entry.appointment?.patient?.age} • {entry.appointment?.patient?.gender}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-slate-805 dark:text-slate-205">{entry.appointment?.doctor?.doctorName}</p>
                        <p className="text-[10px] text-slate-405 mt-0.5">{entry.appointment?.doctor?.specialization}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-slate-600 dark:text-slate-350">{entry.appointment?.appointmentTime}</td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center px-3.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getStatusBadge(entry.status)}`}>
                          {entry.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <select
                          value={entry.status}
                          onChange={e => handleQueueStatusChange(entry.queueId, e.target.value)}
                          className="px-2 py-1 text-xs rounded-lg border border-slate-205 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:ring-1 focus:ring-brand-primary focus:outline-none"
                        >
                          {['WAITING', 'ACTIVE', 'COMPLETED', 'PAUSED', 'SKIPPED'].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {currentTab === 'patients' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-3xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-455 text-slate-450 flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-primary" />
              Patient Records Database
            </h2>
          </div>
          
          <div className="space-y-4">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={patientSearch}
                onChange={e => setPatientSearch(e.target.value)}
                placeholder="Search patient registry by name or contact number..."
                className="pl-9 pr-4 py-2 w-full text-xs rounded-xl border border-slate-205 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-primary"
              />
            </div>
            
            {filteredPatients.length === 0 ? (
              <EmptyState title="No Patients Found" description="Try adjusting your search criteria." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredPatients.map(pat => {
                  const patAppts = queues.filter(q => q.appointment?.patient?.patientId === pat.patientId).map(q => q.appointment);
                  return (
                    <div key={pat.patientId} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 flex items-center justify-center text-slate-500 font-bold text-xs flex-shrink-0">
                          {pat.patientName?.split(' ').map(n=>n[0]).slice(0,2).join('')}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-none">{pat.patientName}</h4>
                          <p className="text-[10px] text-slate-400 mt-1.5 uppercase font-bold tracking-wide">ID: #{pat.patientId} • Age: {pat.age} • {pat.gender}</p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-550 mt-1 font-semibold">Contact: {pat.phoneNumber}</p>
                        </div>
                      </div>
                      
                      <div className="border-t border-slate-100 dark:border-slate-850/50 pt-3">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Visitations Log ({patAppts.length})</p>
                        {patAppts.length === 0 ? (
                          <p className="text-[10px] text-slate-400">No visitation history found in archive.</p>
                        ) : (
                          <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                            {patAppts.map(ap => (
                              <div key={ap.appointmentId} className="text-xs flex items-center justify-between py-1 border-b border-slate-50/50 dark:border-slate-850/20 last:border-0">
                                <div>
                                  <p className="font-semibold text-slate-705 dark:text-slate-300">{ap.doctor?.doctorName}</p>
                                  <p className="text-[9px] text-slate-400">{ap.appointmentDate} at {ap.appointmentTime}</p>
                                </div>
                                <span className={`text-[8px] font-bold uppercase px-2 py-0.5 rounded border ${
                                  ap.status === 'Completed' 
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-250 dark:bg-emerald-950/20 dark:text-emerald-450' 
                                    : ap.status === 'Cancelled'
                                      ? 'bg-red-50 text-red-705 border-red-200/50 dark:bg-red-955/20 dark:text-red-400'
                                      : 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-955/20 dark:text-teal-450'
                                }`}>{ap.status}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {currentTab === 'feedback' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-855 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-brand-primary animate-pulse" />
              Patient Feedback & Practitioner Reviews
            </h2>
            <span className="bg-brand-50 dark:bg-brand-950/20 text-brand-700 dark:text-teal-400 text-[10px] font-bold px-2 py-0.5 rounded">
              {feedback.length} SUBMISSIONS
            </span>
          </div>

          {feedback.length === 0 ? (
            <EmptyState title="No Reviews Submitted" description="No patient feedback has been submitted yet." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {feedback.map(item => (
                <div key={item.feedbackId} className="bg-slate-50/50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850 rounded-2xl p-4 space-y-3 hover:shadow-sm transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-teal-650" />
                        Attending: {item.doctorName}
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-1">Submitted by: <strong className="text-slate-700 dark:text-slate-300">{item.patientName}</strong></p>
                    </div>
                    <div className="flex items-center text-amber-500 text-sm font-bold">
                      {'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}
                      <span className="ml-1 text-xs text-slate-500">({item.rating})</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-655 dark:text-slate-350 italic bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3 rounded-xl">
                    "{item.comments || 'No comments left.'}"
                  </p>
                  <p className="text-[9px] text-slate-400 font-semibold text-right">{item.date}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Editing Modal */}
      {editingDoctor && (
        <EditDoctorModal
          doctor={editingDoctor}
          departments={departments}
          onClose={() => setEditingDoctor(null)}
          onSuccess={() => {
            setEditingDoctor(null);
            loadAll();
          }}
        />
      )}
    </div>
  );
}
