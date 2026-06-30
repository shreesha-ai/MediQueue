import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { apiService } from '../services/api';
import { LoadingSpinner, ErrorCard, EmptyState } from '../components/StatusComponents';
import { Calendar as CalendarIcon, Clock, User, Stethoscope, FileText, Check, X, AlertCircle } from 'lucide-react';

export default function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const allQueues = await apiService.getQueue();
      // Filter queues related to the current user
      const userQueues = allQueues.filter(q => {
        if (user.role === 'Patient') return String(q.appointment?.patient?.patientId) === String(user.id);
        if (user.role === 'Doctor') return String(q.appointment?.doctor?.doctorId) === String(user.id);
        return true;
      });
      // Extract appointments
      const appts = userQueues.map(q => ({
        ...q.appointment,
        queueStatus: q.status,
        queueNumber: q.queueNumber
      }));
      setAppointments(appts);
    } catch (err) {
      setError('Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [user]);

  if (loading) return <LoadingSpinner message="Loading your appointments..." />;
  if (error) return <ErrorCard title="Failed to Load" message={error} onRetry={loadAppointments} />;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight">Appointments History</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Review your past and upcoming consultations.</p>
        </div>
      </div>

      {appointments.length === 0 ? (
        <EmptyState 
          title="No Appointments Found" 
          description="You do not have any past or upcoming appointments in the system." 
        />
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Date & Time</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    {user.role === 'Patient' ? 'Doctor' : 'Patient'}
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Token</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {appointments.map(apt => (
                  <tr key={apt.appointmentId} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center text-teal-600 dark:text-teal-400">
                          <CalendarIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 dark:text-white">{apt.appointmentDate}</p>
                          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" /> {apt.appointmentTime}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {user.role === 'Patient' ? (
                        <div>
                          <p className="font-bold text-slate-800 dark:text-white">{apt.doctor?.doctorName}</p>
                          <p className="text-xs text-slate-500">{apt.doctor?.specialization}</p>
                        </div>
                      ) : (
                        <div>
                          <p className="font-bold text-slate-800 dark:text-white">{apt.patient?.patientName}</p>
                          <p className="text-xs text-slate-500">{apt.patient?.gender} • {apt.patient?.age} yrs</p>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs">
                        <FileText className="w-3.5 h-3.5" />
                        {apt.queueNumber}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        apt.queueStatus === 'COMPLETED' 
                          ? 'bg-success/10 text-success border border-success/20'
                          : apt.queueStatus === 'CANCELLED'
                            ? 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                            : 'bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 border border-teal-500/20'
                      }`}>
                        {apt.queueStatus === 'COMPLETED' && <Check className="w-3 h-3" />}
                        {apt.queueStatus === 'CANCELLED' && <X className="w-3 h-3" />}
                        {apt.queueStatus !== 'COMPLETED' && apt.queueStatus !== 'CANCELLED' && <Clock className="w-3 h-3" />}
                        {apt.queueStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
