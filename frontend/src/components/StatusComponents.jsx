import React from 'react';
import { AlertCircle, FileQuestion, RefreshCw } from 'lucide-react';

export const LoadingSpinner = ({ message = 'Loading details...' }) => (
  <div className="flex flex-col items-center justify-center p-8 space-y-4">
    <RefreshCw className="w-9 h-9 animate-spin text-teal-500" />
    <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
      {message}
    </p>
  </div>
);

export const ErrorCard = ({
  title = 'Failed to load',
  message = 'Something went wrong. Please check your network and try again.',
  onRetry,
}) => (
  <div className="rounded-3xl p-6 flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-4 max-w-2xl mx-auto bg-red-500/10 border border-red-500/20">
    <div className="p-3 rounded-2xl flex-shrink-0 bg-red-500/20 text-red-400">
      <AlertCircle className="w-5 h-5" />
    </div>
    <div className="flex-1 text-center md:text-left">
      <h3 className="text-sm font-black uppercase tracking-wide text-red-400">{title}</h3>
      <p className="mt-1.5 text-xs font-semibold leading-relaxed text-red-300">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 px-4 py-2 font-bold text-xs rounded-xl transition-all duration-200 bg-red-500/20 text-red-300 hover:bg-red-500/30"
        >
          Retry Request
        </button>
      )}
    </div>
  </div>
);

export const EmptyState = ({
  title = 'No information found',
  description = 'There are no active items to show in this view.',
  actionLabel,
  onAction,
}) => (
  <div className="saas-card text-center max-w-sm mx-auto my-6 flex flex-col items-center">
    <div className="p-4 rounded-2xl mb-4 bg-teal-500/10 text-teal-500">
      <FileQuestion className="w-8 h-8" />
    </div>
    <h3 className="text-sm font-extrabold">{title}</h3>
    <p className="mt-2 text-xs leading-relaxed text-secondary">{description}</p>
    {actionLabel && onAction && (
      <button
        onClick={onAction}
        className="saas-button-primary mt-6 text-xs"
      >
        {actionLabel}
      </button>
    )}
  </div>
);
