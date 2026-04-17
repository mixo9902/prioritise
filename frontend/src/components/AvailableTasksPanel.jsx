import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import TaskCard from './TaskCard';

const DraggableTask = ({ task }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    opacity: isDragging ? 0.3 : 1,
    zIndex: isDragging ? 1000 : 1,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="outline-none w-full"
    >
      <TaskCard task={task} isActive={isDragging} />
    </div>
  );
};

const AvailableTasksPanel = ({ tasks }) => {
  return (
    <div className="w-[320px] shrink-0 sticky top-12 z-10 font-sans">
      <div className="bg-[#111111] border border-zinc-900 rounded-sm flex flex-col min-h-[700px] shadow-2xl">

        <div className="p-6 border-b border-zinc-900/50">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-[#4ADE80] shadow-[0_0_8px_rgba(74,222,128,0.4)]" />
            <h3 className="text-base font-bold text-zinc-100 tracking-tight">
              Available Tasks
            </h3>
          </div>

          <p className="text-sm text-zinc-500 mb-4">
            Drag tasks to prioritize them
          </p>

          <div className="text-[11px] font-medium text-zinc-600 tabular-nums">
            {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} available
          </div>
        </div>

        <div className="flex-1 p-5 overflow-y-auto max-h-[750px] custom-scrollbar bg-[#111111]">
          <div className="flex flex-col items-stretch space-y-3">
            {tasks.map((task) => (
              <DraggableTask key={task.id} task={task} />
            ))}
          </div>

          {tasks.length === 0 && (
            <div className="h-full min-h-[300px] border border-dashed border-zinc-900/20 rounded-sm flex items-center justify-center">
              <span className="text-[10px] text-zinc-800 uppercase font-bold tracking-widest italic opacity-40">
                Queue Empty
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AvailableTasksPanel;