import React from 'react';
import { Link } from 'react-router-dom';
import Brand from './Brand';
import { useAuth } from '../auth';
import { supabase } from '../supabaseClient';

const linkClass = 'hover:text-hpcl-orange-400 sm:text-lg';

const Navbar = () => {
  const { role } = useAuth();

  const logout = async () => {
    await supabase.auth.signOut({ scope: 'local' });
    // Full load of the home page, so no logged-in data stays in memory.
    window.location.assign('/');
  };

  return (
    <nav className="bg-hpcl-blue-700 p-4 text-white">
      <div className="container mx-auto flex flex-wrap gap-3 justify-between items-center">
        <Brand />
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          <li><Link to="/dashboard" className={linkClass}>Home</Link></li>
          {role === 'Manager' && (
            <li><Link to="/inspection-plan" className={linkClass}>Inspection Planner</Link></li>
          )}
          <li><Link to="/reports" className={linkClass}>Reports</Link></li>
          <li><Link to="/profile" className={linkClass}>Profile</Link></li>
          <li><button onClick={logout} className={linkClass}>Logout</button></li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
