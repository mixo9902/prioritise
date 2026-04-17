import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const SortableTask = ({ task, containerId }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: task.id,
    data: { type: 'Task', containerId, task }
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    zIndex: isDragging ? 100 : 1
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="p-4 bg-[#1A1A1A] border border-zinc-800 rounded-sm mb-2 cursor-grab active:cursor-grabbing hover:border-zinc-700 transition-colors touch-none outline-none group flex justify-between items-center"
    >
      <div className="min-w-0 pr-4">
        <p className="text-[11px] font-bold text-white mb-0.5 pointer-events-none group-active:text-[#CC5F44] truncate">
          {task.title}
        </p>
      </div>
    </div>
  );
};

const MatrixQuadrant = React.forwardRef(({ id, title, subtitle, color, tasks = [] }, ref) => {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
    data: { type: 'Quadrant' }
  });

  const combinedRef = (node) => {
    setNodeRef(node);
    if (ref) {
      if (typeof ref === 'function') ref(node);
      else ref.current = node;
    }
  };

  return (
    <div
      ref={combinedRef}
      className={`bg-[#111111] border p-5 rounded-sm flex flex-col min-h-[320px] transition-all duration-200 relative ${
        isOver ? 'border-[#CC5F44] bg-[#CC5F44]/5 shadow-[0_0_20px_rgba(204,95,68,0.05)]' : 'border-zinc-900'
      }`}
    >
      <div className="flex items-start gap-3 mb-6">
        <div className="w-3.5 h-3.5 mt-0.5 rounded-sm shrink-0" style={{ backgroundColor: color }} />
        <div>
          <h3 className="text-xs font-extrabold text-white uppercase tracking-widest leading-none">
            {title}
          </h3>
          <p className="text-[9px] text-zinc-600 mt-1.5 uppercase tracking-tighter italic leading-none">
            {subtitle}
          </p>
        </div>
        <div className="ml-auto text-[10px] font-bold text-zinc-800 bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-900">
          {tasks.length}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto max-h-[400px] custom-scrollbar pr-1 relative z-10">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          <div className="h-full min-h-[100px]">
            {tasks.map((task) => (
              <SortableTask key={task.id} task={task} containerId={id} />
            ))}

            {tasks.length === 0 && (
              <div className="h-full min-h-[180px] border border-dashed border-zinc-900/30 rounded-sm flex items-center justify-center">
                <span className="text-[9px] text-zinc-900 uppercase font-bold tracking-widest opacity-20 italic">
                  Drop tasks here
                </span>
              </div>
            )}
          </div>
        </SortableContext>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1a1a1a; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #CC5F44; }
      `}</style>
    </div>
  );
});

MatrixQuadrant.displayName = 'MatrixQuadrant';

export default MatrixQuadrant;