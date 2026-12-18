import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlay, FiSearch, FiBell, FiUser, FiEye } from 'react-icons/fi';
import { FaTrophy } from 'react-icons/fa';
import { Rocket, Swords } from 'lucide-react';
import Countdown from 'react-countdown';
import supabase from '../supabaseClient';
import UserStatus from '../components/UserStatus';
import InviteNotifications from '../components/InviteNotifications';
import { Modal, Button, formatDuration } from '../components/ui';
import { getHistory, read, write, KEYS } from '../lib/storage';
import { playerStats } from '../lib/stats';
import { EVENTS, eventWindow } from '../lib/events';
import { CHALLENGES } from '../lib/battle';
import { MODELS } from '../lib/models';
import useStandings from '../hooks/useStandings';
import { useOnlineStatus } from '../context/OnlineContext';
import { notifySuccess, notifyInfo } from '../lib/notify';

const SEARCHABLE = [
  ['Solo battle', '/solo-battle-setup'], ['Team battle', '/team-battle-setup'], ['vs AI battle', '/vs-ai-battle-setup'],
  ['Model vs model', '/battle-mode'], ['Events and tournaments', '/events'], ['Leaderboard rankings', '/leaderboard'],
  ['Battle history', '/history'], ['Achievements', '/achievements'], ['Community players', '/community'],
  ['Learn lessons quizzes', '/learn'], ['Notifications invites', '/notifications'], ['Settings profile API key', '/settings'], ['Help FAQ', '/info/faq'],
  ...MODELS.map((m) => [m.name, '/vs-ai-battle-setup', { preset: { selectedModel: m.id } }]),
];

const SearchBox = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const matches = query.trim() ? SEARCHABLE.filter(([label]) => label.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6) : [];
  const go = ([, path, state]) => { setQuery(''); navigate(path, { state }); };

  return (
    <form className="relative hidden md:block" onSubmit={(e) => { e.preventDefault(); if (matches[0]) go(matches[0]); }}>
      <input type="text" aria-label="Search" placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} className="bg-black/30 border border-gray-700 rounded-full py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-pink/50 w-48" />
      <FiSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
      {query.trim() && (
        <ul className="absolute mt-2 w-64 right-0 bg-[#10142c] border border-gray-700 rounded-xl overflow-hidden z-50 text-sm">
          {matches.map((m) => <li key={m[0]}><button type="button" onClick={() => go(m)} className="w-full text-left px-4 py-2 hover:bg-gray-700">{m[0]}</button></li>)}
          {!matches.length && <li className="px-4 py-2 text-gray-400">No matches</li>}
        </ul>
      )}
    </form>
  );
};

const StatCard = ({ icon, value, label, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
    className="bg-black/20 p-4 rounded-lg text-center"
  >
    {icon}
    <p className="text-2xl font-bold font-orbitron mt-2">{value}</p>
    <p className="text-sm text-gray-400">{label}</p>
  </motion.div>
);

const HomePage = () => {
  const [showWelcome, setShowWelcome] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const [sessionEmail, setSessionEmail] = useState(null);
  const email = location.state?.email || sessionEmail;

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSessionEmail(session?.user?.email ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user?.email ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);
  const [userName, setUserName] = useState('');
  const [loadingName, setLoadingName] = useState(true);

  const stats = playerStats(getHistory());
  const standings = useStandings();
  const { onlineUsers } = useOnlineStatus();
  const onlineCount = Object.values(onlineUsers).filter((u) => u.status === 'online').length;
  const [showDemo, setShowDemo] = useState(false);
  const tournament = EVENTS.find((e) => e.id === 'neon-speedway');
  const [tournamentStart] = useState(() => eventWindow(tournament).start);
  const [registered, setRegistered] = useState(() => Boolean(read(KEYS.events, {})[tournament.id]));
  const dailyChallenge = CHALLENGES[Math.floor(Date.now() / 86400000) % CHALLENGES.length];

  const toggleRegistration = () => {
    const saved = read(KEYS.events, {});
    if (registered) delete saved[tournament.id];
    else saved[tournament.id] = { since: Date.now() };
    write(KEYS.events, saved);
    setRegistered(!registered);
    (registered ? notifyInfo : notifySuccess)(registered ? 'Registration cancelled.' : `Registered for ${tournament.title}!`);
  };

  useEffect(() => {
  const fetchUserName = async () => {
    if (!email) {
      setUserName('');
      setLoadingName(false);
      return;
    }
    setLoadingName(true);
    const { data, error } = await supabase
      .from('zpw_profiles')
      .select('first_name, last_name, username')
      .eq('email', email)
      .limit(1)
      .maybeSingle();
    if (error) {
      setUserName('User');
    } else {
      setUserName(data?.first_name || data?.username || 'User');
    }
    setLoadingName(false);
  };
  fetchUserName();
}, [email]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, 4000); // Message disappears after 4 seconds

    return () => clearTimeout(timer); // Cleanup timer on component unmount
  }, []);

  const countdownRenderer = ({ days, hours, minutes, seconds, completed }) => {
    if (completed) {
      return <span className="text-2xl font-bold text-brand-cyan font-orbitron">Tournament has started!</span>;
    } else {
      return (
        <div className="grid grid-cols-4 gap-2 text-center">
          <div><div className="text-3xl font-orbitron">{String(days).padStart(2, '0')}</div><div className="text-xs text-gray-400">Days</div></div>
          <div><div className="text-3xl font-orbitron">{String(hours).padStart(2, '0')}</div><div className="text-xs text-gray-400">Hours</div></div>
          <div><div className="text-3xl font-orbitron">{String(minutes).padStart(2, '0')}</div><div className="text-xs text-gray-400">Minutes</div></div>
          <div><div className="text-3xl font-orbitron">{String(seconds).padStart(2, '0')}</div><div className="text-xs text-gray-400">Seconds</div></div>
        </div>
      );
    }
  };
  
  const NavLink = ({ path, children }) => (
    <button 
      onClick={() => navigate(path, { state: { email } })} 
      className={`pb-1 transition-colors duration-300 ${location.pathname === path ? 'text-brand-pink font-bold border-b-2 border-brand-pink' : 'text-gray-300 hover:text-brand-pink'}`}
    >
      {children}
    </button>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="bg-brand-dark min-h-screen text-brand-light font-sans overflow-x-hidden">
        {/* Header */}
        <motion.header 
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed top-0 left-0 right-0 bg-brand-dark-secondary/80 backdrop-blur-lg border-b border-brand-pink/20 z-50"
        >
          <div className="container mx-auto px-4 py-3 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-gradient-to-br from-brand-pink to-brand-violet shadow-lg">
                <span className="font-bold text-xl font-orbitron text-white" style={{textShadow: '0 2px 4px rgba(0,0,0,0.5)'}}>Z</span>
              </div>
              <h1 className="text-xl font-bold font-orbitron">Zecathon Prompt Wars</h1>
            </div>
            <nav className="hidden md:flex items-center gap-6 text-sm">
              <NavLink path="/home">Home</NavLink>
              <NavLink path="/battle-mode">Battles</NavLink>
              <NavLink path="/events">Events</NavLink>
              <NavLink path="/learn">Learn</NavLink>
							  <NavLink path="/history">History</NavLink>
            </nav>
            <div className="flex items-center gap-4">
              <SearchBox />
              {/* Friend Invite Notifications */}
              <InviteNotifications />
              <button onClick={() => navigate('/notifications', { state: { email }})} className="p-2 rounded-full hover:bg-gray-800 transition"><FiBell /></button>
              <button onClick={() => navigate("/settings")} className="p-2 rounded-full hover:bg-gray-800 transition"><FiUser /></button>
              {email ? (
    <button
      className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-5 rounded-full text-sm btn-glow-cyan"
      onClick={async () => {
        const confirmed = window.confirm('Are you sure you want to logout?');
        if (confirmed) {
          await supabase.auth.signOut();
          navigate('/'); // Redirect to landing page
        }
      }}
    >
      Logout
    </button>
  ) : (
    <Link to="/login" className="bg-brand-cyan text-brand-dark font-bold py-2 px-5 rounded-full text-sm btn-glow-cyan">Login</Link>
  )}
            </div>
          </div>
        </motion.header>

        <main className="pt-24">
          {/* Hero Section */}
          <section className="relative container mx-auto px-4 py-16 md:py-24">
            <div className="absolute inset-0 bg-[url('https://images.stockcake.com/public/e/e/4/ee483014-2d50-4f0c-95e0-dabb6ea9cc0e_large/neon-robot-night-stockcake.jpg')] bg-cover bg-center opacity-20"></div>
            
            <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
              <motion.div 
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
              >
                <AnimatePresence>
                  {showWelcome && (
                    <motion.div
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20, transition: { duration: 0.5 } }}
                      className="text-brand-gold font-bold text-lg mb-2 font-orbitron"
                    >
                      WELCOME!
                    </motion.div>
                  )}
                </AnimatePresence>
                <h2 className="text-5xl md:text-7xl font-bold font-orbitron my-4 text-glow-pink">Battle with AI.<br />Level Up Your Skills.</h2>
                <p className="max-w-lg text-gray-300 mb-8">
                  For students and finance professionals: practise prompting AI on real finance tasks, free. Battle the AI or other players and see exactly how you scored.
                </p>
                <div className="flex items-center gap-4">
                  <motion.button onClick={() => navigate('/battle-mode', { state: { email } })} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex items-center gap-2 bg-brand-cyan text-brand-dark font-bold py-3 px-8 rounded-full btn-glow-cyan">
                    <Rocket size={20} /> Start Battle
                  </motion.button>
                  <motion.button onClick={() => setShowDemo(true)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex items-center gap-2 bg-black/30 border border-brand-cyan text-brand-cyan py-3 px-8 rounded-full hover:bg-brand-cyan/10 transition">
                    <FiPlay /> Watch Demo
                  </motion.button>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.4 }}
                className="max-w-md mx-auto md:mx-0 md:ml-auto bg-black/30 backdrop-blur-md border border-brand-cyan/30 rounded-2xl p-6 card-border-glow animate-pulsating-glow"
              >
                <div className="flex items-center gap-3 mb-4">
                  <h3 className="font-orbitron text-xl text-glow-cyan">Next Tournament</h3>
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse-red shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>
                </div>
                <Countdown date={tournamentStart} renderer={countdownRenderer} />
                <p className="text-sm text-gray-400 mt-3 text-center">{tournament.title} · {new Date(tournamentStart).toLocaleString()}</p>
              </motion.div>
            </div>
          </section>

          {/* Dashboard Section */}
          <section className="container mx-auto px-4 py-16 relative">
              <div className="absolute inset-0 bg-[url('https://t3.ftcdn.net/jpg/11/53/13/24/360_F_1153132473_2LY5q3eFVYiyUi47vGuWDrsodxKlmpS3.jpg')] bg-cover bg-center opacity-10"></div>
              <div className="bg-black/30 backdrop-blur-md border border-brand-cyan/20 rounded-2xl p-8 flex flex-col md:flex-row items-center gap-8 card-border-glow relative z-10">
                  <div className="flex-1">
                      <motion.h3 
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: 0.2 }}
                          className="text-3xl font-bold font-orbitron mb-2 text-glow-cyan">{loadingName ? "Loading..." : userName ? `Welcome back, ${userName}!` : "Welcome, challenger!"}</motion.h3>
                      <motion.p 
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: 0.3 }}
                          className="text-gray-400 mb-6">Level {stats.level} · {stats.battles ? `${stats.battles} battles played` : "Play your first battle to start levelling up"}</motion.p>
                      <div className="grid grid-cols-2 gap-4 mb-6">
                          <StatCard icon={<FaTrophy className="mx-auto text-brand-cyan text-2xl"/>} value={stats.wins} label="Battles Won" delay={0.4} />
                          <StatCard icon={<FaTrophy className="mx-auto text-brand-cyan text-2xl"/>} value={stats.xp.toLocaleString()} label="XP Points" delay={0.5} />
                      </div>
                      <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: 0.6 }}
                          className="bg-black/20 p-4 rounded-lg text-center">
                          <p className="text-sm text-gray-400 mb-2">Win Rate</p>
                          <div className="w-full bg-gray-700 rounded-full h-2.5">
                              <motion.div 
                                  className="bg-brand-green h-2.5 rounded-full" 
                                  style={{boxShadow: "0 0 8px #22C55E"}}
                                  initial={{ width: 0 }}
                                  whileInView={{ width: `${stats.winRate}%` }}
                                  viewport={{ once: true }}
                                  transition={{ duration: 1, delay: 0.8 }}
                              />
                          </div>
                          <p className="text-2xl font-bold font-orbitron mt-2 text-brand-green">{stats.winRate}%</p>
                      </motion.div>
                      <motion.button 
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: 0.9 }}
                          className="w-full mt-6 flex items-center justify-center gap-2 bg-brand-cyan text-brand-dark font-bold py-3 px-8 rounded-full btn-glow-cyan"
                          onClick={() => navigate('/battle-mode', { state: { email } })}>
                          <FiPlay /> Continue Battle
                      </motion.button>
                  </div>
                  <motion.div 
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, delay: 0.4 }}
                      className="flex-shrink-0">
                      <motion.img 
                          src="https://wallpapers.com/images/hd/robot-pictures-7r7y13ibk040476d.jpg" 
                          alt="Robot Avatar" 
                          className="w-64 h-64 rounded-full border-4 border-brand-cyan animate-pulsating-glow object-cover" 
                          animate={{
                              y: [0, -10, 0],
                          }}
                          transition={{
                              duration: 6,
                              repeat: Infinity,
                              ease: "easeInOut"
                          }}
                      />
                  </motion.div>
              </div>
          </section>

          {/* Featured Battles Section */}
          <section className="container mx-auto px-4 py-16 relative">
            <div className="absolute inset-0 bg-[url('https://img.freepik.com/premium-photo/futuristic-arena-with-holographic-gladiator-battle_1022456-104815.jpg')] bg-cover bg-center opacity-10"></div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-4xl font-bold font-orbitron text-center mb-12 text-glow-pink relative z-10">Featured Battles</motion.h2>
            <div className="grid md:grid-cols-2 gap-8 relative z-10">
              <div className="bg-black/30 backdrop-blur-md border border-brand-cyan/20 rounded-2xl p-6 card-border-glow">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold font-orbitron">Challenge of the Day</h3>
                  <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">TODAY</span>
                </div>
                <p className="text-gray-400 mb-4 text-sm">{dailyChallenge.text}</p>
                <p className="text-sm text-gray-400 mb-6">{dailyChallenge.type}</p>
                <button onClick={() => navigate('/vs-ai-battle-setup', { state: { preset: { scenarioType: dailyChallenge.type } } })} className="w-full flex items-center justify-center gap-2 bg-brand-cyan text-brand-dark font-bold py-3 rounded-full btn-glow-cyan">
                  <Swords size={20} /> Join Battle
                </button>
              </div>
              <div className="bg-black/30 backdrop-blur-md border border-brand-cyan/20 rounded-2xl p-6 card-border-glow">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold font-orbitron">{tournament.title}</h3>
                  <span className="bg-yellow-500 text-white text-xs font-bold px-3 py-1 rounded-full">WEEKLY</span>
                </div>
                <p className="text-gray-400 mb-4 text-sm">{tournament.description}</p>
                <p className="text-sm text-gray-400 mb-6">Starts in {formatDuration((tournamentStart - Date.now()) / 1000)}</p>
                <button onClick={toggleRegistration} className="w-full flex items-center justify-center gap-2 bg-brand-green text-white font-bold py-3 rounded-full btn-glow-green">
                  <FaTrophy /> {registered ? 'Registered (click to cancel)' : 'Register'}
                </button>
              </div>
            </div>
          </section>

          {/* Updates & Stats Section */}
          <section className="container mx-auto px-4 py-16 relative">
              <div className="absolute inset-0 bg-[url('https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7cvP3PKlT6VVYRjK3GfKr7IQIBWfe6ZP7zWKn94cYgJXBdWqS4Z4PPSEbCMT-IG88Ouo&usqp=CAU')] bg-cover bg-center opacity-10"></div>
              <div className="grid md:grid-cols-3 gap-8 relative z-10">
                  <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                      className="md:col-span-2 bg-black/30 backdrop-blur-md border border-brand-cyan/20 rounded-2xl p-6 card-border-glow">
                      <h3 className="text-2xl font-bold font-orbitron mb-6 text-glow-pink">Latest Updates</h3>
                      <div className="space-y-4">
                          {[
                            ['Real finance challenges', 'Sixteen tasks across financial analysis, valuation, risk and personal finance.'],
                            ['New model line-up', 'Google Gemma 4, NVIDIA Nemotron 3 Ultra and Z.ai GLM 5.3 are now available in every battle mode.'],
                            ['Achievements and history', 'Your battles now unlock badges and can be reviewed with judge-by-judge analytics.'],
                            ['Team matches', 'Set up two teams, choose the rules and play multi-round matches.'],
                          ].map(([title, text]) => (
                            <div key={title} className="bg-black/20 p-4 rounded-lg">
                              <h4 className="font-bold text-brand-cyan font-orbitron mb-1">{title}</h4>
                              <p className="text-sm text-gray-400">{text}</p>
                            </div>
                          ))}
                      </div>
                  </motion.div>

                  <div className="space-y-8">
                      <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: 0.4 }}
                          className="bg-black/30 backdrop-blur-md border border-brand-cyan/20 rounded-2xl p-6 card-border-glow">
                          <h3 className="text-xl font-bold font-orbitron mb-4">Top Players</h3>
                          <ul className="space-y-3 text-sm">
                              {standings.players.slice(0, 3).map((player) => (
                                <li key={player.email} className="flex items-center justify-between"><span>#{player.rank} {player.name}</span> <span className="font-bold text-brand-green">{player.winRate}%</span></li>
                              ))}
                              {!standings.players.length && <li className="text-gray-400">{standings.loading ? 'Loading...' : 'No ranked players yet.'}</li>}
                          </ul>
                      </motion.div>

                      <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: 0.6 }}
                          className="bg-black/30 backdrop-blur-md border border-brand-cyan/20 rounded-2xl p-6 card-border-glow">
                          <h3 className="text-xl font-bold font-orbitron mb-4">Community Stats</h3>
                          <ul className="space-y-2 text-sm text-gray-300">
                              <li className="flex justify-between">Registered players <span className="font-bold text-white">{standings.totalPlayers || '—'}</span></li>
                              <li className="flex justify-between">Online now <span className="font-bold text-white">{onlineCount}</span></li>
                              <li className="flex justify-between">Ranked battles <span className="font-bold text-white">{standings.totalBattles}</span></li>
                          </ul>
                      </motion.div>
                  </div>
              </div>
          </section>

          {/* CTA Section */}
          {/* Online User Status Section */}
          <section className="container mx-auto px-4 py-16 relative">
              <div className="absolute inset-0 bg-gradient-to-b from-brand-dark/10 to-brand-dark-secondary/50 opacity-30"></div>
              <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="text-3xl md:text-4xl font-bold mb-8 text-center relative z-10 text-brand-cyan">
                  <span className="text-brand-pink">Online</span> Users
              </motion.h2>
              
              <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="max-w-md mx-auto relative z-10">
                  <UserStatus />
              </motion.div>
          </section>
          
          <section className="container mx-auto px-4 py-16">
              <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="bg-black/30 backdrop-blur-md border border-brand-cyan/20 rounded-2xl p-10 text-center card-border-glow">
                  <h2 className="text-3xl font-bold font-orbitron mb-2 text-glow-cyan">Never Miss a Battle</h2>
                  <p className="text-gray-200 mb-6">Register for events and get a reminder while the app is open.</p>
                  <Button onClick={() => navigate('/events')}>See events</Button>
              </motion.div>
          </section>
        </main>

        {showDemo && (
          <Modal title="How a battle works" onClose={() => setShowDemo(false)}>
            <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-300 mb-5">
              <li>Pick a mode and an AI model.</li>
              <li>Read the challenge and write a prompt before the timer ends.</li>
              <li>The model answers your prompt; your opponent does the same.</li>
              <li>An AI judge scores both out of 100 and the higher score wins.</li>
            </ol>
            <Button onClick={() => navigate('/vs-ai-battle-setup')}>Try it now</Button>
          </Modal>
        )}

        {/* Footer */}
        <footer className="bg-brand-dark-secondary border-t border-brand-pink/20 mt-16">
          <div className="container mx-auto px-4 py-8">
              <div className="grid md:grid-cols-4 gap-8 text-sm">
                  <div>
                      <h3 className="font-bold font-orbitron text-lg mb-4">Zecathon</h3>
                      <p className="text-gray-400">The ultimate platform for AI prompt engineering battles.</p>
                  </div>
                  {[
                    ['Quick Links', [['About Us', '/info/about'], ['Tournaments', '/events'], ['Leaderboard', '/leaderboard'], ['FAQ', '/info/faq']]],
                    ['Legal', [['Terms of Service', '/info/terms'], ['Privacy Policy', '/info/privacy'], ['Cookie Policy', '/info/cookies']]],
                    ['Explore', [['Community', '/community'], ['Learn', '/learn'], ['Support', '/info/support']]],
                  ].map(([heading, links]) => (
                    <div key={heading}>
                      <h3 className="font-bold font-orbitron text-lg mb-4">{heading}</h3>
                      <ul className="space-y-2 text-gray-400">
                        {links.map(([label, to]) => <li key={to}><Link to={to} className="hover:text-brand-pink transition">{label}</Link></li>)}
                      </ul>
                    </div>
                  ))}
              </div>
              <div className="mt-8 border-t border-gray-700 pt-4 text-center text-xs text-gray-500">
                  <p>&copy; {new Date().getFullYear()} Zecathon Prompt Wars. All rights reserved.</p>
              </div>
          </div>
        </footer>
      </div>
    </motion.div>
  );
};

export default HomePage;
