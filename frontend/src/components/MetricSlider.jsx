import React from 'react';

const MetricSlider = ({ name, value, onChange, min = 0, max = 100, step = 1, unit = "", description }) => {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-4 mb-10 group">
      <div className="flex justify-between items-end">
        <label className="text-[11px] font-bold text-white uppercase tracking-wider opacity-90 group-hover:opacity-100 transition-opacity">
          {name}
        </label>
        <div className="flex items-baseline gap-1">
          <span className="text-xl font-black text-[#CC5F44] tabular-nums leading-none">
            {value}
          </span>
          <span className="text-[10px] font-bold text-zinc-700 uppercase tracking-tighter">/{max}{unit}</span>
        </div>
      </div>

      <div className="relative h-6 w-full flex items-center">
        <div className="absolute w-full h-4 bg-[#111111] rounded-full border border-zinc-900/50 overflow-hidden">
          <div
            className="absolute top-0 left-0 h-full bg-[#CC5F44] transition-all duration-150 ease-out shadow-[0_0_25px_rgba(204,95,68,0.2)]"
            style={{ width: `${percentage}%` }}
           />
        </div>

        <div
          className="absolute w-5 h-5 bg-[#080808] border-2 border-[#CC5F44] rounded-full shadow-[0_0_15px_rgba(0,0,0,0.8)] z-10 pointer-events-none group-hover:scale-110 transition-transform duration-150 ease-out"
          style={{
            left: `calc(${percentage}% - 10px)`,
            transition: 'left 0.15s ease-out'
          }}
         />

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer z-20"
        />
      </div>

      <div className="flex justify-between items-start">
        <p className="text-[9px] text-zinc-600 uppercase font-bold tracking-tight">
          {description || "How confident are you in your estimates?"}
        </p>
        <div className="flex gap-4">
          <span className="text-[8px] font-bold text-zinc-800 uppercase tabular-nums">{min}</span>
          <span className="text-[8px] font-bold text-zinc-800 uppercase tabular-nums">{max}</span>
        </div>
      </div>
    </div>
  );
};

export default MetricSlider;