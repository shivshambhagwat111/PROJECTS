import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBarChart2, FiHome } from 'react-icons/fi';
import { getMatch } from '../lib/storage';
import { Button } from './ui';

const ResultScreen = ({ heading, glow, colors }) => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const match = getMatch(state?.matchId);
  const [confetti] = useState(() =>
    Array.from({ length: 40 }, (_, id) => ({
      id, x: Math.random() * 100, color: colors[id % colors.length], duration: 2 + Math.random() * 3, delay: Math.random() * 2,
    })));

  return (
    <div className="min-h-screen flex flex-col items-center justify-center overflow-hidden text-white text-center p-4" style={{ background: 'radial-gradient(ellipse at bottom, #0f172a 0%, #000 100%)' }}>
      {confetti.map((c) => (
        <motion.div key={c.id} className="absolute top-0 w-2 h-4" style={{ left: `${c.x}vw`, backgroundColor: c.color }} initial={{ y: '-10vh' }} animate={{ y: '110vh', rotate: 360 }} transition={{ duration: c.duration, delay: c.delay, repeat: Infinity, ease: 'linear' }} />
      ))}
      <div className="z-10">
        <h1 className="text-6xl md:text-7xl font-bold font-orbitron tracking-widest" style={{ textShadow: `0 0 20px ${glow}` }}>{heading}</h1>
        {match ? (
          <p className="text-xl mt-6">{match.leftName} <b className="text-cyan-300">{match.leftScore}</b> <span className="text-gray-400">vs</span> {match.rightName} <b className="text-red-300">{match.rightScore}</b></p>
        ) : <p className="mt-6 text-gray-400">No finished battle yet.</p>}
        <div className="mt-12 flex flex-wrap gap-4 justify-center">
          {match && <Button variant="violet" onClick={() => navigate(`/battle-analytics?match=${match.id}`)}><FiBarChart2 /> Battle analytics</Button>}
          <Button onClick={() => navigate('/battle-mode')}><FiHome /> Battle selection</Button>
        </div>
      </div>
    </div>
  );
};

export default ResultScreen;
