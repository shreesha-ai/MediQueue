import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { apiService } from '../services/api';
import { LoadingSpinner, ErrorCard, EmptyState } from '../components/StatusComponents';
import QueueCard from '../components/QueueCard';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Clock, ChevronRight, X, CheckCircle,
  Stethoscope, RefreshCw, PlusCircle, AlarmClock, ListChecks, ArrowRight, User
} from 'lucide-react';

const TIME_SLOTS = ['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM',
  '12:00 PM','02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM'];

function BookingModal({ onClose, onSuccess, initialDoctor }) {
  const [step, setStep] = useState(initialDoctor ? 2 : 1);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [existingAppointments, setExistingAppointments] = useState([]);
  const [selectedDept, setSelectedDept] = useState(initialDoctor?.department || null);
  const [selectedDoctor, setSelectedDoctor] = useState(initialDoctor || null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    Promise.all([apiService.getDepartments(), apiService.getDoctors(), apiService.getAppointments()])
      .then(([depts, docs, apps]) => { 
        setDepartments(depts); 
        setDoctors(docs); 
        setExistingAppointments(apps);
      });
  }, []);

  const filteredDoctors = selectedDept
    ? doctors.filter(d => d.department?.departmentId === selectedDept.departmentId)
    : doctors;

  const getAvailableSlots = () => {
    if (!selectedDoctor || !selectedDate) return TIME_SLOTS;
    const booked = existingAppointments
      .filter(a => 
        String(a.doctor?.doctorId) === String(selectedDoctor.doctorId) &&
        a.appointmentDate === selectedDate &&
        a.status !== 'Cancelled'
      )
      .map(a => a.appointmentTime);
    return TIME_SLOTS.filter(t => !booked.includes(t));
  };

  const handleBook = async () => {
    if (!selectedDoctor || !selectedDate || !selectedTime) {
      setError('Please complete all booking details.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const patients = await apiService.getPatients();
      const patient = patients.find(p => p.patientId === user.id) || patients[0];
      await apiService.createAppointment({
        patientId: patient.patientId,
        doctorId: selectedDoctor.doctorId,
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
        priority: priority
      });
      onSuccess();
    } catch (err) {
      setError(err.message || 'Booking failed, please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-0"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Book Appointment</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Step {step} of 3 — {step === 1 ? 'Choose Department & Doctor' : step === 2 ? 'Pick Date & Time' : 'Confirm Booking'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-50 text-slate-400 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 px-6 pt-5">
          {[1,2,3].map(s => (
            <React.Fragment key={s}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors ${step >= s ? 'bg-brand-primary text-white' : 'bg-slate-100 text-slate-400'}`}>
                {step > s ? <CheckCircle className="w-4 h-4" /> : s}
              </div>
              {s < 3 && <div className={`flex-1 h-0.5 rounded transition-colors ${step > s ? 'bg-brand-primary' : 'bg-slate-200'}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="p-6">
          {/* Step 1: Doctor */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Filter by Department</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedDept(null)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${!selectedDept ? 'bg-brand-primary text-white border-brand-primary' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}
                  >All</button>
                  {departments.map(d => (
                    <button
                      key={d.departmentId}
                      onClick={() => setSelectedDept(d)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${selectedDept?.departmentId === d.departmentId ? 'bg-brand-primary text-white border-brand-primary' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}
                    >{d.departmentName}</button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
                {filteredDoctors.map(doc => (
                  <div
                    key={doc.doctorId}
                    onClick={() => setSelectedDoctor(doc)}
                    className={`cursor-pointer border-2 rounded-2xl p-4 transition-all ${selectedDoctor?.doctorId === doc.doctorId ? 'border-brand-primary bg-brand-primary/10' : 'border-slate-100 hover:border-slate-200 bg-slate-50'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 ${selectedDoctor?.doctorId === doc.doctorId ? 'bg-brand-primary text-white' : 'bg-slate-100 text-slate-600'}`}>
                        {doc.doctorName?.replace('Dr. ','').split(' ').map(n=>n[0]).slice(0,2).join('')}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{doc.doctorName}</p>
                        <p className="text-xs text-slate-500 truncate">{doc.specialization}</p>
                        <span className="text-[9px] bg-white border border-slate-200 text-slate-500 px-2 py-0.5 rounded font-bold uppercase mt-1 inline-block">{doc.department?.departmentName}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => selectedDoctor && setStep(2)}
                disabled={!selectedDoctor}
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 w-full text-sm"
              >
                Continue <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Step 2: Date & Time & Priority */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2.5">Appointment Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => {
                    setSelectedDate(e.target.value);
                    setSelectedTime('');
                  }}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 w-full text-slate-800 dark:text-white"
                />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Available Slots</p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {getAvailableSlots().map(t => (
                    <button
                      key={t}
                      onClick={() => setSelectedTime(t)}
                      className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all ${selectedTime === t ? 'bg-brand-primary text-white border-brand-primary shadow' : 'border-slate-200 text-slate-600 hover:border-brand-primary hover:bg-brand-primary/10'}`}
                    >{t}</button>
                  ))}
                  {getAvailableSlots().length === 0 && (
                    <p className="col-span-full text-xs text-error font-bold text-center py-2">No slots available for this doctor on this day.</p>
                  )}
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Priority / Urgency</p>
                <div className="flex gap-2">
                  {[
                    { id: 'Normal', color: 'border-slate-200 hover:border-brand-primary text-slate-600 bg-white' },
                    { id: 'Urgent', color: 'border-warning/50 hover:border-warning text-warning bg-warning/10' },
                    { id: 'Emergency', color: 'border-error/50 hover:border-error text-error bg-error/10 animate-pulse' }
                  ].map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPriority(p.id)}
                      className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all ${
                        priority === p.id 
                          ? p.id === 'Emergency' 
                            ? 'bg-error text-white border-error' 
                            : p.id === 'Urgent' 
                              ? 'bg-warning text-white border-warning' 
                              : 'bg-brand-primary text-white border-brand-primary'
                          : p.color
                      }`}
                    >
                      {p.id}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="bg-transparent border border-teal-600 text-teal-600 hover:bg-teal-50 font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 flex-1 text-sm">
                  Back
                </button>
                <button
                  onClick={() => selectedTime && setStep(3)}
                  disabled={!selectedTime}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 flex-1 text-sm"
                >
                  Continue <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Confirm */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-4">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Booking Summary</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Physician</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-white mt-0.5">{selectedDoctor?.doctorName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{selectedDoctor?.specialization}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Department</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-white mt-0.5">{selectedDoctor?.department?.departmentName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Schedule</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-white mt-0.5">{selectedDate} @ {selectedTime}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Priority Classification</p>
                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-extrabold uppercase mt-1 border ${
                      priority === 'Emergency' 
                        ? 'bg-error/10 text-error border-error/20' 
                        : priority === 'Urgent' 
                          ? 'bg-warning/10 text-warning border-warning/20' 
                          : 'bg-brand-primary/10 text-brand-primary border-brand-primary/20'
                    }`}>
                      {priority}
                    </span>
                  </div>
                </div>
              </div>
              {error && <p className="text-error text-xs font-semibold">{error}</p>}
              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="bg-transparent border border-teal-600 text-teal-600 hover:bg-teal-50 font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 flex-1 text-sm">
                  Back
                </button>
                <button
                  onClick={handleBook}
                  disabled={loading}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 flex-1 text-sm"
                >
                  {loading ? <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : null}
                  {loading ? 'Booking...' : 'Confirm Appointment'}
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [queues, setQueues] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [silentLoading, setSilentLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [error, setError] = useState('');
  
  const [showBooking, setShowBooking] = useState(location.state?.openBooking || false);
  const [initialBookingDoctor, setInitialBookingDoctor] = useState(location.state?.selectedDoctor || null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Clear state so it doesn't reopen on refresh
  useEffect(() => {
    if (location.state?.openBooking) {
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const [activeTab, setActiveTab] = useState('queue');
  const [feedbackApt, setFeedbackApt] = useState(null);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComments, setFeedbackComments] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const submitFeedback = async () => {
    if (!feedbackApt) return;
    setSubmittingFeedback(true);
    try {
      await apiService.submitFeedback({
        appointmentId: feedbackApt.appointmentId,
        patientId: user.id,
        patientName: user.name,
        doctorId: feedbackApt.doctor?.doctorId,
        doctorName: feedbackApt.doctor?.doctorName,
        rating: feedbackRating,
        comments: feedbackComments
      });
      setFeedbackApt(null);
      setFeedbackComments('');
      setFeedbackRating(5);
      // reload appointments to show rated changes if any
      const [q, a] = await Promise.all([apiService.getQueue(), apiService.getAppointments()]);
      setQueues(q);
      setAppointments(a);
    } catch (err) {
      console.warn(err);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setSilentLoading(true);
    setError('');
    try {
      const [q, a] = await Promise.all([apiService.getQueue(), apiService.getAppointments()]);
      setQueues(q);
      setAppointments(a);
      setLastUpdated(new Date());
    } catch (err) {
      if (!silent) setError('Failed to load dashboard data. Please retry.');
    } finally {
      if (!silent) setLoading(false);
      else setSilentLoading(false);
    }
  }, []);

  useEffect(() => { 
    loadData(false); 
  }, [loadData]);

  useEffect(() => {
    const interval = setInterval(() => {
      loadData(true);
    }, 10000);
    return () => clearInterval(interval);
  }, [loadData]);

  const myQueueEntries = queues.filter(
    q => String(q.appointment?.patient?.patientId) === String(user?.id) ||
         q.appointment?.patient?.patientName?.toLowerCase() === user?.name?.toLowerCase()
  );
  const activeQueue = myQueueEntries.find(q => q.status === 'ACTIVE' || q.status === 'WAITING' || q.status === 'PAUSED');

  const positionAhead = activeQueue
    ? queues.filter(q =>
        q.status === 'WAITING' &&
        q.appointment?.doctor?.doctorId === activeQueue.appointment?.doctor?.doctorId &&
        q.queueId < activeQueue.queueId
      ).length
    : 0;

  const doctorActiveQueue = activeQueue
    ? queues.find(
        q => q.status === 'ACTIVE' && 
        String(q.appointment?.doctor?.doctorId) === String(activeQueue.appointment?.doctor?.doctorId)
      )
    : null;
  const currentlyServing = doctorActiveQueue ? doctorActiveQueue.queueNumber : 'Standby';

  const getQueueAlerts = () => {
    const alerts = [];
    if (!activeQueue) return alerts;

    if (activeQueue.status === 'PAUSED') {
      alerts.push({
        id: 'paused',
        type: 'error',
        message: `⏸️ Dr. ${activeQueue.appointment?.doctor?.doctorName}'s session is currently PAUSED. The queue will resume shortly.`,
      });
    }

    if (activeQueue.status === 'ACTIVE') {
      alerts.push({
        id: 'active',
        type: 'success',
        message: `🩺 Dr. ${activeQueue.appointment?.doctor?.doctorName} is ready for you. Please head to the consultation room immediately.`,
      });
    } else if (positionAhead === 1) {
      alerts.push({
        id: 'approaching',
        type: 'warning',
        message: `⚠️ Prepare for check-in: There is only 1 patient ahead of you for Dr. ${activeQueue.appointment?.doctor?.doctorName}.`,
      });
    } else if (positionAhead === 0 && activeQueue.status === 'WAITING') {
      alerts.push({
        id: 'next',
        type: 'warning',
        message: `🔔 Next Up: You are next in line. Please standby outside Dr. ${activeQueue.appointment?.doctor?.doctorName}'s room.`,
      });
    }

    // Delay indicators
    const doctorWaitCount = queues.filter(q => q.status === 'WAITING' && q.appointment?.doctor?.doctorId === activeQueue.appointment?.doctor?.doctorId).length;
    if (doctorWaitCount >= 5) {
      alerts.push({
        id: 'delay',
        type: 'info',
        message: `ℹ️ High volume wing: Busiest hours in ${activeQueue.appointment?.doctor?.department?.departmentName || 'General Medicine'} wing. Wait time may be delayed.`,
      });
    }

    return alerts;
  };

  const activeAlerts = getQueueAlerts();

  const myAppointments = appointments.filter(
    a => String(a.patient?.patientId) === String(user?.id) ||
         a.patient?.patientName?.toLowerCase() === user?.name?.toLowerCase()
  );

  const handleBookingSuccess = () => {
    setShowBooking(false);
    setBookingSuccess(true);
    setTimeout(() => setBookingSuccess(false), 3000);
    loadData();
  };

  const statusConfig = {
    'Scheduled': 'bg-brand-primary/10 text-brand-primary border-brand-primary/30',
    'In Progress': 'bg-warning/10 text-warning border-warning/30',
    'Completed': 'bg-success/10 text-success border-success/30',
  };

  if (loading) return <LoadingSpinner message="Loading your patient dashboard..." />;
  if (error) return <ErrorCard title="Dashboard Error" message={error} onRetry={loadData} />;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Booking success toast */}
      <AnimatePresence>
        {bookingSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 bg-success text-white px-5 py-3 rounded-2xl shadow-xl font-bold flex items-center gap-2 border border-success"
          >
            <CheckCircle className="w-5 h-5" />
            Appointment Booked! Token Assigned.
          </motion.div>
        )}
      </AnimatePresence>

      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight">
            Hi, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 text-sm mt-1">Here is your healthcare flow overview for today.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => loadData(false)} className={`p-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-500 transition ${silentLoading ? 'animate-spin' : ''}`}>
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowBooking(true)}
            className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 text-sm"
          >
            <PlusCircle className="w-4 h-4" />
            Book Consultation
          </button>
        </div>
      </div>

      {/* Active Alerts Banners */}
      {activeAlerts.length > 0 && (
        <div className="space-y-3">
          {activeAlerts.map(alert => (
            <div
              key={alert.id}
              className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between shadow-sm animate-fade-in ${
                alert.type === 'success'
                  ? 'bg-success/10 border-success/30 text-success'
                  : alert.type === 'warning'
                    ? 'bg-warning/10 border-warning/30 text-warning'
                    : alert.type === 'error'
                      ? 'bg-error/10 border-error/30 text-error animate-pulse'
                      : 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary'
              }`}
            >
              <span>{alert.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Tab Selectors */}
      <div className="flex border-b border-slate-200 gap-2">
        {[
          { id: 'queue', label: 'My Live Queue & Booking' },
          { id: 'history', label: 'Medical History & Timeline' }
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

      {activeTab === 'queue' ? (
        <>
          {/* Stats Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Appointments Booked', value: myAppointments.length, icon: Calendar, color: 'bg-brand-primary/10 text-brand-primary' },
              { label: 'Upcoming Consultations', value: myAppointments.filter(a => a.status === 'Booked' || a.status === 'Scheduled').length, icon: AlarmClock, color: 'bg-brand-primary/10 text-brand-primary' },
              { label: 'Completed Visits', value: myAppointments.filter(a => a.status === 'Completed').length, icon: ListChecks, color: 'bg-success/10 text-success' },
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

          {/* Active Queue Tracker Card */}
          <section>
            <h2 className="text-base font-extrabold text-slate-800 dark:text-white mb-4 flex items-center gap-2 uppercase tracking-wider text-xs">
              <Clock className="w-4 h-4 text-brand-primary" />
              Active Queue Progress
            </h2>
            {activeQueue ? (
              <div className="space-y-6">
                {/* Live Progress Steps */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-primary"></span>
                      </span>
                      Live Queue Progress
                    </h3>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {silentLoading ? 'Syncing...' : `Updated at: ${lastUpdated.toLocaleTimeString()}`}
                    </span>
                  </div>
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
                    {[
                      { label: 'Checked In', desc: 'Token generated', done: true, current: false },
                      { label: 'In Queue', desc: `${positionAhead} patients ahead`, done: positionAhead < 3 || activeQueue.status === 'ACTIVE' || activeQueue.status === 'COMPLETED', current: positionAhead >= 3 && activeQueue.status === 'WAITING' },
                      { label: 'Next Up', desc: 'Prepare to enter', done: activeQueue.status === 'ACTIVE' || activeQueue.status === 'COMPLETED', current: positionAhead > 0 && positionAhead < 3 && activeQueue.status === 'WAITING' },
                      { label: 'Consultation', desc: activeQueue.status === 'ACTIVE' ? 'With doctor now' : activeQueue.status === 'PAUSED' ? 'Paused' : 'Standby', done: activeQueue.status === 'COMPLETED', current: activeQueue.status === 'ACTIVE' || activeQueue.status === 'PAUSED' },
                    ].map((step, idx) => (
                      <div key={idx} className="flex-1 flex items-start gap-3 relative">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 transition-all ${
                          step.done 
                            ? 'bg-success text-white shadow-lg shadow-success/10' 
                            : step.current 
                              ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/10 animate-pulse' 
                              : 'bg-slate-50 text-slate-400 border border-slate-100'
                        }`}>
                          {step.done ? '✓' : idx + 1}
                        </div>
                        <div>
                          <p className={`text-xs font-bold ${step.done || step.current ? 'text-slate-800 dark:text-white' : 'text-slate-400'}`}>
                            {step.label}
                          </p>
                          <p className="text-[10px] text-slate-500 mt-0.5 font-medium leading-none">
                            {step.desc}
                          </p>
                        </div>
                        {idx < 3 && (
                          <div className="hidden md:block absolute top-4 left-full w-[80%] h-px bg-slate-100 -translate-x-2" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <QueueCard
                  queueEntry={activeQueue}
                  positionAhead={positionAhead}
                  currentlyServing={currentlyServing}
                />
              </div>
            ) : (
              <EmptyState
                title="No Active Queue Tokens"
                description="You are not waiting in a live queue session. Book an appointment to get an active queue entry."
                actionLabel="Schedule Now"
                onAction={() => setShowBooking(true)}
              />
            )}
          </section>

          {/* Appointments List */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2 uppercase tracking-wider text-xs">
                <Calendar className="w-4 h-4 text-brand-primary" />
                Appointments Log
              </h2>
              <button onClick={() => navigate('/appointments')} className="text-xs font-bold text-brand-primary hover:text-brand-primary/80 flex items-center gap-1">
                See History <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {myAppointments.length === 0 ? (
              <EmptyState
                title="No Scheduled Visits"
                description="All your previous appointment entries will appear here."
                actionLabel="Book First Appointment"
                onAction={() => setShowBooking(true)}
              />
            ) : (
              <div className="space-y-3">
                {myAppointments.slice(0, 4).map(apt => (
                  <div key={apt.appointmentId} className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl text-slate-500 flex-shrink-0">
                        <Stethoscope className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800 dark:text-white">{apt.doctor?.doctorName}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {apt.doctor?.specialization} • {apt.appointmentDate} at {apt.appointmentTime}
                          {apt.priority && apt.priority !== 'Normal' && (
                            <span className={`ml-2 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                              apt.priority === 'Emergency' ? 'bg-error/10 text-error border border-error/20' : 'bg-warning/10 text-warning border border-warning/20'
                            }`}>
                              {apt.priority}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center px-3.5 py-1 rounded-full text-xs font-bold border ${statusConfig[apt.status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                        {apt.status}
                      </span>
                      {apt.status === 'Completed' && (
                        <button
                          onClick={() => setFeedbackApt(apt)}
                          className="text-xs font-bold text-brand-primary border border-brand-primary/30 hover:bg-brand-primary/10 px-3 py-1.5 rounded-xl transition"
                        >
                          Rate Doctor
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      ) : (
        /* Medical History Timeline tab */
        <div className="space-y-6">
          <h3 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-wider text-xs">Consultation History & Prescriptions</h3>
          {myAppointments.filter(a => a.status === 'Completed').length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 text-center text-slate-500">
              No completed consultation records found in your medical profile.
            </div>
          ) : (
            <div className="relative border-l border-slate-200 pl-6 ml-4 space-y-8">
              {myAppointments.filter(a => a.status === 'Completed').map(apt => (
                <div key={apt.appointmentId} className="relative">
                  {/* Timeline node dot */}
                  <div className="absolute -left-9 top-1.5 w-6 h-6 rounded-full bg-success/10 border border-success flex items-center justify-center text-success text-xs font-bold">
                    ✓
                  </div>
                  
                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-2 border-b border-slate-100">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-white">{apt.doctor?.doctorName}</h4>
                        <p className="text-xs text-slate-500">{apt.doctor?.specialization} • {apt.doctor?.department?.departmentName || 'General Medicine'}</p>
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold bg-slate-50 px-2.5 py-0.5 border border-slate-100 rounded-lg self-start">
                        {apt.appointmentDate}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Prescriptions & Physician Notes</p>
                      <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-2xl border border-slate-100 italic">
                        {apt.notes || 'No consultation notes or prescriptions were added for this visit.'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Booking Modal */}
      <AnimatePresence>
        {showBooking && (
          <BookingModal 
            onClose={() => {
              setShowBooking(false);
              setInitialBookingDoctor(null);
            }} 
            onSuccess={handleBookingSuccess} 
            initialDoctor={initialBookingDoctor}
          />
        )}
      </AnimatePresence>

      {/* Feedback Modal */}
      {feedbackApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 w-full max-w-md space-y-4">
            <div>
              <h3 className="text-lg font-bold">Rate Consultation</h3>
              <p className="text-xs text-slate-500">Share your experience with {feedbackApt.doctor?.doctorName}.</p>
            </div>
            
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Rating Score</label>
              <div className="flex gap-2">
                {[1,2,3,4,5].map(star => (
                  <button
                    key={star}
                    onClick={() => setFeedbackRating(star)}
                    className={`p-2 rounded-xl text-lg font-extrabold border flex-1 transition ${feedbackRating >= star ? 'bg-warning border-warning text-white' : 'border-slate-200 text-slate-400'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Feedback comments</label>
              <textarea
                value={feedbackComments}
                onChange={e => setFeedbackComments(e.target.value)}
                placeholder="Share your comments or prescribing quality feedback..."
                rows="3"
                className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 w-full text-slate-800 dark:text-white"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setFeedbackApt(null)}
                className="bg-transparent border border-teal-600 text-teal-600 hover:bg-teal-50 font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 flex-1 text-xs uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                onClick={submitFeedback}
                disabled={submittingFeedback}
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl px-4 py-2 transition flex items-center justify-center gap-2 flex-1 text-xs uppercase tracking-widest"
              >
                Submit Feedback
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
