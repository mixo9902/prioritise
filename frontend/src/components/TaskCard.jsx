import React from 'react';
import { GripVertical } from 'lucide-react';

const TaskCard = React.forwardRef(({
  task,
  isOverlay,
  isActive,
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      {...props}
      className={`
        group flex items-center gap-4 p-4
        bg-[#0D0D0D] border rounded-sm transition-all duration-200 select-none
        ${isOverlay
          ? 'border-[#CC5F44] bg-[#161616] shadow-2xl z-[1000] cursor-grabbing'
          : 'border-zinc-900 hover:border-zinc-800 cursor-grab active:cursor-grabbing'
        }
        ${isActive ? 'opacity-20' : 'opacity-100'}
      `}
    >
      <div className="shrink-0 text-zinc-800 group-hover:text-zinc-600 transition-colors">
        <GripVertical size={16} />
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-[13px] font-bold text-zinc-100 tracking-tight leading-tight uppercase truncate">
          {task?.title || 'Untitled Task'}
        </h4>
        {task?.description && (
          <p className="text-[10px] text-zinc-600 truncate font-medium mt-0.5">
            {task.description}
          </p>
        )}
      </div>
    </div>
  );
});

TaskCard.displayName = 'TaskCard';
export default TaskCard;