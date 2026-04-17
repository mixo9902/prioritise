import React, { useState, useMemo } from 'react';
import authService from '../services/authService';
import { User, Mail, Lock, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';

const Settings = ({ userEmail }) => {
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [status, setStatus] = useState({ type: '', message: '' });

  const displayEmail = useMemo(() => {
    if (userEmail) return userEmail;
    const user = authService.getCurrentUser();
    return user?.email || 'user@example.com';
  }, [userEmail]);

  const handleChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setStatus({ type: 'error', message: 'New passwords do not match' });
      return;
    }

    try {
      await authService.changePassword(passwordData.oldPassword, passwordData.newPassword);
      setStatus({ type: 'success', message: 'Password updated successfully' });
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.detail || 'Update failed'
      });
    }
  };

  return (
    <div className="max-w-6xl p-12 space-y-10 bg-[#080808] min-h-screen text-white font-sans">
      <header>
        <h1 className="text-3xl font-black italic tracking-tight mb-2 uppercase">Settings</h1>
        <p className="text-zinc-500 text-[10px] uppercase tracking-[0.3em] font-bold opacity-70">
          Account Control & Security
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#0D0D0D] border border-zinc-900 p-8 rounded-sm space-y-6 shadow-xl">
          <div className="flex items-center gap-3 mb-2">
            <User size={16} className="text-[#CC5F44]" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">Profile Identity</h3>
          </div>

          <div className="space-y-4">
            <div className="p-5 bg-[#080808] border border-zinc-900 rounded-sm group hover:border-zinc-700 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-zinc-900 rounded-sm flex items-center justify-center border border-zinc-800">
                  <User size={18} className="text-zinc-500" />
                </div>
                <div>
                  <p className="text-[9px] text-zinc-600 uppercase font-black tracking-widest mb-1">Authenticated As</p>
                  <p className="text-sm font-bold text-zinc-300 tracking-tight">{displayEmail}</p>
                </div>
              </div>
            </div>

            <div className="p-5 bg-[#080808] border border-zinc-900 rounded-sm group hover:border-zinc-700 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-zinc-900 rounded-sm flex items-center justify-center border border-zinc-800">
                  <Mail size={18} className="text-zinc-500" />
                </div>
                <div>
                  <p className="text-[9px] text-zinc-600 uppercase font-black tracking-widest mb-1">Primary Email</p>
                  <p className="text-sm font-bold text-zinc-300 tracking-tight">{displayEmail}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#0D0D0D] border border-zinc-900 p-8 rounded-sm shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <Lock size={16} className="text-[#CC5F44]" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">Security Protocol</h3>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[9px] uppercase font-black text-zinc-600 tracking-widest">Current Password</label>
              <input
                type="password"
                name="oldPassword"
                value={passwordData.oldPassword}
                onChange={handleChange}
                className="w-full bg-[#080808] border border-zinc-800 p-3.5 text-sm focus:border-[#CC5F44] outline-none transition-all text-white"
                placeholder="••••••••"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[9px] uppercase font-black text-zinc-600 tracking-widest">New Security Key</label>
              <input
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handleChange}
                className="w-full bg-[#080808] border border-zinc-800 p-3.5 text-sm focus:border-[#CC5F44] outline-none transition-all text-white"
                placeholder="••••••••"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[9px] uppercase font-black text-zinc-600 tracking-widest">Verify New Key</label>
              <input
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handleChange}
                className="w-full bg-[#080808] border border-zinc-800 p-3.5 text-sm focus:border-[#CC5F44] outline-none transition-all text-white"
                placeholder="••••••••"
                required
              />
            </div>

            {status.message && (
              <div className={`p-4 border text-[10px] font-black uppercase tracking-[0.15em] flex items-center gap-3 ${
                status.type === 'success'
                  ? 'border-[#A37E2C]/30 bg-[#A37E2C]/5 text-[#A37E2C]'
                  : 'border-[#CC5F44]/30 bg-[#CC5F44]/5 text-[#CC5F44]'
              }`}>
                {status.type === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                {status.message}
              </div>
            )}

            <button type="submit" className="w-full bg-[#CC5F44] py-4 mt-4 font-black text-[10px] uppercase tracking-[0.3em] hover:bg-[#D96A4F] active:scale-[0.98] transition-all text-white">
              Update Credentials
            </button>
          </form>
        </div>
      </div>

      {/* About Section */}
      <div className="bg-[#0D0D0D] border border-zinc-900 p-10 rounded-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <ShieldCheck size={120} />
        </div>

        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] mb-6 flex items-center gap-3 text-zinc-500">
           <ShieldCheck size={14} /> System Core
        </h3>
        <p className="text-sm text-zinc-500 leading-relaxed max-w-2xl font-medium">
          Prioritise is a precision instrument for data-driven product management. Our engine utilizes established mathematical frameworks like <span className="text-zinc-300">RICE</span>, <span className="text-zinc-300">ICE</span>, and <span className="text-zinc-300">Kano</span> to eliminate bias from your roadmap and focus execution on high-impact objectives.
        </p>

        <div className="mt-12 flex gap-16 border-t border-zinc-900/50 pt-8">
           <div>
             <p className="text-[8px] text-zinc-700 uppercase font-black tracking-[0.3em] mb-2">Build Version</p>
             <p className="text-xs font-bold text-zinc-400 font-mono">1.0.4-STABLE</p>
           </div>
           <div>
             <p className="text-[8px] text-zinc-700 uppercase font-black tracking-[0.3em] mb-2">Last Update</p>
             <p className="text-xs font-bold text-zinc-400 font-mono italic">APRIL 2026</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;