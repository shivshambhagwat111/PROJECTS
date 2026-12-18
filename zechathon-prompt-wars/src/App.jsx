import React from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import OnlineProvider from './context/OnlineContext';
import InviteProvider from './context/InviteContext';

import DefeatPage from './pages/DefeatPage';
import VSAIBattleArenaPage from './pages/vsAIBattleArenaPage';
import VSAIBattleSetupPage from './pages/vsAIBattleSetupPage';
import ResetPassword from './pages/ResetPassword';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import LoginSuccessPage from './pages/LoginSuccessPage';
import SuccessPage from './pages/SuccessPage';
import BattleModePage from './pages/BattleModePage';
import SoloBattleSetupPage from './pages/SoloBattleSetupPage';
import TeamBattleSetupPage from './pages/TeamBattleSetupPage';
import TeamLobbyPage from './pages/TeamLobbyPage';
import TeamCommandCenterPage from './pages/TeamCommandCenterPage';
import BattleArenaPage from './pages/BattleArenaPage';
import TeamBattleArenaPage from './pages/TeamBattleArenaPage';
import BattleAnalyticsPage from './pages/BattleAnalyticsPage';
import VictoryPage from './pages/VictoryPage';
import TeamVictoryPage from './pages/TeamVictoryPage';
import TeamStatsPage from './pages/TeamStatsPage';
import EventsPage from './pages/EventsPage';
import LocalBattlePage from './pages/LocalBattlePage';
import LearnPage from './pages/LearnPage';
import LandingPage from './pages/LandingPage';
import NotificationPage from './pages/NotificationPage';
import LeaderboardPage from './pages/LeaderboardPage';
import SettingsPage from './pages/SettingsPage';
import HistoryPage from './pages/HistoryPage';
import AchievementsPage from './pages/AchievementsPage';
import CommunityPage from './pages/CommunityPage';
import InfoPage from './pages/InfoPage';
import InviteWatcher from './components/InviteWatcher';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path='/' element={<LandingPage/>}></Route>
        <Route path="/defeat" element={<DefeatPage/>}/>
        <Route path="/vs-ai-battle-arena" element={<VSAIBattleArenaPage/>}/>
        <Route path="/vs-ai-battle-setup" element={<VSAIBattleSetupPage/>}/>
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path='/login' element={<LoginPage/>}></Route>
        <Route path="/login-success" element={<LoginSuccessPage />} />
        <Route path="/success" element={<SuccessPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/battle-mode" element={<BattleModePage />} />
        <Route path="/solo-battle-setup" element={<SoloBattleSetupPage />} />
        <Route path="/team-battle-setup" element={<TeamBattleSetupPage />} />
        <Route path="/team-lobby" element={<TeamLobbyPage />} />
        <Route path="/team-command-center" element={<TeamCommandCenterPage />} />
        <Route path="/battle-arena" element={<BattleArenaPage />} />
        <Route path="/team-battle-arena" element={<TeamBattleArenaPage />} />
        <Route path="/battle-analytics" element={<BattleAnalyticsPage />} />
        <Route path="/victory" element={<VictoryPage />} />
        <Route path="/team-victory" element={<TeamVictoryPage />} />
        <Route path="/team-stats" element={<TeamStatsPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/local-battle" element={<LocalBattlePage />} />
        <Route path="/learn" element={<LearnPage />} />
        <Route path="/notifications" element={<NotificationPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={<SettingsPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/achievements" element={<AchievementsPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/info/:slug" element={<InfoPage />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <OnlineProvider>
      <InviteProvider>
        <Router>
          <AnimatedRoutes  />
          <InviteWatcher />
          <ToastContainer position="bottom-right" theme="dark" autoClose={2500} />
        </Router>
      </InviteProvider>
    </OnlineProvider>
  );
}

export default App;
