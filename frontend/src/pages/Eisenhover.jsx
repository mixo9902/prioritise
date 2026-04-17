import React, { useState, useEffect } from 'react';
import backlogService from '../services/backlogService';
import eisenhowerService from '../services/eisenhowerService';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  rectIntersection
} from '@dnd-kit/core';

import PrioritizationHeader from '../components/PrioritizationHeader';
import AvailableTasksPanel from '../components/AvailableTasksPanel';
import MatrixQuadrant from '../components/MatrixQuadrant';

const EisenhowerMatrix = () => {
  const [tasks, setTasks] = useState({ available: [], DO: [], SCHEDULE: [], DELEGATE: [], ELIMINATE: [] });
  const [backlogs, setBacklogs] = useState([]);
  const [selectedBacklog, setSelectedBacklog] = useState(null);
  const [activeTask, setActiveTask] = useState(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  useEffect(() => {
    const init = async () => {
      try {
        const bLogs = await backlogService.getBacklogs();
        setBacklogs(bLogs);
        if (bLogs.length > 0) {
          setSelectedBacklog(bLogs[0]);
          fetchTasks(bLogs[0].id);
        }
      } catch (err) { console.error("Initialization error:", err); }
    };
    init();
  }, []);

  const fetchTasks = async (id) => {
    try {
      const filtered = await eisenhowerService.getEisenhowerTasks(id);
      setTasks({
        available: filtered.filter(t => !t.eisenhower_quadrant || t.eisenhower_quadrant === 'UNASSIGNED'),
        DO: filtered.filter(t => t.eisenhower_quadrant === 'DO'),
        SCHEDULE: filtered.filter(t => t.eisenhower_quadrant === 'SCHEDULE'),
        DELEGATE: filtered.filter(t => t.eisenhower_quadrant === 'DELEGATE'),
        ELIMINATE: filtered.filter(t => t.eisenhower_quadrant === 'ELIMINATE'),
      });
    } catch (err) { console.error("Fetch tasks error:", err); }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const findContainer = (id) => (id in tasks ? id : Object.keys(tasks).find(key => tasks[key].some(t => t.id === id)));
    const activeC = findContainer(active.id);
    const overC = findContainer(over.id);

    if (activeC && overC && activeC !== overC) {
      const task = tasks[activeC].find(t => t.id === active.id);

      setTasks(prev => ({
        ...prev,
        [activeC]: prev[activeC].filter(t => t.id !== active.id),
        [overC]: [...prev[overC], task]
      }));

      try {
        await eisenhowerService.updateTaskQuadrant(active.id, overC);
      } catch (err) {
        console.error("Sync error:", err);
        fetchTasks(selectedBacklog.id);
      }
    }
  };

  return (
    <div className="p-12 bg-[#0D0D0D] min-h-screen text-white font-sans selection:bg-[#CC5F44]">
      <DndContext
        sensors={sensors}
        collisionDetection={rectIntersection}
        onDragStart={(e) => setActiveTask(e.active.data.current.task)}
        onDragEnd={handleDragEnd}
      >
        <PrioritizationHeader
          title="Eisenhower Matrix"
          subtitle="Urgent vs Important decision matrix"
          backlogs={backlogs}
          selectedBacklog={selectedBacklog}
          onBacklogChange={(id) => {
            const b = backlogs.find(x => x.id === id);
            setSelectedBacklog(b);
            fetchTasks(id);
          }}
        />

        <div className="flex gap-16 items-start">
          <AvailableTasksPanel tasks={tasks.available} />

          <div className="flex-1">
            <div className="grid grid-cols-[60px_1fr_1fr] grid-rows-[40px_1fr_1fr] gap-x-8 gap-y-6">

              <div />
              <div className="flex items-end justify-center pb-2 text-[11px] font-extrabold uppercase tracking-[0.4em] text-white/40">Urgent</div>
              <div className="flex items-end justify-center pb-2 text-[11px] font-extrabold uppercase tracking-[0.4em] text-white/40">Not Urgent</div>

              <div className="flex items-center justify-center">
                <span className="rotate-[-90deg] whitespace-nowrap text-[11px] font-extrabold uppercase tracking-[0.4em] text-white/40">Important</span>
              </div>
              <MatrixQuadrant id="DO" title="Do First" subtitle="Urgent & Important" color="#CC5F44" tasks={tasks.DO} />
              <MatrixQuadrant id="SCHEDULE" title="Schedule" subtitle="Not Urgent & Important" color="#A37E2C" tasks={tasks.SCHEDULE} />

              <div className="flex items-center justify-center">
                <span className="rotate-[-90deg] whitespace-nowrap text-[11px] font-extrabold uppercase tracking-[0.4em] text-white/40">Not Important</span>
              </div>
              <MatrixQuadrant id="DELEGATE" title="Delegate" subtitle="Urgent & Not Important" color="#4A4A4A" tasks={tasks.DELEGATE} />
              <MatrixQuadrant id="ELIMINATE" title="Eliminate" subtitle="Not Urgent & Not Important" color="#242424" tasks={tasks.ELIMINATE} />
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeTask && (
            <div className="p-4 bg-[#1A1A1A] border border-[#CC5F44] rounded-sm w-[240px] shadow-2xl scale-105 rotate-1 opacity-90 cursor-grabbing">
              <p className="text-[11px] font-bold text-white truncate">{activeTask.title}</p>
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

export default EisenhowerMatrix;