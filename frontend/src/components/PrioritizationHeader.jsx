import React from 'react';
import { Clock, Box, ChevronDown } from 'lucide-react';

const PrioritizationHeader = ({ title, subtitle, backlogs, selectedBacklog, onBacklogChange }) => {
  const isEisenhower = title?.toLowerCase().includes('eisenhower');

  return (
    <header className="mb-14 relative z-20 font-sans">
      <div className="flex items-center gap-2 mb-4 opacity-50">
        {isEisenhower ? (
          <>
            <Clock size={14} className="text-[#CC5F44]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white">
              Time Management
            </span>
          </>
        ) : (
          <>
            <Box size={14} className="text-[#CC5F44]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white">
              Product Prioritization
            </span>
          </>
        )}
      </div>

      <div className="mb-10">
        <h1 className="text-4xl text-white leading-none tracking-tighter font-bold">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[9px] text-zinc-600 uppercase tracking-[0.3em] mt-3 font-bold">
            {subtitle}
          </p>
        )}
      </div>

      <div className="bg-[#111111] border border-zinc-900 px-6 py-8 rounded-sm w-full flex items-center gap-4">
        <span className="text-sm font-bold text-white whitespace-nowrap">
          Select Backlog:
        </span>

        <div className="relative min-w-[200px]">
          <select
            className="w-full bg-transparent border border-zinc-800 px-4 py-2 text-xs font-bold text-zinc-300 outline-none cursor-pointer appearance-none pr-10 hover:border-zinc-700 transition-colors rounded-sm"
            value={selectedBacklog?.id || ''}
            onChange={(e) => onBacklogChange(Number(e.target.value))}
          >
            {backlogs.map(b => (
              <option key={b.id} value={b.id} className="bg-[#0D0D0D] text-white">
                {b.name}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 pointer-events-none"
          />
        </div>
      </div>
    </header>
  );
};

export default PrioritizationHeader;