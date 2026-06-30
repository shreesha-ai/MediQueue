import React from 'react';
import { Calendar, Clock, Stethoscope, User, HelpCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../App';

export default function AppointmentCard({ appointment, onAction, actionLoading }) {
  const { user } = useAuth();
  const { appointmentId, appointmentDate, appointmentTime, status, doctor, patient } = appointment;

  const getStatusStyle = () => {
    switch (status) {
      case 'In Progress':
        return 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-150 dark:border-emerald-900/30';
      case 'Completed':
        return 'bg-slate-50 dark:bg-slate-900/50 text-slate-550 dark:text-slate-400 border-slate-200 dark:border-slate-800';
      case 'Cancelled':
        return 'bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border-red-150 dark:border-red-900/30';
      default:
        return 'bg-brand-50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-400 border-brand-200 dark:border-brand-900/30';
    }
  };

  const getRoleHeader = () => {
    if (user?.role === 'Patient') {
      return (
        <div className="flex items-center space-x-3">
          <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-2.5 rounded-xl text-slate-500 dark:text-slate-400">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Attending Physician</p>
            <h4 className="text-sm font-bold text-slate-805 dark:text-white leading-snug">{doctor?.doctorName}</h4>
            <p className="text-xs text-slate-455 text-slate-500 dark:text-slate-400 leading-none mt-0.5">{doctor?.specialization}</p>
          </div>
        </div>
      );
    } else {
      // Doctor or Admin sees patient info
      return (
        <div className="flex items-center space-x-3">
          <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-2.5 rounded-xl text-slate-505">
            <User className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Patient</p>
            <h4 className="text-sm font-bold text-slate-805 dark:text-white leading-snug">{patient?.patientName}</h4>
            <p className="text-xs text-slate-455 text-slate-500 dark:text-slate-400 leading-none mt-0.5">Age: {patient?.age} • {patient?.gender}</p>
          </div>
        </div>
      );
    }
  };

  return (
    <div className={`bg-white dark:bg-slate-900 border rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between ${
      status === 'In Progress' ? 'border-emerald-305 border-emerald-500 dark:border-emerald-500/50 ring-2 ring-emerald-100/30' : 'border-slate-150 dark:border-slate-850'
    }`}>
      {/* Top Section */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between pb-4 border-b border-slate-100 dark:border-slate-850 gap-4">
        {getRoleHeader()}
        
        <span className={`self-start inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getStatusStyle()}`}>
          {status}
        </span>
      </div>

      {/* Middle Schedule Info */}
      <div className="py-4 grid grid-cols-2 gap-4">
        <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-400">
          <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-550 flex-shrink-0" />
          <span className="text-xs font-semibold">{appointmentDate}</span>
        </div>
        <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-400">
          <Clock className="w-4 h-4 text-slate-400 dark:text-slate-550 flex-shrink-0" />
          <span className="text-xs font-semibold">{appointmentTime}</span>
        </div>
      </div>

      {/* Action Footer */}
      {onAction && (
        <div className="mt-2 pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-end space-x-2">
          {user?.role === 'Doctor' && status === 'Scheduled' && (
            <button
              onClick={() => onAction(appointmentId, 'start')}
              disabled={actionLoading}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center transition disabled:opacity-50 border border-emerald-550 shadow-md shadow-emerald-500/10"
            >
              {actionLoading ? <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : null}
              Start Consult
            </button>
          )}
          
          {user?.role === 'Doctor' && status === 'In Progress' && (
            <button
              onClick={() => onAction(appointmentId, 'complete')}
              disabled={actionLoading}
              className="px-4 py-2 bg-brand-primary hover:bg-brand-700 text-white font-bold text-xs rounded-xl flex items-center transition disabled:opacity-50 border border-brand-600 shadow-md shadow-brand-500/10"
            >
              {actionLoading ? <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : null}
              Complete
            </button>
          )}

          {status === 'Scheduled' && (user?.role === 'Patient' || user?.role === 'Admin') && (
            <button
              onClick={() => onAction(appointmentId, 'cancel')}
              disabled={actionLoading}
              className="px-3.5 py-2 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 font-bold text-xs rounded-xl flex items-center transition disabled:opacity-50 border border-red-200/40 dark:border-red-950/20"
            >
              {actionLoading ? <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : null}
              Cancel
            </button>
          )}
        </div>
      )}
    </div>
  );
}
