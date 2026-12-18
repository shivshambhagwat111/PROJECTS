import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FiBarChart2, FiUser, FiAward, FiCalendar, FiBell, FiUsers, FiSettings, FiHome } from 'react-icons/fi';
import { FaHistory } from 'react-icons/fa';

const ITEMS = [
  ['/home', 'Dashboard', FiBarChart2],
  ['/profile', 'Profile', FiUser],
  ['/history', 'Battle History', FaHistory],
  ['/achievements', 'Achievements', FiAward],
  ['/events', 'Events', FiCalendar],
  ['/notifications', 'Notifications', FiBell],
  ['/community', 'Community', FiUsers],
  ['/settings', 'Settings', FiSettings],
];

/** Page frame with the dashboard sidebar (a scrolling tab strip on small screens). */
const SidebarLayout = ({ title, subtitle, children }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const item = ([path, label, Icon]) => (
    <button
      type="button"
      key={path}
      onClick={() => navigate(path)}
      className={`flex items-center gap-3 p-3 rounded-lg whitespace-nowrap text-left font-medium transition ${pathname === path ? 'bg-cyan-400/20 text-cyan-300' : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'}`}
    >
      <Icon size={20} /> {label}
    </button>
  );

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-dark-navy text-gray-200 font-sans">
      <nav className="lg:w-64 bg-[#060b18] p-4 flex lg:flex-col gap-1 overflow-x-auto shrink-0">
        <div className="hidden lg:flex items-center gap-2 mb-10">
          <span className="p-2 px-3 rounded-lg bg-gradient-to-br from-pink-500 to-purple-600 font-bold text-xl text-white">Z</span>
          <span className="text-xl font-bold">Zecathon</span>
        </div>
        {ITEMS.map(item)}
        <div className="lg:mt-auto">{item(['/home', 'Back to Home', FiHome])}</div>
      </nav>
      <main className="flex-1 p-4 sm:p-8 bg-hexagons">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-400 to-cyan-300">{title}</h1>
          {subtitle && <p className="text-gray-400 mt-2 mb-8">{subtitle}</p>}
          {children}
        </div>
      </main>
    </div>
  );
};

export default SidebarLayout;
