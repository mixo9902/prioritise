import React from 'react';

const CaesarBust = () => {
  return (
    <div className="relative inline-flex items-center justify-center mb-10 group">
      <div className="absolute -inset-4 pointer-events-none">
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#CC5F44]/60"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#CC5F44]/60"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#CC5F44]/60"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#CC5F44]/60"></div>
      </div>

      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden rounded-lg">
        <div className="w-full h-[2px] bg-[#CC5F44]/30 shadow-[0_0_10px_#CC5F44] animate-scan-line"></div>
      </div>

      <div className="relative w-32 h-44 bg-[#0D0D0D] border border-zinc-900 rounded-sm overflow-hidden flex items-center justify-center shadow-2xl">
        <div className="absolute inset-0 pointer-events-none z-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%]"></div>

        <img
          src="/caesar.png"
          alt="Caesar Bust"
          className="w-full h-full object-cover brightness-75"
        />

        <div className="absolute inset-0 bg-[#CC5F44]/5 group-hover:bg-transparent transition-colors"></div>
      </div>

      <div className="absolute -right-16 top-0 hidden xl:block">
        <p className="text-[7px] text-[#CC5F44]/40 font-black uppercase tracking-[0.2em] [writing-mode:vertical-rl]">
          Data//Target//Acquisition
        </p>
      </div>
    </div>
  );
};

export default CaesarBust;