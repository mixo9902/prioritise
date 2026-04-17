import React, { useState, useEffect } from 'react';
import backlogService from '../services/backlogService';
import riceService from '../services/riceService';
import { X, ChevronDown, Trophy } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  useDroppable
} from '@dnd-kit/core';

import PrioritizationHeader from '../components/PrioritizationHeader';
import AvailableTasksPanel from '../components/AvailableTasksPanel';
import MetricSlider from '../components/MetricSlider';
import TaskCard from '../components/TaskCard';
import RankedTaskRow from '../components/RankedTaskRow';

const CalculatorDropZone = ({ activeTask, availableTasks, onSelect, onClear }) => {
  const { setNodeRef, isOver } = useDroppable({ id: 'calculator-drop-zone' });

  return (
    <div className="mb-12">
      <label className="text-[11px] font-bold text-white uppercase tracking-wider mb-4 block opacity-90">
        Select Task
      </label>

      {activeTask ? (
        <div className="flex justify-between items-center bg-[#111111] border border-[#CC5F44] p-5 rounded-sm">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-[#4ADE80] rounded-full shadow-[0_0_8px_rgba(74,222,128,0.4)]" />
            <span className="text-sm font-bold text-white uppercase tracking-tight">{activeTask.title}</span>
          </div>
          <button onClick={onClear} className="text-zinc-500 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div
            ref={setNodeRef}
            className={`h-20 border border-dashed rounded-sm flex items-center justify-center transition-all duration-200 ${
              isOver ? 'border-[#CC5F44] bg-[#CC5F44]/5' : 'border-zinc-800 bg-transparent'
            }`}
          >
            <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
              {isOver ? 'Drop here' : 'Drag a task here or select below'}
            </span>
          </div>

          <div className="relative">
            <select
              className="w-full bg-[#111111] border border-zinc-900 p-3.5 text-[11px] font-bold text-zinc-500 uppercase tracking-widest outline-none appearance-none cursor-pointer hover:border-zinc-700 transition-colors rounded-sm"
              onChange={(e) => {
                const task = availableTasks.find(t => t.id === Number(e.target.value));
                if (task) onSelect(task);
              }}
              value=""
            >
              <option value="" disabled>Or select from list</option>
              {availableTasks.map(t => (
                <option key={t.id} value={t.id} className="bg-[#0D0D0D] text-white">{t.title}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-700 pointer-events-none" />
          </div>
        </div>
      )}
    </div>
  );
};

const RicePage = () => {
  const [backlogs, setBacklogs] = useState([]);
  const [selectedBacklog, setSelectedBacklog] = useState(null);
  const [availableTasks, setAvailableTasks] = useState([]);
  const [rankings, setRankings] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [activeTask, setActiveTask] = useState(null);
  const [metrics, setMetrics] = useState({ reach: 1000, impact: 3, confidence: 80, effort: 2 });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const riceScore = Math.round((metrics.reach * metrics.impact * (metrics.confidence / 100)) / metrics.effort);

  useEffect(() => { fetchInitialData(); }, []);

  const fetchInitialData = async () => {
    try {
      const data = await backlogService.getBacklogs();
      setBacklogs(data);
      if (data.length > 0) {
        setSelectedBacklog(data[0]);
        fetchTasks(data[0].id);
      }
    } catch (err) { console.error("Init Error:", err); }
  };

  const fetchTasks = async (backlogId) => {
    try {
      const riceTasks = await riceService.getRiceTasks(backlogId);
      setAvailableTasks(riceTasks.filter(t => !t.rice_score || t.rice_score === 0));
      setRankings(riceTasks.filter(t => t.rice_score > 0).sort((a, b) => b.rice_score - a.rice_score));
    } catch (err) { console.error("Fetch Error:", err); }
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);
    if (over && over.id === 'calculator-drop-zone') {
      const task = active.data.current.task;
      if (task) setActiveTask(task);
    }
  };

  const handleScore = async () => {
    if (!activeTask) return;
    try {
      await riceService.submitRiceScore(activeTask.id, metrics, riceScore);
      fetchTasks(selectedBacklog.id);
      setActiveTask(null);
      setMetrics({ reach: 1000, impact: 3, confidence: 80, effort: 2 });
    } catch (err) { console.error("Submit Error:", err); }
  };

  const handleRemoveRank = async (taskId) => {
    try {
      await riceService.resetRiceScore(taskId);
      fetchTasks(selectedBacklog.id);
    } catch (err) { console.error("Reset Error:", err); }
  };

  return (
    <div className="p-12 bg-[#080808] min-h-screen text-white font-sans">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={(e) => setActiveId(e.active.id)} onDragEnd={handleDragEnd}>

        <PrioritizationHeader
          title="RICE FRAMEWORK"
          subtitle="Reach × Impact × Confidence ÷ Effort"
          backlogs={backlogs}
          selectedBacklog={selectedBacklog}
          onBacklogChange={(id) => {
            const b = backlogs.find(x => x.id === id);
            setSelectedBacklog(b);
            fetchTasks(id);
            setActiveTask(null);
          }}
        />

        <div className="flex gap-12 items-start max-w-[1600px] mx-auto">
          <AvailableTasksPanel tasks={availableTasks} />

          <div className="flex-1 space-y-8">
            <div className="bg-[#0D0D0D] border border-zinc-900 p-10 rounded-sm">
              <h3 className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-10">
                Calculate RICE Score
              </h3>

              <CalculatorDropZone
                activeTask={activeTask}
                availableTasks={availableTasks}
                onSelect={setActiveTask}
                onClear={() => setActiveTask(null)}
              />

              <div className="space-y-10">
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-white uppercase tracking-wider opacity-90">Reach (people per period)</label>
                  <input
                    type="number" value={metrics.reach}
                    onChange={(e) => setMetrics({...metrics, reach: Number(e.target.value)})}
                    className="w-full bg-[#111111] border border-zinc-900 p-4 text-sm font-medium text-white focus:border-[#CC5F44] outline-none rounded-sm"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-white uppercase tracking-wider opacity-90">Impact</label>
                  <div className="relative">
                    <select
                      value={metrics.impact}
                      onChange={(e) => setMetrics({...metrics, impact: Number(e.target.value)})}
                      className="w-full bg-[#111111] border border-zinc-900 p-4 text-sm font-bold text-white outline-none appearance-none cursor-pointer focus:border-[#CC5F44] rounded-sm uppercase"
                    >
                      <option value={3}>3 - Massive</option>
                      <option value={2}>2 - High</option>
                      <option value={1}>1 - Medium</option>
                      <option value={0.5}>0.5 - Low</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                  </div>
                </div>

                <MetricSlider
                  name={`Confidence (${metrics.confidence}%)`}
                  value={metrics.confidence}
                  min={0} max={100} step={1}
                  onChange={(val) => setMetrics({...metrics, confidence: val})}
                  description="Reliability of your estimates."
                />

                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-white uppercase tracking-wider opacity-90">Effort (person-months)</label>
                  <input
                    type="number" step="0.5" value={metrics.effort}
                    onChange={(e) => setMetrics({...metrics, effort: Math.max(0.1, Number(e.target.value))})}
                    className="w-full bg-[#111111] border border-zinc-900 p-4 text-sm font-medium text-white focus:border-[#CC5F44] outline-none rounded-sm"
                  />
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-zinc-900 flex items-center justify-between">
                <span className="text-[11px] font-bold text-white uppercase tracking-[0.2em]">RICE Score</span>
                <div className="text-5xl font-black text-[#CC5F44] tabular-nums tracking-tighter">
                  {riceScore}.00
                </div>
              </div>

              <button
                onClick={handleScore}
                disabled={!activeTask}
                className={`w-full mt-8 py-5 font-bold uppercase text-[11px] tracking-[0.3em] rounded-sm transition-all
                  ${activeTask ? 'bg-[#CC5F44] hover:bg-[#D96A4F] text-white shadow-lg shadow-orange-900/10' : 'bg-zinc-900 text-zinc-700 cursor-not-allowed opacity-50'}`}
              >
                Save Score
              </button>
            </div>

            <div className="bg-[#0D0D0D] border border-zinc-900 p-8 rounded-sm">
              <div className="flex items-center gap-3 mb-8">
                <Trophy size={14} className="text-[#CC5F44]" />
                <h3 className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Task Rankings</h3>
              </div>
              <div className="space-y-3">
                {rankings.map((t, index) => (
                  <RankedTaskRow
                    key={t.id}
                    task={t}
                    rank={index + 1}
                    onRemove={handleRemoveRank}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeId ? (
            <div className="opacity-90 scale-105 pointer-events-none">
               <TaskCard
                  task={availableTasks.find(t => t.id === activeId) || rankings.find(t => t.id === activeId)}
                  isOverlay
                />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

export default RicePage;