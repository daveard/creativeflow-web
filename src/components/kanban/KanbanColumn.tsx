import { useMemo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task, TaskStatus } from '../../types';
import { formatDate, cn } from '../../lib/utils';
import { Avatar } from '../ui/Avatar';
import { Calendar, GripVertical } from 'lucide-react';

interface KanbanCardProps {
  task: Task;
  onClick?: () => void;
}

function TaskCard({ task, onClick }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'bg-white rounded-lg border border-gray-200 p-3 shadow-sm',
        'hover:shadow-md hover:border-gray-300 transition-all cursor-pointer'
      )}
      onClick={onClick}
    >
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-1 text-gray-400 hover:text-gray-600 cursor-grab"
        >
          <GripVertical size={14} />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">{task.title}</p>
          {task.description && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{task.description}</p>
          )}
          <div className="flex items-center justify-between mt-2">
            {task.assignee && (
              <Avatar name={task.assignee.name} size="sm" />
            )}
            {task.due_date && (
              <span className={cn(
                'flex items-center gap-1 text-xs',
                new Date(task.due_date) < new Date() ? 'text-red-600' : 'text-gray-400'
              )}>
                <Calendar size={12} />
                {formatDate(task.due_date)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface KanbanColumnProps {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
  color: string;
}

export function KanbanColumn({ status, label, tasks, onTaskClick, color }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  const taskIds = useMemo(() => tasks.map((t) => t.id), [tasks]);

  return (
    <div className="flex flex-col w-72 flex-shrink-0">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={cn('w-3 h-3 rounded-full', color)} />
          <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
        </div>
        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 rounded-lg p-2 transition-colors min-h-[200px]',
          isOver ? 'bg-gray-100' : 'bg-gray-50'
        )}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} onClick={() => onTaskClick?.(task)} />
            ))}
          </div>
        </SortableContext>
      </div>
    </div>
  );
}