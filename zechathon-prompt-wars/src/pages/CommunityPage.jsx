import React from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarLayout from '../components/AppSidebar';
import UserStatus from '../components/UserStatus';
import { Card, Button } from '../components/ui';

const CommunityPage = () => {
  const navigate = useNavigate();
  return (
    <SidebarLayout title="Community" subtitle="Find players, challenge them and compare results.">
      <Card title="Players" className="mb-6"><UserStatus /></Card>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => navigate('/leaderboard')}>Leaderboard</Button>
        <Button variant="violet" onClick={() => navigate('/learn#community')}>Community tutorials</Button>
      </div>
    </SidebarLayout>
  );
};

export default CommunityPage;
