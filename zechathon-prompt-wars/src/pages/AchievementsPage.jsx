import React from 'react';
import { FiAward, FiLock } from 'react-icons/fi';
import SidebarLayout from '../components/AppSidebar';
import { getHistory } from '../lib/storage';
import { achievements, playerStats } from '../lib/stats';
import { Card } from '../components/ui';

const AchievementsPage = () => {
  const history = getHistory();
  const list = achievements(history);
  const stats = playerStats(history);

  return (
    <SidebarLayout title="Achievements" subtitle={`Level ${stats.level} · ${stats.xp} XP · ${list.filter((a) => a.unlocked).length} of ${list.length} unlocked`}>
      <div className="grid sm:grid-cols-2 gap-4">
        {list.map((a) => (
          <Card key={a.name} className={a.unlocked ? 'border-yellow-400/60' : 'opacity-70'}>
            <div className="flex items-center gap-3">
              {a.unlocked ? <FiAward className="text-yellow-400 text-3xl" /> : <FiLock className="text-gray-500 text-3xl" />}
              <div className="flex-1">
                <p className="font-bold">{a.name}</p>
                <p className="text-sm text-gray-400">{a.description}</p>
                <div className="h-1.5 bg-gray-700 rounded-full mt-2"><div className="h-1.5 bg-yellow-400 rounded-full" style={{ width: `${(a.value / a.goal) * 100}%` }} /></div>
                <p className="text-xs text-gray-500 mt-1">{a.value} / {a.goal}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </SidebarLayout>
  );
};

export default AchievementsPage;
