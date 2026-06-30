import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../App';
import { apiService } from '../services/api';
import { LoadingSpinner, ErrorCard, EmptyState } from '../components/StatusComponents';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import {
  Users, Clock, CheckCircle, ChevronRight, RefreshCw,
  Play, SkipForward, Stethoscope, Calendar, Activity, TrendingUp, X, Award, AlertCircle
} from 'lucide-react';

const MOCK_ANALYTICS = [
  { time: '09 AM', consultations: 3, avgWait: 10 },
  { time: '10 AM', consultations: 5, avgWait: 14 },
  { time: '11 AM', consultations: 7, avgWait: 16 },
  { time: '12 PM', consultations: 4, avgWait: 11 },
  { time: '02 PM', consultations: 6, avgWait: 13 },
  { time: '03 PM', consultations: 9, avgWait: 18 },
  { time: '04 PM', consultations: 4, avgWait: 12 },
];

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIME_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM'
];

function PatientHistoryModal({ patientId, patientName, appointments, onClose }) {
  const patientHistory = appointments.filter(
    a => String(a.patient?.patientId) === String(patientId) && a.status === 'Completed'
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-black">{patientName}</h3>
            <p className="text-xs text-slate-500">Medical Record History & Prescriptions</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition focus:outline-none">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {patientHistory.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-6">No previous completed consultations found for this patient.</p>
          ) : (
            <div className="relative border-l border-slate-200 pl-6 ml-4 space-y-6">
              {patientHistory.map(apt => (
                <div key={apt.appointmentId} className="relative">
                  <div className="absolute -left-9 top-1.5 w-6 h-6 rounded-full bg-success/10 border border-success flex items-center justify-center text-success text-xs font-bold">
                    ✓
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-2">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                      <div>
                        <p className="text-xs font-bold text-slate-700">{apt.doctor?.doctorName}</p>
                        <p className="text-[10px] text-slate-500">{apt.doctor?.specialization}</p>
                      </div>
                      <span className="text-[10px] text-slate-500 bg-white px-2.5 py-0.5 rounded border border-slate-200 font-semibold">
                        {apt.appointmentDate}
                      </span>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Diagnosis / Prescription</p>
                      <p className="text-xs text-slate-600 italic mt-1 bg-white p-2.5 rounded-xl border border-slate-150 leading-relaxed">
                        {apt.notes || 'No prescription notes added.'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ConsultationNotesModal({ activeQueue, onComplete, onClose }) {
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onComplete(notes);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 w-full max-w-md space-y-4">
        <div>
          <h3 className="text-lg font-bold">Complete Consultation</h3>
          <p className="text-xs text-slate-500 mt-1">Please enter prescriptions, diagnostic notes, and return instructions for <strong>{activeQueue.appointment?.patient?.patientName}</strong>.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Prescription & Consultation Notes</label>
            <textarea
              required
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Paracetamol 500mg (1-0-1) for 3 days. Rest. Review in 1 week if fever persists."
              rows="5"
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 w-full text-slate-800 dark:text-white"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="bg-transparent border border-teal-600 text-teal-600 hover:bg-teal-50 font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 flex-1 text-xs uppercase tracking-wider"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 flex-1 text-xs uppercase tracking-widest"
            >
              {loading ? 'Submitting...' : 'Complete Consultation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [queues, setQueues] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  // UI state variables
  const [activeTab, setActiveTab] = useState('console');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [selectedDays, setSelectedDays] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [availabilitySuccess, setAvailabilitySuccess] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [q, a, docs] = await Promise.all([
        apiService.getQueue(),
        apiService.getAppointments(),
        apiService.getDoctors()
      ]);
      setQueues(q);
      setAppointments(a);
      const profile = docs.find(
        d => String(d.doctorId) === String(user?.id) ||
             d.doctorName?.toLowerCase() === user?.name?.toLowerCase()
      );
      setDoctorProfile(profile);
    } catch {
      setError('Failed to load doctor consultation data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    if (doctorProfile) {
      // parse days
      const days = [];
      const daysStr = doctorProfile.availableDays || '';
      if (daysStr.includes('Mon')) days.push('Monday');
      if (daysStr.includes('Tue')) days.push('Tuesday');
      if (daysStr.includes('Wed')) days.push('Wednesday');
      if (daysStr.includes('Thu')) days.push('Thursday');
      if (daysStr.includes('Fri')) days.push('Friday');
      if (daysStr.includes('Sat')) days.push('Saturday');
      if (daysStr.includes('Sun')) days.push('Sunday');
      setSelectedDays(days);

      // slots
      setSelectedSlots(doctorProfile.availableTimeSlots || []);
    }
  }, [doctorProfile]);

  const getPriorityWeight = (priority) => {
    switch (priority) {
      case 'Emergency': return 3;
      case 'Urgent': return 2;
      default: return 1;
    }
  };

  // Filter queue entries for this doctor
  const myQueues = queues.filter(
    q => String(q.appointment?.doctor?.doctorId) === String(user?.id) ||
         q.appointment?.doctor?.doctorName?.toLowerCase() === user?.name?.toLowerCase()
  );

  const waitingQueue = myQueues.filter(q => q.status === 'WAITING');
  const activeQueue = myQueues.find(q => q.status === 'ACTIVE' || q.status === 'PAUSED');
  const completedToday = myQueues.filter(q => q.status === 'COMPLETED');

  // Sorted list: Emergency priority weight -> Chronological
  const sortedWaitingQueue = [...waitingQueue].sort((a, b) => {
    const weightA = getPriorityWeight(a.priority || a.appointment?.priority || 'Normal');
    const weightB = getPriorityWeight(b.priority || b.appointment?.priority || 'Normal');
    if (weightB !== weightA) {
      return weightB - weightA;
    }
    return a.queueId - b.queueId;
  });

  const skipActive = async () => {
    if (!activeQueue) return;
    setActionLoading(true);
    try {
      await apiService.updateQueueStatus(activeQueue.queueId, 'SKIPPED');
      if (waitingQueue.length > 0) {
        const sorted = [...waitingQueue].sort((a, b) => {
          const weightA = getPriorityWeight(a.priority || a.appointment?.priority || 'Normal');
          const weightB = getPriorityWeight(b.priority || b.appointment?.priority || 'Normal');
          if (weightB !== weightA) return weightB - weightA;
          return a.queueId - b.queueId;
        });
        const next = sorted[0];
        await apiService.updateQueueStatus(next.queueId, 'ACTIVE');
      }
      await loadData();
    } catch (err) {
      setError('Failed to skip patient.');
    } finally {
      setActionLoading(false);
    }
  };

  const togglePause = async () => {
    if (!activeQueue) return;
    setActionLoading(true);
    try {
      const nextStatus = activeQueue.status === 'PAUSED' ? 'ACTIVE' : 'PAUSED';
      await apiService.updateQueueStatus(activeQueue.queueId, nextStatus);
      await loadData();
    } catch (err) {
      setError('Failed to toggle queue pause.');
    } finally {
      setActionLoading(false);
    }
  };

  const callNextPatient = async () => {
    setActionLoading(true);
    try {
      if (activeQueue) {
        await apiService.updateQueueStatus(activeQueue.queueId, 'COMPLETED');
      }
      if (waitingQueue.length > 0) {
        const sorted = [...waitingQueue].sort((a, b) => {
          const weightA = getPriorityWeight(a.priority || a.appointment?.priority || 'Normal');
          const weightB = getPriorityWeight(b.priority || b.appointment?.priority || 'Normal');
          if (weightB !== weightA) return weightB - weightA;
          return a.queueId - b.queueId;
        });
        const next = sorted[0];
        await apiService.updateQueueStatus(next.queueId, 'ACTIVE');
      }
      await loadData();
    } catch (err) {
      setError('Failed to update queue flow. Please retry.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteConsultation = async (notes) => {
    if (!activeQueue) return;
    setActionLoading(true);
    try {
      await apiService.updateQueueStatus(activeQueue.queueId, 'COMPLETED', notes);
      await loadData();
    } catch (err) {
      setError('Failed to complete consultation.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdatePriority = async (queueId, nextPriority) => {
    setActionLoading(true);
    try {
      await apiService.updateQueuePriority(queueId, nextPriority);
      const entry = queues.find(q => q.queueId === queueId);
      if (entry && entry.appointment?.patient?.patientId) {
        await apiService.addNotification('Patient', entry.appointment.patient.patientId, `🔔 Your queue priority has been updated to "${nextPriority}" by the clinician.`);
      }
      await loadData();
    } catch (err) {
      setError('Failed to update priority.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleDay = (day) => {
    setSelectedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleToggleSlot = (slot) => {
    setSelectedSlots(prev => 
      prev.includes(slot) ? prev.filter(s => s !== slot) : [...prev, slot]
    );
  };

  const handleSaveAvailability = async () => {
    if (!doctorProfile) return;
    setActionLoading(true);
    try {
      const shortDays = selectedDays.map(d => d.slice(0, 3)).join(', ');
      await apiService.updateDoctorAvailability(doctorProfile.doctorId, {
        availableDays: shortDays || 'Mon–Sat',
        availableTimeSlots: selectedSlots
      });
      await loadData();
      setAvailabilitySuccess(true);
      setTimeout(() => setAvailabilitySuccess(false), 3000);
    } catch (err) {
      setError('Failed to update availability.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading your clinician dashboard..." />;
  if (error) return <ErrorCard title="Clinician Error" message={error} onRetry={loadData} />;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Toast banner for Availability update */}
      {availabilitySuccess && (
        <div className="fixed bottom-6 right-6 z-50 bg-success text-white px-5 py-3 rounded-2xl shadow-xl font-bold flex items-center gap-2 border border-success">
          <CheckCircle className="w-5 h-5" />
          Availability slots updated successfully!
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Dr. {user?.name?.replace('Dr. ', '')}'s Dashboard
          </h1>
          <p className="text-slate-500 text-sm mt-1">Manage consultation logs and call next patient tokens.</p>
        </div>
        <button onClick={loadData} className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-500 transition">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Stats Counters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Waiting in Queue', value: sortedWaitingQueue.length, icon: Clock, color: 'bg-warning/10 text-warning', shadow: 'border-warning/30' },
          { label: 'Active Status', value: activeQueue ? (activeQueue.status === 'PAUSED' ? 'Paused' : 'Active') : 'Standby', icon: Activity, color: activeQueue?.status === 'PAUSED' ? 'bg-error/10 text-error' : 'bg-success/10 text-success', shadow: 'border-success/30' },
          { label: 'Completed Today', value: completedToday.length, icon: CheckCircle, color: 'bg-brand-primary/10 text-brand-primary', shadow: 'border-brand-primary/30' },
          { label: 'Avg Consultation Time', value: '12.5 mins', icon: Clock, color: 'bg-purple-600/10 text-purple-600', shadow: 'border-purple-600/30' },
        ].map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${stat.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-black leading-none">{stat.value}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tab Selector */}
      <div className="flex border-b border-slate-200 gap-2">
        {[
          { id: 'console', label: 'Clinician Console' },
          { id: 'availability', label: 'Availability Settings' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
              activeTab === tab.id
                ? 'border-brand-primary text-brand-primary'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'console' ? (
        /* Console View */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left 2 Cols: ACTIVE CONSULTATION & QUEUE */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Active Consultation Console */}
            <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-success" />
                Active Consultation Console
              </h2>
              {activeQueue ? (
                <div className="bg-success/5 border border-success/20 rounded-2xl p-5 mt-2">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="relative flex-shrink-0">
                        <div className="w-14 h-14 bg-success text-white rounded-2xl flex items-center justify-center font-black text-lg shadow-lg shadow-success/10">
                          {activeQueue.appointment?.patient?.patientName?.split(' ').map(n=>n[0]).slice(0,2).join('')}
                        </div>
                        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-success" />
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] font-black text-success uppercase tracking-widest bg-success/10 px-2 py-0.5 rounded">Current Visit</span>
                        <h3 
                          onClick={() => setSelectedPatient(activeQueue.appointment?.patient)}
                          className="text-lg font-black mt-1 leading-none cursor-pointer hover:underline flex items-center gap-1.5"
                          title="Click to view history timeline"
                        >
                          {activeQueue.appointment?.patient?.patientName}
                          <Award className="w-4 h-4 text-brand-primary" />
                        </h3>
                        <p className="text-xs text-slate-500 mt-1.5">
                          Token: <strong className="text-slate-700">{activeQueue.queueNumber}</strong> • Appt: <strong className="text-slate-700">{activeQueue.appointment?.appointmentTime}</strong>
                          {activeQueue.priority && activeQueue.priority !== 'Normal' && (
                            <span className={`ml-2 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                              activeQueue.priority === 'Emergency' ? 'bg-error/10 text-error border border-error/20 animate-pulse' : 'bg-warning/10 text-warning'
                            }`}>
                              {activeQueue.priority}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setShowNotesModal(true)}
                        disabled={actionLoading}
                        className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 text-xs"
                      >
                        Complete Visit
                      </button>
                      <button
                        onClick={togglePause}
                        disabled={actionLoading}
                        className={`px-3.5 py-2.5 font-bold text-xs rounded-xl transition disabled:opacity-50 border ${
                          activeQueue.status === 'PAUSED'
                            ? 'bg-warning text-white border-warning'
                            : 'bg-white border-slate-200 text-warning hover:bg-warning/10'
                        }`}
                      >
                        {activeQueue.status === 'PAUSED' ? 'Resume Queue' : 'Pause Queue'}
                      </button>
                      <button
                        onClick={skipActive}
                        disabled={actionLoading}
                        className="px-3.5 py-2.5 bg-error/10 border border-error/20 text-error hover:bg-error/20 rounded-xl transition disabled:opacity-50 font-bold text-xs"
                      >
                        Skip
                      </button>
                      <button
                        onClick={callNextPatient}
                        disabled={actionLoading || sortedWaitingQueue.length === 0}
                        className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 text-xs"
                      >
                        {actionLoading ? <span className="animate-spin inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full" /> : <SkipForward className="w-3.5 h-3.5" />}
                        Call Next
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border border-dashed border-slate-200 rounded-2xl p-8 text-center bg-slate-50/50">
                  <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-200/40">
                    <Stethoscope className="w-5 h-5 text-slate-400" />
                  </div>
                  <p className="text-sm font-bold text-slate-700">Console Standby</p>
                  <p className="text-xs text-slate-400 mt-1 mb-5">No active consultation currently open.</p>
                  <button
                    onClick={callNextPatient}
                    disabled={actionLoading || sortedWaitingQueue.length === 0}
                    className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 text-xs"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {sortedWaitingQueue.length > 0 ? 'Call First Patient' : 'Empty Queue'}
                  </button>
                </div>
              )}
            </section>

            {/* Waiting Queue List */}
            <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Users className="w-4 h-4 text-warning" />
                  Attending Queue
                </h2>
                {sortedWaitingQueue.length > 0 && (
                  <span className="bg-warning/10 text-warning text-[10px] font-bold px-2 py-0.5 rounded">
                    {sortedWaitingQueue.length} WAITING
                  </span>
                )}
              </div>

              {sortedWaitingQueue.length === 0 ? (
                <EmptyState title="Queue Empty" description="There are no patients currently waiting in your queue." />
              ) : (
                <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
                  {sortedWaitingQueue.map((entry, idx) => {
                    const priority = entry.priority || entry.appointment?.priority || 'Normal';
                    return (
                      <div key={entry.queueId} className="py-3 flex items-center justify-between gap-4 first:pt-0 last:pb-0 group">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-500 font-bold text-xs">
                            #{idx + 1}
                          </div>
                          <div>
                            <p 
                              onClick={() => setSelectedPatient(entry.appointment?.patient)}
                              className="text-sm font-bold text-slate-800 dark:text-white cursor-pointer hover:underline flex items-center"
                            >
                              {entry.appointment?.patient?.patientName}
                              {priority !== 'Normal' && (
                                <span className={`ml-2 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                                  priority === 'Emergency' ? 'bg-error/10 text-error border border-error/20 animate-pulse' : 'bg-warning/10 text-warning'
                                }`}>
                                  {priority}
                                </span>
                              )}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              Token: <span className="font-semibold">{entry.queueNumber}</span> • {entry.appointment?.appointmentTime}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] text-slate-500 font-bold bg-slate-50 border border-slate-100 px-2 py-0.5 rounded">
                            ≈ {idx * 12 + 12} min
                          </span>
                          
                          {/* Priority Selector Dropdown (Priority Elevator) */}
                          <select
                            value={priority}
                            onChange={(e) => handleUpdatePriority(entry.queueId, e.target.value)}
                            disabled={actionLoading}
                            className="text-[10px] font-bold border border-slate-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-brand-primary"
                          >
                            <option value="Normal">Normal</option>
                            <option value="Urgent">Urgent</option>
                            <option value="Emergency">Emergency</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

          </div>

          {/* Right 1 Col: ANALYTICS & LOG */}
          <div className="space-y-6">
            
            {/* Analytics Chart */}
            <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-brand-primary" />
                Hourly Patient Flow
              </h2>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={MOCK_ANALYTICS} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="consultationGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        borderColor: '#e2e8f0',
                        borderRadius: '12px',
                        fontSize: '11px',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
                      }} 
                    />
                    <Area type="monotone" dataKey="consultations" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#consultationGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Consultation Activity Log */}
            <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-success" />
                Completed Logs
              </h2>
              {completedToday.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No completed consultations today.</p>
              ) : (
                <div className="space-y-3 max-h-44 overflow-y-auto pr-1">
                  {completedToday.map(entry => (
                    <div key={entry.queueId} className="flex items-center justify-between text-xs py-1 border-b border-slate-50 last:border-0">
                      <div>
                        <p className="font-bold text-slate-700">{entry.appointment?.patient?.patientName}</p>
                        <p className="text-[10px] text-slate-400">Token: {entry.queueNumber}</p>
                      </div>
                      <span className="text-[9px] text-success font-bold bg-success/10 px-2 py-0.5 rounded uppercase tracking-wide">Done</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

          </div>

        </div>
      ) : (
        /* Availability Grid Settings Tab */
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 space-y-6 animate-fade-in">
          <div>
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white">Practitioner Availability Settings</h3>
            <p className="text-xs text-slate-500 mt-1">Configure your active days and consultation time blocks. Patients will only be able to book slots checked here.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Weekday Checklist */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Consultation Days</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {WEEKDAYS.map(day => {
                  const isChecked = selectedDays.includes(day);
                  return (
                    <label
                      key={day}
                      className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition ${isChecked ? 'bg-brand-primary/10 border-brand-primary' : 'border-slate-150'}`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleDay(day)}
                        className="rounded border-slate-300 text-brand-primary focus:ring-brand-primary w-4 h-4"
                      />
                      <span className="text-xs font-bold text-slate-700">{day}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Time Slot Checklist */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Consultation Slots</h4>
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map(slot => {
                  const isChecked = selectedSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => handleToggleSlot(slot)}
                      className={`py-2 px-1 text-[10px] font-bold rounded-lg border transition ${
                        isChecked 
                          ? 'bg-brand-primary text-white border-brand-primary shadow-sm' 
                          : 'border-slate-150 text-slate-500 hover:border-brand-primary/50'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5 flex justify-end gap-3">
            <button
              onClick={() => {
                if (doctorProfile) {
                  const days = [];
                  const daysStr = doctorProfile.availableDays || '';
                  if (daysStr.includes('Mon')) days.push('Monday');
                  if (daysStr.includes('Tue')) days.push('Tuesday');
                  if (daysStr.includes('Wed')) days.push('Wednesday');
                  if (daysStr.includes('Thu')) days.push('Thursday');
                  if (daysStr.includes('Fri')) days.push('Friday');
                  if (daysStr.includes('Sat')) days.push('Saturday');
                  if (daysStr.includes('Sun')) days.push('Sunday');
                  setSelectedDays(days);
                  setSelectedSlots(doctorProfile.availableTimeSlots || []);
                }
              }}
              className="bg-transparent border border-teal-600 text-teal-600 hover:bg-teal-50 font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
            >
              Reset Changes
            </button>
            <button
              onClick={handleSaveAvailability}
              disabled={actionLoading}
              className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 text-xs uppercase tracking-widest"
            >
              Save Schedule Settings
            </button>
          </div>
        </div>
      )}

      {/* Patient History Detail Modal */}
      {selectedPatient && (
        <PatientHistoryModal
          patientId={selectedPatient.patientId}
          patientName={selectedPatient.patientName}
          appointments={appointments}
          onClose={() => setSelectedPatient(null)}
        />
      )}

      {/* Complete Consultation notes Modal */}
      {showNotesModal && (
        <ConsultationNotesModal
          activeQueue={activeQueue}
          onComplete={handleCompleteConsultation}
          onClose={() => setShowNotesModal(false)}
        />
      )}
    </div>
  );
}
