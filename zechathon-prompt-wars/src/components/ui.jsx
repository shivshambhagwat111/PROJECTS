import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiArrowLeft, FiX, FiAlertTriangle, FiUser } from 'react-icons/fi';
import { getApiKey } from '../lib/modelClient';

export const inputCls = 'w-full bg-gray-900/70 border border-gray-700 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-cyan';

const VARIANTS = {
  primary: 'bg-brand-cyan text-black hover:brightness-110',
  success: 'bg-brand-green text-white hover:brightness-110',
  violet: 'bg-brand-violet text-white hover:brightness-110',
  ghost: 'bg-gray-700/70 text-white hover:bg-gray-600',
  danger: 'bg-red-500 text-white hover:bg-red-600',
};

export const Button = ({ variant = 'primary', className = '', type = 'button', ...props }) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center gap-2 font-bold py-2.5 px-5 rounded-full transition disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
    {...props}
  />
);

export const Card = ({ title, children, className = '' }) => (
  <section className={`bg-[#10142c]/80 border border-gray-800 rounded-2xl p-6 ${className}`}>
    {title && <h2 className="text-lg font-bold font-orbitron uppercase tracking-wider text-gray-300 mb-4">{title}</h2>}
    {children}
  </section>
);

export const Chips = ({ options, value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((option) => (
      <button
        type="button"
        key={option.value ?? option}
        onClick={() => onChange(option.value ?? option)}
        className={`px-3 py-2 text-sm rounded-md font-semibold transition ${value === (option.value ?? option) ? 'bg-brand-violet text-white' : 'bg-gray-700/70 hover:bg-gray-600'}`}
      >
        {option.label ?? option}
      </button>
    ))}
  </div>
);

export const Modal = ({ title, onClose, children, wide }) => {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()} className={`bg-[#10142c] text-gray-100 border border-gray-700 rounded-2xl w-full ${wide ? 'max-w-3xl' : 'max-w-md'} max-h-[85vh] flex flex-col`}>
        <div className="flex justify-between items-center p-5 border-b border-gray-800">
          <h3 className="text-xl font-bold font-orbitron">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close"><FiX size={22} /></button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const ModelBadge = ({ model, className = 'w-12 h-12' }) => (
  <div className={`${className} shrink-0 rounded-lg bg-gradient-to-br ${model.color} flex items-center justify-center font-bold text-black font-orbitron`}>
    {model.name.split(' ').slice(0, 2).map((w) => w[0]).join('')}
  </div>
);

export const Avatar = ({ name, className = 'w-10 h-10' }) => (
  <div className={`${className} shrink-0 rounded-full bg-gradient-to-br from-brand-pink to-brand-violet flex items-center justify-center font-bold text-white`}>
    {(name || '?').charAt(0).toUpperCase()}
  </div>
);

export const KeyNotice = () =>
  getApiKey() ? null : (
    <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/40 text-yellow-200 text-sm">
      <FiAlertTriangle className="shrink-0 mt-0.5" />
      <p>
        No AI key yet, so battles can't generate or score answers. <Link to="/settings" className="underline font-bold">Add a free OpenRouter key in Settings</Link>.
      </p>
    </div>
  );

/** Simple page frame with a top bar, used by battle and info pages. */
export const Page = ({ title, subtitle, back = '/battle-mode', actions, children, wide, backdrop }) => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen text-white font-sans p-4 sm:p-8" style={{ background: backdrop ? `linear-gradient(rgba(10,12,31,0.92), rgba(10,12,31,0.95)), url('${backdrop}') center / cover fixed` : 'radial-gradient(circle at top, #1a2035 0%, #0a0c1f 70%)' }}>
      <div className={`${wide ? 'max-w-7xl' : 'max-w-5xl'} mx-auto`}>
        <div className="flex justify-between items-center gap-3 mb-6">
          <button type="button" onClick={() => navigate(back)} className="flex items-center gap-2 text-brand-cyan hover:underline"><FiArrowLeft /> Back</button>
          <div className="flex items-center gap-2">
            {actions}
            <button type="button" aria-label="Settings" onClick={() => navigate('/settings')} className="p-2.5 rounded-full bg-gray-800 hover:bg-gray-700"><FiUser /></button>
          </div>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold font-orbitron text-glow-cyan text-center mb-2">{title}</h1>
        {subtitle && <p className="text-gray-400 text-center mb-8">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
};

export const formatDuration = (seconds) => {
  const s = Math.max(0, Math.floor(seconds));
  const days = Math.floor(s / 86400);
  const clock = [Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':');
  return days ? `${days}d ${clock}` : clock;
};

/** Current time, refreshed every second, for countdowns. */
export const useNow = () => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
};
