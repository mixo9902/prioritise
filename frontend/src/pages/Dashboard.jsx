import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import statsService from '../services/statsService';
import {
  Layers, TrendingUp, Box, ChevronRight, Clock, Target
} from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState({
    stats: { total_tasks: 0, prioritized: 0, backlogs: 0 },
    recent: [],
    user_email: ''
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const dashboardData = await statsService.getDashboardStats();
        setData(dashboardData);
      } catch (err) {
        console.error("Dashboard data fetch failed:", err);
        if (err.response?.status === 401) navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-[#CC5F44] border-t-transparent animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white font-sans">
      <main className="p-12 max-w-7xl mx-auto">
        <header className="mb-12">
          <h2 className="text-3xl font-black tracking-tighter uppercase italic">Dashboard</h2>
          <p className="text-zinc-600 text-xs mt-1 uppercase tracking-[0.2em]">Task prioritization overview</p>
        </header>

        <div className="grid grid-cols-3 gap-6 mb-12">
          {[
            { label: 'Total Tasks', value: data.stats.total_tasks, sub: 'Active tasks in system', Icon: Layers, color: 'text-[#CC5F44]' },
            { label: 'Prioritized', value: data.stats.prioritized, sub: 'Tasks with frameworks', Icon: TrendingUp, color: 'text-yellow-600' },
            { label: 'Backlogs', value: data.stats.backlogs, sub: 'Active backlogs', Icon: Box, color: 'text-[#CC5F44]' }
          ].map((item, i) => (
            <div key={i} className="bg-[#141414] border border-zinc-800 p-8">
              <div className="flex justify-between items-start mb-4">
                <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-200">{item.label}</p>
                <item.Icon className={item.color} size={16} />
              </div>
              <p className="text-[42px] font-black leading-none mb-3 tracking-tighter">{item.value}</p>
              <p className="text-zinc-600 text-[10px] uppercase tracking-widest font-bold">{item.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-8 mb-16">
          <div className="bg-[#141414] border border-zinc-800 p-8">
            <div className="flex items-center gap-3 mb-8">
              <Target className="text-[#CC5F44]" size={18} />
              <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-zinc-100">Product Prioritization</h3>
            </div>
            <div className="space-y-1">
              {['RICE', 'ICE', 'MoSCoW', 'Kano'].map(m => (
                <Link
                  key={m}
                  to={`/${m.toLowerCase()}`}
                  className="w-full flex justify-between items-center py-4 px-2 hover:bg-white/[0.03] transition-all group border-b border-zinc-800/50 last:border-0"
                >
                  <span className="text-sm text-zinc-400 group-hover:text-white transition-colors font-medium">{m}</span>
                  <ChevronRight size={14} className="text-zinc-800 group-hover:text-[#CC5F44] transition-colors" />
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-[#141414] border border-zinc-800 p-8">
            <div className="flex items-center gap-3 mb-8">
              <Clock className="text-[#CC5F44]" size={18} />
              <h3 className="font-bold uppercase tracking-[0.2em] text-[11px] text-zinc-100">Time Management</h3>
            </div>
            <Link
              to="/eisenhower"
              className="w-full flex justify-between items-center p-5 bg-[#1A1A1A] border border-zinc-800 hover:bg-[#222] hover:border-zinc-700 transition-all group"
            >
              <span className="text-sm text-zinc-400 group-hover:text-white font-medium">Eisenhower Matrix</span>
              <ChevronRight size={14} className="text-zinc-800 group-hover:text-[#CC5F44] transition-colors" />
            </Link>
          </div>
        </div>

        <section>
          <h4 className="text-[11px] font-bold uppercase tracking-[0.3em] text-zinc-600 mb-8 px-1">Recently Updated</h4>
          <div className="space-y-3">
            {data.recent && data.recent.length > 0 ? (
              data.recent.map(task => (
                <div key={task.id} className="bg-[#141414] border border-zinc-800 p-6 flex justify-between items-center">
                   <div className="space-y-2">
                      <p className="text-zinc-200 text-sm font-bold">{task.title}</p>
                      <div className="flex items-center gap-4">
                        <span className="text-[9px] font-black px-2 py-0.5 bg-[#CC5F44]/10 text-[#CC5F44] border border-[#CC5F44]/30 uppercase">
                          {task.method}
                        </span>
                        <span className="text-[10px] text-zinc-600 font-bold tracking-widest">{task.date}</span>
                      </div>
                   </div>
                   <ChevronRight size={16} className="text-zinc-900" />
                </div>
              ))
            ) : (
              <div className="py-12 border border-dashed border-zinc-800 flex items-center justify-center">
                <p className="text-zinc-700 text-[10px] uppercase font-bold tracking-widest">No recent activity detected</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;