import React, { useState, useEffect } from 'react';
import backlogService from '../services/backlogService';
import kanoService from '../services/kanoService';
import { X, ChevronDown, Move, LayoutGrid } from 'lucide-react';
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
import TaskCard from '../components/TaskCard';
import RankedTaskRow from '../components/RankedTaskRow';

const CalculatorDropZone = ({ activeTask, availableTasks, onSelect, onClear }) => {
  const { setNodeRef, isOver } = useDroppable({ id: 'kano-drop-zone' });

  return (
    <div className="mb-12">
      <label className="text-[11px] font-bold text-white uppercase tracking-wider mb-4 block opacity-90">
        Select Task for Analysis
      </label>

      {activeTask ? (
        <div className="flex justify-between items-center bg-[#111111] border border-[#CC5F44] p-5 rounded-sm">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 bg-[#4ADE80] rounded-full shadow-[0_0_8px_rgba(74,222,128,0.4)]" />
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
            className={`h-20 border border-dashed rounded-sm flex flex-col items-center justify-center transition-all duration-200 ${
              isOver ? 'border-[#CC5F44] bg-[#CC5F44]/5' : 'border-zinc-800 bg-transparent'
            }`}
          >
            <Move size={16} className={`mb-1 ${isOver ? 'text-[#CC5F44]' : 'text-zinc-800'}`} />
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

const KanoPage = () => {
  const [backlogs, setBacklogs] = useState([]);
  const [selectedBacklog, setSelectedBacklog] = useState(null);
  const [availableTasks, setAvailableTasks] = useState([]);
  const [categorizedTasks, setCategorizedTasks] = useState({ 'Must-be': [], Performance: [], Delighter: [], Indifferent: [], Reverse: [] });
  const [activeId, setActiveId] = useState(null);
  const [surveyTask, setSurveyTask] = useState(null);
  const [answers, setAnswers] = useState({ functional: '', dysfunctional: '' });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const options = [
    { value: 1, label: 'I like it' },
    { value: 2, label: 'I expect it' },
    { value: 3, label: 'I am neutral' },
    { value: 4, label: 'I can tolerate it' },
    { value: 5, label: 'I dislike it' }
  ];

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
      const kanoData = await kanoService.getKanoTasks(backlogId);
      setAvailableTasks(kanoData.filter(t => !t.kano_priority));

      setCategorizedTasks({
        'Must-be': kanoData.filter(t => t.kano_priority === 'Must-be'),
        Performance: kanoData.filter(t => t.kano_priority === 'Performance'),
        Delighter: kanoData.filter(t => t.kano_priority === 'Delighter'),
        Indifferent: kanoData.filter(t => t.kano_priority === 'Indifferent'),
        Reverse: kanoData.filter(t => t.kano_priority === 'Reverse'),
      });
    } catch (err) { console.error("Fetch Tasks Error:", err); }
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);
    if (over && over.id === 'kano-drop-zone') {
      const task = active.data.current.task;
      if (task) setSurveyTask(task);
    }
  };

  const handleSurveySubmit = async () => {
    if (!surveyTask) return;
    const category = kanoService.calculateCategory(answers.functional, answers.dysfunctional);
    try {
      await kanoService.submitKanoAnalysis(surveyTask.id, category, answers.functional, answers.dysfunctional);
      fetchTasks(selectedBacklog.id);
      setSurveyTask(null);
      setAnswers({ functional: '', dysfunctional: '' });
    } catch (err) { console.error("Submit Error:", err); }
  };

  const handleRemoveRank = async (taskId) => {
    try {
      await kanoService.resetKanoCategory(taskId);
      fetchTasks(selectedBacklog.id);
    } catch (err) { console.error("Reset Error:", err); }
  };

  const currentCategory = surveyTask && answers.functional && answers.dysfunctional
    ? kanoService.calculateCategory(answers.functional, answers.dysfunctional)
    : "—";

  return (
    <div className="p-12 bg-[#080808] min-h-screen text-white font-sans">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={(e) => setActiveId(e.active.id)} onDragEnd={handleDragEnd}>

        <PrioritizationHeader
          title="KANO MODEL"
          subtitle="Customer satisfaction vs. Functionality"
          backlogs={backlogs}
          selectedBacklog={selectedBacklog}
          onBacklogChange={(id) => {
            const b = backlogs.find(x => x.id === id);
            setSelectedBacklog(b);
            fetchTasks(id);
            setSurveyTask(null);
          }}
        />

        <div className="flex gap-12 items-start max-w-[1600px] mx-auto mt-6">
          <AvailableTasksPanel tasks={availableTasks} />

          <div className="flex-1 space-y-8">
            <div className="bg-[#0D0D0D] border border-zinc-900 p-10 rounded-sm shadow-2xl relative overflow-hidden">
              <h3 className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-10">
                Analyze Satisfaction
              </h3>

              <CalculatorDropZone
                activeTask={surveyTask}
                availableTasks={availableTasks}
                onSelect={setSurveyTask}
                onClear={() => setSurveyTask(null)}
              />

              <div className="space-y-10 mb-12 w-full">
                {['functional', 'dysfunctional'].map((type) => (
                  <div key={type} className="space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-bold text-white uppercase tracking-wider opacity-90">
                        {type === 'functional' ? 'If the feature is present...' : 'If the feature is ABSENT...'}
                      </label>
                      <span className="text-[9px] text-[#CC5F44] font-black uppercase tracking-widest">
                        {type === 'functional' ? 'Positive logic' : 'Negative logic'}
                      </span>
                    </div>

                    <div className="relative">
                      <select
                        className="w-full bg-[#111111] border border-zinc-900 p-4 text-sm font-bold text-white outline-none appearance-none cursor-pointer focus:border-[#CC5F44]/50 rounded-sm uppercase tracking-wider"
                        value={answers[type]}
                        onChange={e => setAnswers({...answers, [type]: e.target.value})}
                      >
                        <option value="" disabled className="text-zinc-800 italic">Select response...</option>
                        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-700 pointer-events-none" />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-12 pt-8 border-t border-zinc-900 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-white uppercase tracking-[0.2em]">Kano Category</span>
                  <span className="text-[9px] text-zinc-700 font-bold uppercase mt-1 italic tracking-wider">
                    Calculated based on 5x5 Matrix
                  </span>
                </div>
                <div className="text-4xl font-black text-[#CC5F44] italic tracking-tighter uppercase leading-none">
                   {currentCategory}
                </div>
              </div>

              <button
                onClick={handleSurveySubmit}
                disabled={!surveyTask || !answers.functional || !answers.dysfunctional}
                className={`w-full mt-8 py-5 font-bold uppercase text-[11px] tracking-[0.3em] rounded-sm transition-all
                  ${surveyTask && answers.functional && answers.dysfunctional
                    ? 'bg-[#CC5F44] hover:bg-[#D96A4F] text-white shadow-lg'
                    : 'bg-zinc-900 text-zinc-700 cursor-not-allowed opacity-50'}`}
              >
                Analyze & Categorize
              </button>
            </div>

            <div className="space-y-6">
              {[
                { id: 'Must-be', desc: 'Basic expectations' },
                { id: 'Performance', desc: 'Linear satisfaction' },
                { id: 'Delighter', desc: 'Attractive features' },
                { id: 'Indifferent', desc: 'Neutral impact' },
                { id: 'Reverse', desc: 'Negative impact' }
              ].map((cat) => (
                <div key={cat.id} className="bg-[#0D0D0D] border border-zinc-900 p-8 rounded-sm">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                      <LayoutGrid size={14} className="text-[#CC5F44]" />
                      <h3 className="text-[10px] font-black text-white uppercase tracking-[0.3em]">
                        {cat.id} <span className="text-zinc-700 ml-2">// {cat.desc}</span>
                      </h3>
                    </div>
                    <div className="text-[10px] font-bold text-zinc-600 bg-zinc-950 px-3 py-1 rounded-sm border border-zinc-900 tabular-nums">
                      {categorizedTasks[cat.id]?.length || 0}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {categorizedTasks[cat.id]?.map((t) => (
                      <RankedTaskRow
                        key={t.id}
                        task={t}
                        rank={cat.id.charAt(0)}
                        onRemove={handleRemoveRank}
                      />
                    ))}
                    {(!categorizedTasks[cat.id] || categorizedTasks[cat.id].length === 0) && (
                      <div className="py-6 text-center border border-dashed border-zinc-900/50">
                        <p className="text-[9px] font-bold text-zinc-800 uppercase tracking-widest italic opacity-50">Empty category</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeId ? (
            <div className="opacity-90 scale-105 pointer-events-none">
               <TaskCard
                  task={availableTasks.find(t => t.id === activeId) || Object.values(categorizedTasks).flat().find(t => t.id === activeId)}
                  isOverlay
                />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

export default KanoPage;