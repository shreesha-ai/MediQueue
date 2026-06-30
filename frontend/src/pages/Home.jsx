import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../App';
import { apiService } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Users, Stethoscope, Clock, ChevronRight,
  Search, CheckCircle, TrendingUp, ArrowRight, Sun, Moon,
} from 'lucide-react';

/* ─── Data ──────────────────────────────────────────────────────────────────── */
const SHOWCASE_CARDS = [
  {
    icon: Users,
    title: 'Live Queue Monitoring',
    description: 'Track department-wise waiting queues in real time and reduce overcrowding.',
    image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80&auto=format&fit=crop',
    accent: '#3b82f6',
    accentBg: 'rgba(59,130,246,0.1)',
    accentText: '#3b82f6',
  },
  {
    icon: Stethoscope,
    title: 'Smart Appointment Booking',
    description: 'Book appointments instantly with intelligent scheduling and reduced waiting time.',
    image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&q=80&auto=format&fit=crop',
    accent: '#06b6d4',
    accentBg: 'rgba(6,182,212,0.1)',
    accentText: '#06b6d4',
  },
  {
    icon: Clock,
    title: 'Real-Time Queue Alerts',
    description: 'Receive live token updates and notifications so patients never miss their turn.',
    image: 'https://images.unsplash.com/photo-1551076805-e1869033e561?w=800&q=80&auto=format&fit=crop',
    accent: '#8b5cf6',
    accentBg: 'rgba(139,92,246,0.1)',
    accentText: '#8b5cf6',
  },
  {
    icon: TrendingUp,
    title: 'Hospital Analytics',
    description: 'Monitor patient flow, waiting time and operational efficiency using live analytics.',
    image: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800&q=80&auto=format&fit=crop',
    accent: '#ef4444',
    accentBg: 'rgba(239,68,68,0.1)',
    accentText: '#ef4444',
  },
];

const TRUST_ITEMS = [
  { icon: Users,      label: '142 Patients Served Today', color: 'text-teal-500' },
  { icon: Clock,      label: 'Avg. 12 min Wait',          color: 'text-teal-500' },
  { icon: TrendingUp, label: '94% Queue Efficiency',      color: 'text-teal-500' },
];

/* ─── Component ─────────────────────────────────────────────────────────────── */
export default function Home() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [tokenSearch, setTokenSearch]   = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [searchError, setSearchError]   = useState('');
  const [searching, setSearching]       = useState(false);
  const [queues, setQueues]             = useState([]);

  useEffect(() => {
    apiService.getQueue().then(setQueues).catch(() => {});
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!tokenSearch.trim()) return;
    setSearching(true);
    setSearchResult(null);
    setSearchError('');
    try {
      await new Promise(r => setTimeout(r, 600));
      const found = queues.find(
        q => q.queueNumber.toLowerCase() === tokenSearch.trim().toLowerCase()
      );
      if (found) {
        const waitingAhead = queues.filter(
          q => q.status === 'WAITING' &&
               q.appointment?.doctor?.doctorId === found.appointment?.doctor?.doctorId &&
               q.queueId < found.queueId
        ).length;
        setSearchResult({ ...found, waitingAhead });
      } else {
        setSearchError('Queue token not found. Please double-check your code.');
      }
    } finally {
      setSearching(false);
    }
  };

  const statusConfig = {
    WAITING:   { label: 'Waiting in Queue',  dot: 'bg-amber-500',   text: 'text-amber-600' },
    ACTIVE:    { label: 'In Consultation',   dot: 'bg-emerald-500 animate-ping', text: 'text-emerald-600' },
    COMPLETED: { label: 'Completed',         dot: 'bg-slate-400',   text: 'text-slate-500' },
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* ═══════════════════════════════════════════════════════════════════════
          HERO — Image Background
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden pb-28 min-h-screen flex flex-col text-white">
        
        {/* Background Image & Overlay */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=2000&q=80")' }}
        />
        <div className="absolute inset-0 z-0 bg-teal-950/80 mix-blend-multiply" />
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-teal-950/70 via-teal-900/60 to-teal-900/90" />

        {/* ── Top Nav ─────────────────────────────────────────────────── */}
        <nav className="relative z-10 flex items-center justify-between px-6 sm:px-12 py-5 max-w-7xl mx-auto w-full border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-teal-600/20 border border-teal-500/30">
              <Activity className="w-5 h-5 text-teal-500" />
            </div>
            <span className="text-xl font-black tracking-tight text-white">
              MediQueue
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/login')}
              className="text-sm font-semibold text-slate-300 hover:text-white transition-colors duration-200"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/register')}
              className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
            >
              Get Started
            </button>
          </div>
        </nav>

        {/* ── Hero Content ─────────────────────────────────────────── */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 sm:px-12 pt-16 pb-16 max-w-5xl mx-auto w-full text-center">

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-semibold tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
              Real-time Hospital Queue Management
            </span>
          </motion.div>

          {/* H1 */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="text-5xl sm:text-7xl font-black tracking-tight leading-[1.1] mb-6 text-white"
          >
            Smarter patient flows.<br />
            <span className="text-teal-500">
              Zero waiting times.
            </span>
          </motion.h1>

          {/* Sub */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-base sm:text-lg max-w-2xl mx-auto mb-12 leading-relaxed text-slate-400"
          >
            MediQueue coordinates hospital waitlist volume in real-time, eliminating
            physical queues and optimizing hospital operations for administrators and clinicians.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={() => navigate('/register')}
              className="bg-teal-600 hover:bg-teal-700 text-white w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 group transition"
            >
              Configure Hospital Queue
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="bg-slate-800 hover:bg-slate-700 text-white w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold transition"
            >
              Sign In to Portal
            </button>
          </motion.div>

          {/* Floating metric pills */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="flex flex-wrap items-center justify-center gap-4 mt-16"
          >
            {[
              { v: '142+', l: 'Patients Today' },
              { v: '18',   l: 'Doctors Active' },
              { v: '12m',  l: 'Avg Wait Time' },
              { v: '94%',  l: 'Efficiency' },
            ].map((m, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-slate-800/50 border border-slate-700 backdrop-blur-md"
              >
                <span className="text-xl font-black text-white">{m.v}</span>
                <span className="text-xs font-medium text-slate-400">{m.l}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          TRACK A LIVE TOKEN
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 px-6 sm:px-12 bg-white">
        <div className="relative z-10 max-w-3xl mx-auto">

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex justify-center mb-6"
          >
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-100 text-teal-600 text-xs font-semibold tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
              Live Queue Lookup
            </span>
          </motion.div>

          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="text-center mb-10"
          >
            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-3">
              Track a Live Token
            </h2>
            <p className="text-base sm:text-lg max-w-lg mx-auto leading-relaxed text-slate-600">
              Check queue speed, estimated delay, and consult time instantly.
            </p>
          </motion.div>

          {/* Search form */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <form
              onSubmit={handleSearch}
              className="bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 rounded-2xl p-2.5"
            >
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={tokenSearch}
                  onChange={e => setTokenSearch(e.target.value)}
                  placeholder="Enter queue token (e.g. Q-101, Q-102)"
                  className="w-full pl-12 pr-4 py-3.5 text-base bg-transparent text-slate-900 placeholder:text-slate-400 border-none outline-none focus:ring-0"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold px-8 py-3.5 disabled:opacity-60 flex items-center justify-center gap-2 transition"
              >
                {searching
                  ? <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  : <Activity className="w-4 h-4" />}
                Track Queue
              </button>
            </form>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-wrap items-center justify-center gap-6 mt-8"
          >
            {TRUST_ITEMS.map((item, i) => {
              const ItemIcon = item.icon;
              return (
                <div key={i} className="flex items-center gap-2 text-sm font-medium text-slate-500">
                  <ItemIcon className={`w-4 h-4 ${item.color}`} />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </motion.div>

          {/* Search results */}
          <AnimatePresence mode="wait">
            {searchError && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 p-4 rounded-xl text-sm font-semibold bg-red-50 border border-red-200 text-red-600"
              >
                {searchError}
              </motion.div>
            )}

            {searchResult && (() => {
              const cfg = statusConfig[searchResult.status] || statusConfig.WAITING;
              return (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="mt-8 bg-white border border-slate-200 rounded-3xl p-8 shadow-lg relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                      <span className={`text-xs font-bold uppercase tracking-wider ${cfg.text}`}>{cfg.label}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider bg-slate-100 text-slate-500 border border-slate-200">
                      Live System Token
                    </span>
                  </div>

                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Queue Token</p>
                      <h2 className="text-5xl font-black text-slate-900 mt-1 tracking-tight">{searchResult.queueNumber}</h2>
                    </div>
                    {searchResult.status === 'WAITING' && (
                      <div className="rounded-2xl px-6 py-4 text-center min-w-[180px] bg-slate-50 border border-slate-200">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Patients Ahead</p>
                        <p className="text-3xl font-black text-slate-900 mt-0.5">{searchResult.waitingAhead}</p>
                        <span className="inline-flex items-center gap-1 text-[10px] text-amber-600 font-bold mt-1 px-2 py-0.5 rounded-full bg-amber-50">
                          ≈ {searchResult.waitingAhead * 12} min wait
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-8 pt-6 grid grid-cols-2 gap-4 text-xs border-t border-slate-100">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Attending Doctor</p>
                      <p className="font-extrabold text-slate-900 mt-1">{searchResult.appointment?.doctor?.doctorName || '—'}</p>
                      <span className="text-[10px] text-slate-500 mt-0.5 block">{searchResult.appointment?.doctor?.specialization}</span>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Patient</p>
                      <p className="font-extrabold text-slate-900 mt-1">{searchResult.appointment?.patient?.patientName || '—'}</p>
                      <span className="text-[10px] text-slate-500 mt-0.5 block">Age: {searchResult.appointment?.patient?.age} • {searchResult.appointment?.patient?.gender}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })()}
          </AnimatePresence>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          FEATURE SHOWCASE
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-24 px-6 sm:px-12 bg-teal-900 text-white">
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-800 border border-teal-700 text-teal-300 text-xs font-semibold tracking-wide mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
              Platform Features
            </span>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white mt-2 mb-4 leading-tight">
              Everything your hospital needs
            </h2>
            <p className="text-base sm:text-lg max-w-xl mx-auto leading-relaxed text-teal-100">
              Intelligent tools built for modern healthcare — from real-time queues to deep operational analytics.
            </p>
          </motion.div>

          {/* Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SHOWCASE_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.55, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className="group relative rounded-3xl overflow-hidden cursor-pointer h-[400px] flex flex-col justify-end bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  {/* Image */}
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                    style={{ backgroundImage: `url('${card.image}')` }}
                  />

                  {/* Gradient Overlay for Readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                  {/* Icon Badge */}
                  <div className="absolute top-6 left-6 w-12 h-12 rounded-2xl flex items-center justify-center bg-white/20 backdrop-blur-md border border-white/30 shadow-lg">
                    <Icon className="w-6 h-6 text-white drop-shadow-md" />
                  </div>

                  {/* Content */}
                  <div className="relative z-10 p-6 pt-16">
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-teal-400 transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-300">
                      {card.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          CALL TO ACTION
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-24 px-6 sm:px-12 text-center bg-white border-t border-slate-200">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mx-auto"
        >
          <div className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center bg-teal-50 border border-teal-100">
            <CheckCircle className="w-8 h-8 text-teal-600" />
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 mb-5">
            Start Modernizing Clinics Today
          </h2>
          <p className="text-lg mb-10 max-w-lg mx-auto leading-relaxed text-slate-600">
            Provide seamless queue flows, lower client frustration, and raise doctor efficiency.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/register')}
              className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 w-full sm:w-auto transition"
            >
              Sign Up Free
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-8 py-3.5 rounded-xl font-bold w-full sm:w-auto transition"
            >
              Sign In to Portal
            </button>
          </div>
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════════════════════ */}
      <footer className="py-12 px-6 bg-teal-950 text-teal-200 text-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-teal-600/20 border border-teal-500/30">
              <Activity className="w-4 h-4 text-teal-500" />
            </div>
            <span className="font-extrabold text-white">MediQueue Systems</span>
          </div>
          <p>© {new Date().getFullYear()} MediQueue. All rights reserved. Designed for smarter hospital logistics.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
