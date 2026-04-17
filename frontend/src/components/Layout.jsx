import React, { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';
import {
  LayoutGrid,
  ListTodo,
  Database,
  Clock,
  Settings,
  LogOut,
  User
} from 'lucide-react';

const Layout = ({ children, userEmail }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const displayEmail = useMemo(() => {
    if (userEmail) return userEmail;
    // Використовуємо сервіс для отримання email з токена
    const user = authService.getCurrentUser();
    return user?.email || 'user@example.com';
  }, [userEmail]);

  const handleLogout = () => {
    authService.logout();
    navigate('/');
    window.location.reload();
  };

  const isActive = (path) => location.pathname === path;

  const getItemClass = (path) => `
    w-full flex items-center gap-4 px-6 py-3.5 transition-all relative group
    ${isActive(path)
      ? 'bg-[#161616] text-[#CC5F44] font-bold border-l-2 border-[#CC5F44]'
      : 'text-zinc-500 hover:text-white border-l-2 border-transparent'}
  `;

  return (
    <div className="min-h-screen bg-[#080808] flex text-white font-sans">
      <aside className="w-72 border-r border-zinc-900 flex flex-col sticky top-0 h-screen bg-[#0D0D0D]">

        {/* LOGO SECTION WITH CAESAR */}
        <div className="p-8 flex items-center gap-4">
          <div className="relative">
            <div className="absolute -inset-1 border border-[#CC5F44]/30 rounded-sm"></div>
            <div className="w-10 h-10 border border-[#CC5F44]/40 bg-[#080808] flex items-center justify-center relative z-10 overflow-hidden rounded-sm">
              <img
                src="/caesar.png"
                alt="Caesar"
                className="w-full h-full object-cover"
              />
              {/* Scanlines effect overlay */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_2px] pointer-events-none"></div>
            </div>
          </div>
          <span className="font-black text-2xl tracking-tight text-white uppercase italic">Prioritise</span>
        </div>

        <nav className="flex-1 mt-4 space-y-1 overflow-y-auto no-scrollbar">
          <button onClick={() => navigate('/dashboard')} className={getItemClass('/dashboard')}>
            <LayoutGrid size={20} /> <span className="text-sm uppercase tracking-widest">Dashboard</span>
          </button>

          <button onClick={() => navigate('/backlog')} className={getItemClass('/backlog')}>
            <ListTodo size={20} /> <span className="text-sm uppercase tracking-widest">Backlog</span>
          </button>

          <div className="my-8 px-8 border-t border-zinc-900/50"></div>

          <div className="flex items-center gap-3 px-8 mb-4 opacity-40">
            <Database size={14} />
            <span className="text-[10px] uppercase tracking-[0.2em] font-black">Product Prioritization</span>
          </div>

          <button onClick={() => navigate('/rice')} className={getItemClass('/rice')}>
            <span className="text-sm font-black tracking-[0.2em]">RICE</span>
          </button>
          <button onClick={() => navigate('/ice')} className={getItemClass('/ice')}>
            <span className="text-sm font-black tracking-[0.2em]">ICE</span>
          </button>
          <button onClick={() => navigate('/moscow')} className={getItemClass('/moscow')}>
            <span className="text-sm font-black tracking-[0.2em]">MoSCoW</span>
          </button>
          <button onClick={() => navigate('/kano')} className={getItemClass('/kano')}>
            <span className="text-sm font-black tracking-[0.2em]">Kano</span>
          </button>

          <div className="my-8 px-8 border-t border-zinc-900/50"></div>

          <div className="flex items-center gap-3 px-8 mb-4 opacity-40">
            <Clock size={14} />
            <span className="text-[10px] uppercase tracking-[0.2em] font-black">Time Management</span>
          </div>

          <button onClick={() => navigate('/eisenhower')} className={getItemClass('/eisenhower')}>
            <span className="text-sm font-black tracking-[0.1em]">Eisenhower Matrix</span>
          </button>
        </nav>

        {/* FOOTER SECTION */}
        <div className="mt-auto border-t border-zinc-900 bg-[#0A0A0A]">
          <button
            onClick={() => navigate('/settings')}
            className={`w-full flex items-center gap-4 px-8 py-5 transition-all ${isActive('/settings') ? 'text-[#CC5F44]' : 'text-zinc-500 hover:text-white'}`}
          >
            <Settings size={20} /> <span className="text-sm font-bold uppercase tracking-widest">Settings</span>
          </button>

          <div className="px-8 py-4 flex items-center gap-4 bg-[#0D0D0D]">
             <div className="w-10 h-10 bg-zinc-900 border border-zinc-800 flex items-center justify-center rounded-sm">
                <User size={18} className="text-zinc-700" />
             </div>
             <div className="flex flex-col truncate">
               <span className="text-[11px] text-zinc-500 font-bold truncate tracking-tight">{displayEmail}</span>
             </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-8 py-5 text-zinc-500 hover:text-[#CC5F44] transition-all border-t border-zinc-900/50"
          >
            <LogOut size={20} /> <span className="text-sm font-bold uppercase tracking-widest">Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto bg-[#080808]">
        {children}
      </main>
    </div>
  );
};

export default Layout;