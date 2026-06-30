import React from 'react';
import { Stethoscope, ChevronRight } from 'lucide-react';

export default function DoctorCard({ doctor, onBook }) {
  const getInitials = (name) => {
    if (!name) return 'DR';
    return name
      .replace('Dr. ', '')
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <div 
      className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between group hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => onBook && onBook(doctor)}
    >
      <div className="flex items-start space-x-4">
        {/* Doctor Initials Avatar */}
        <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 font-extrabold text-sm border border-teal-100 dark:border-teal-800 flex-shrink-0 group-hover:bg-teal-600 group-hover:text-white transition duration-300 shadow-inner">
          {getInitials(doctor.doctorName)}
        </div>

        {/* Doctor Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-black text-slate-900 dark:text-white leading-snug truncate group-hover:text-teal-600 dark:group-hover:text-teal-400 transition">
            {doctor.doctorName}
          </h3>
          <p className="text-xs font-semibold text-slate-500 mt-1 flex items-center">
            <Stethoscope className="w-3.5 h-3.5 mr-1 text-slate-400 flex-shrink-0" />
            {doctor.specialization}
          </p>
          
          {/* Department badge */}
          <span className="mt-2.5 inline-flex items-center px-2.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {doctor.department?.departmentName || 'General'}
          </span>
        </div>
      </div>

      {/* Booking button */}
      {onBook && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onBook(doctor);
          }}
          className="mt-6 w-full flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-50 hover:bg-teal-50 dark:bg-slate-800 dark:hover:bg-teal-900/30 text-slate-700 hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-300 font-bold text-xs rounded-xl transition border border-slate-200 dark:border-slate-700 hover:border-teal-200 dark:hover:border-teal-700"
        >
          Book Consultation
          <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
        </button>
      )}
    </div>
  );
}
