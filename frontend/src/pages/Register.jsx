import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import CaesarBust from '../components/CaesarBust';
import authService from '../services/authService';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      await authService.register(email, password);
      setSuccess(true);
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.response?.data?.detail || 'An account with this email already exists.');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0D0D0D] p-4 font-sans text-white">
      <CaesarBust />

      <div className="w-full max-w-[480px] bg-[#141414] border border-zinc-900 p-12 shadow-2xl relative">

        {success && (
          <div className="mb-8 p-5 border border-[#A37E2C]/50 bg-[#A37E2C]/5 text-[#A37E2C] text-sm flex items-center gap-4 animate-in fade-in duration-300">
            <CheckCircle2 size={18} />
            <span className="opacity-90 font-bold uppercase tracking-wider text-[11px]">
              Account created! Redirecting to login...
            </span>
          </div>
        )}

        {error && (
          <div className="mb-8 p-5 border border-[#CC5F44]/50 bg-[#CC5F44]/5 text-[#CC5F44] text-sm flex items-center gap-4 animate-in shake-in">
            <AlertCircle size={18} />
            <span className="opacity-90 font-bold uppercase tracking-wider text-[11px]">{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] opacity-50 text-white">Email Address</label>
            <input
              type="email"
              required
              placeholder="your@email.com"
              className="w-full bg-[#080808] border border-zinc-800 px-4 h-[50px] text-sm outline-none focus:border-[#CC5F44] transition-all placeholder:text-zinc-800"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] opacity-50 text-white">Create Password</label>
            <input
              type="password"
              required
              placeholder="........"
              className="w-full bg-[#080808] border border-zinc-800 px-4 h-[50px] text-sm outline-none focus:border-[#CC5F44] transition-all placeholder:text-zinc-800"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] opacity-50 text-white">Confirm Security Key</label>
            <input
              type="password"
              required
              placeholder="........"
              className="w-full bg-[#080808] border border-zinc-800 px-4 h-[50px] text-sm outline-none focus:border-[#CC5F44] transition-all placeholder:text-zinc-800"
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#CC5F44] text-white py-4 font-black text-xs uppercase tracking-[0.3em] hover:bg-[#D96A4F] active:scale-[0.99] transition-all mt-4 shadow-lg shadow-orange-950/20"
          >
            Create Account
          </button>
        </form>

        <div className="mt-10 text-center border-t border-zinc-900 pt-8">
          <p className="text-zinc-600 text-[10px] font-bold uppercase tracking-widest">
            Already a member? <Link to="/" className="text-[#CC5F44] hover:text-white ml-2 transition-colors">Sign in</Link>
          </p>
        </div>
      </div>

      <footer className="mt-16 text-zinc-800 text-[9px] tracking-[0.6em] uppercase font-black">
        © 2026 Prioritise Protocol
      </footer>
    </div>
  );
};

export default Register;