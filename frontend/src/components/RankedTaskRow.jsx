import React from 'react';
import { X } from 'lucide-react';

const RankedTaskRow = ({ task, rank, onRemove }) => {
  const renderMetrics = () => {
    if (task.rice_data?.reach !== undefined || task.use_rice) {
      const { reach = 0, impact = 0, confidence = 0, effort = 1 } = task.rice_data || {};
      return `R: ${reach} • I: ${impact} • C: ${confidence}% • E: ${effort}`;
    }

    if (task.ice_data || task.use_ice) {
      const { impact = 0, confidence = 0, ease = 0 } = task.ice_data || {};
      return `I: ${impact} • C: ${confidence} • E: ${ease}`;
    }

    return 'No metrics available';
  };

  const displayScore = task.rice_score || task.ice_score || 0;

  return (
    <div className="group flex items-center gap-5 p-4 bg-[#0D0D0D] border border-zinc-900 rounded-sm hover:border-[#CC5F44]/30 transition-all relative">

      <div className="w-10 h-10 bg-[#111111] border border-zinc-800 flex items-center justify-center shrink-0">
        <span className="text-[#CC5F44] font-black italic text-lg leading-none">
          {rank}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-[12px] font-bold text-white uppercase tracking-wider truncate mb-1">
          {task.title}
        </h4>
        <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-tight italic">
          {renderMetrics()}
        </p>
      </div>

      <div className="flex flex-col items-end shrink-0 mr-4 tabular-nums">
        <div className="text-xl font-black text-[#CC5F44] leading-none tracking-tighter">
          {displayScore}
        </div>
        <div className="text-[8px] text-zinc-800 font-black uppercase tracking-widest mt-1">
          Score
        </div>
      </div>

      <button
        onClick={(e) => {
          e.preventDefault();
          onRemove(task.id);
        }}
        className="absolute -right-2 -top-2 w-6 h-6 bg-[#CC5F44] text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-[#D96A4F] z-10 shadow-lg"
      >
        <X size={12} strokeWidth={3} />
      </button>
    </div>
  );
};

export default RankedTaskRow;