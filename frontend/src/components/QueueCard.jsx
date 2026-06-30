import React from 'react';
import { Clock, User, Calendar, ShieldCheck, Download, Activity } from 'lucide-react';

export default function QueueCard({ queueEntry, positionAhead = 0, currentlyServing = '' }) {
  if (!queueEntry) return null;

  const { queueNumber, status, appointment } = queueEntry;
  const doctorName = appointment?.doctor?.doctorName || 'Doctor';
  const patientName = appointment?.patient?.patientName || 'Patient';
  const appTime = appointment?.appointmentTime || 'N/A';

  // Calculate estimated wait time
  const estWaitTime = status === 'ACTIVE' 
    ? 'Now consulting' 
    : status === 'COMPLETED' 
      ? 'Consultation finished' 
      : status === 'PAUSED'
        ? 'Queue paused'
        : `${positionAhead * 12} mins`;

  const getStatusBadge = () => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-450 bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
        );
      case 'COMPLETED':
        return <ShieldCheck className="w-4 h-4 text-slate-400" />;
      case 'PAUSED':
        return (
          <span className="relative flex h-2.5 w-2.5 animate-pulse">
            <span className="inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
          </span>
        );
      default:
        return (
          <span className="relative flex h-2.5 w-2.5">
            <span className="inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
          </span>
        );
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'ACTIVE': return 'In Consultation';
      case 'COMPLETED': return 'Completed';
      case 'PAUSED': return 'Paused';
      default: return 'Waiting in Queue';
    }
  };

  const getStatusCardStyle = () => {
    switch (status) {
      case 'ACTIVE':
        return 'border-brand-primary ring-2 ring-brand-primary/20 shadow-brand-primary/10';
      case 'COMPLETED':
        return 'opacity-60 bg-slate-50';
      case 'PAUSED':
        return 'border-red-500/50 bg-red-50/50';
      default:
        return '';
    }
  };

  const downloadReceipt = () => {
    const receiptText = `
===========================================
               MEDIQUEUE TICKET
===========================================
Token Number : ${queueNumber}
Patient Name : ${patientName}
Physician    : ${doctorName}
Department   : ${appointment?.doctor?.department?.departmentName || 'General'}
Time Slot    : ${appTime}
Date         : ${appointment?.appointmentDate || 'N/A'}
Status       : ${status}
-------------------------------------------
Est. Wait    : ${estWaitTime}
People Ahead : ${positionAhead}
===========================================
Please present this token stub or scan the 
QR code at the check-in desk upon arrival.
===========================================
`;
    const blob = new Blob([receiptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MediQueue_Ticket_${queueNumber}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`saas-card ${getStatusCardStyle()}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {getStatusBadge()}
          <span className={`text-[10px] font-extrabold uppercase tracking-wider ${
            status === 'ACTIVE' 
              ? 'text-emerald-600' 
              : status === 'COMPLETED' 
                ? 'text-slate-500' 
                : status === 'PAUSED'
                  ? 'text-red-500'
                  : 'text-amber-600'
          }`}>
            {getStatusText()}
          </span>
        </div>
        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
          Log Entry
        </span>
      </div>

      <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-100 gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Queue Token</p>
            <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
              {queueNumber}
            </h1>
          </div>
          
          {/* QR Code generator */}
          <div className="flex-shrink-0 flex flex-col items-center p-2 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <img 
              src={`https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=MediQueue-Token-${queueNumber}`} 
              alt="Queue Token QR Code" 
              className="w-20 h-20"
            />
            <span className="text-[8px] text-slate-500 font-extrabold tracking-wider mt-1.5 uppercase">Scan at Wing</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center space-x-4 min-w-[150px]">
            <div className="bg-teal-100 p-2.5 rounded-xl text-teal-600 border border-teal-200">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Est. Wait Time</p>
              <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {estWaitTime}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center space-x-4 min-w-[150px]">
            <div className="bg-emerald-100 p-2.5 rounded-xl text-emerald-600 border border-emerald-200">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Currently Serving</p>
              <p className="text-base font-black text-emerald-600 mt-0.5">
                {currentlyServing || 'Standby'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-start space-x-3">
          <div className="bg-slate-100 border border-slate-200 p-2 rounded-xl text-slate-500 mt-0.5">
            <User className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Patient</p>
            <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{patientName}</p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="bg-slate-100 border border-slate-200 p-2 rounded-xl text-slate-500 mt-0.5">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Physician / Doctor</p>
            <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{doctorName}</p>
          </div>
        </div>
      </div>
      
      {status === 'WAITING' && positionAhead > 0 && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-800 font-semibold text-center leading-normal">
          There are <strong className="font-bold text-amber-900">{positionAhead} patient{positionAhead !== 1 ? 's' : ''}</strong> waiting ahead of you.
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-dashed border-slate-200 flex justify-end">
        <button
          onClick={downloadReceipt}
          className="saas-button-primary text-xs !py-2 !px-4"
        >
          <Download className="w-3.5 h-3.5" />
          Download Token Stub
        </button>
      </div>
    </div>
  );
}
