import React, { useState, useEffect } from 'react';
import backlogService from '../services/backlogService';
import moscowService from '../services/moscowService';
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

const MoscowPage = () => {
  const [tasks, setTasks] = useState({ available: [], MUST: [], SHOULD: [], COULD: [], WONT: [] });
  const [backlogs, setBacklogs] = useState([]);
  const [selectedBacklog, setSelectedBacklog] = useState(null);
  const [activeTask, setActiveTask] = useState(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const data = await backlogService.getBacklogs();
      setBacklogs(data);
      if (data.length > 0) {
        setSelectedBacklog(data[0]);
        fetchTasks(data[0].id);
      }
    } catch (err) { console.error("Initialization error:", err); }
  };

  const fetchTasks = async (id) => {
    try {
      const moscowData = await moscowService.getMoscowTasks(id);
      setTasks({
        available: moscowData.filter(t => !t.moscow_priority || t.moscow_priority === 'UNASSIGNED'),
        MUST: moscowData.filter(t => t.moscow_priority === 'MUST'),
        SHOULD: moscowData.filter(t => t.moscow_priority === 'SHOULD'),
        COULD: moscowData.filter(t => t.moscow_priority === 'COULD'),
        WONT: moscowData.filter(t => t.moscow_priority === 'WONT'),
      });
    } catch (err) { console.error("Fetch tasks error:", err); }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const findContainer = (id) => (id in tasks ? id : Object.keys(tasks).find(key => tasks[key].some(t => t.id === id)));
    const activeC = findContainer(active.id);
    const overC = over.id in tasks ? over.id : findContainer(over.id);

    if (activeC && overC && activeC !== overC) {
      const task = tasks[activeC].find(t => t.id === active.id);

      setTasks(prev => ({
        ...prev,
        [activeC]: prev[activeC].filter(t => t.id !== active.id),
        [overC]: [...prev[overC], task]
      }));

      try {
        await moscowService.updateMoscowPriority(active.id, overC);
      } catch (err) {
        console.error("Sync error:", err);
        fetchTasks(selectedBacklog.id);
      }
    }
  };

  return (
    <div className="p-12 bg-[#080808] min-h-screen text-white font-sans selection:bg-[#CC5F44]">
      <DndContext
        sensors={sensors}
        collisionDetection={rectIntersection}
        onDragStart={(e) => setActiveTask(e.active.data.current.task)}
        onDragEnd={handleDragEnd}
      >
        <PrioritizationHeader
          title="MoSCoW Matrix"
          subtitle="Priority Categorization"
          backlogs={backlogs}
          selectedBacklog={selectedBacklog}
          onBacklogChange={(id) => {
            const b = backlogs.find(x => x.id === id);
            setSelectedBacklog(b);
            fetchTasks(id);
          }}
        />

        <div className="flex gap-12 items-start max-w-[1600px] mx-auto mt-6">
          <AvailableTasksPanel tasks={tasks.available} />

          <div className="flex-1">
            <div className="grid grid-cols-2 gap-6 h-full">
              <MatrixQuadrant
                id="MUST"
                title="Must Have"
                subtitle="Non-negotiable"
                color="#CC5F44"
                tasks={tasks.MUST}
              />
              <MatrixQuadrant
                id="SHOULD"
                title="Should Have"
                subtitle="Important/Vital"
                color="#A37E2C"
                tasks={tasks.SHOULD}
              />
              <MatrixQuadrant
                id="COULD"
                title="Could Have"
                subtitle="Nice to have"
                color="#4A4A4A"
                tasks={tasks.COULD}
              />
              <MatrixQuadrant
                id="WONT"
                title="Won't Have"
                subtitle="Out of scope"
                color="#242424"
                tasks={tasks.WONT}
              />
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeTask && (
            <div className="p-4 bg-[#111111] border border-[#CC5F44] rounded-sm w-[260px] shadow-2xl scale-105 rotate-1 opacity-90 cursor-grabbing">
              <p className="text-[11px] font-bold text-white uppercase truncate">{activeTask.title}</p>
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

export default MoscowPage;