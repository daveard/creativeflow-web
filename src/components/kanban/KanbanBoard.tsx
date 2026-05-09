import { useState, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { KanbanColumn } from './KanbanColumn';
import { useTaskStore } from '../../store/taskStore';
import { taskApi } from '../../api/tasks';
import type { Task, TaskStatus } from '../../types';
import { Plus } from 'lucide-react';
import { Button } from '../ui/Button';
import { TaskModal } from './TaskModal';

interface KanbanBoardProps {
  projectId: string;
}

const KANBAN_COLUMNS: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'todo', label: 'To Do', color: 'bg-gray-400' },
  { status: 'doing', label: 'Doing', color: 'bg-blue-500' },
  { status: 'review', label: 'Review', color: 'bg-yellow-500' },
  { status: 'needs_revision', label: 'Needs Revision', color: 'bg-red-500' },
  { status: 'done', label: 'Done', color: 'bg-green-500' },
];

export function KanbanBoard({ projectId }: KanbanBoardProps) {
  const { tasksByStatus, moveTask, fetchTasksByProject, addTask } = useTaskStore();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Fetch tasks on mount
  useEffect(() => {
    fetchTasksByProject(projectId);
  }, [projectId, fetchTasksByProject]);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = Object.values(tasksByStatus).flat().find((t) => t.id === active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as TaskStatus;
    const newPosition = tasksByStatus[newStatus].length;

    // Optimistic update
    moveTask(taskId, newStatus, newPosition);

    // Sync with server
    try {
      await taskApi.updateStatus(taskId, newStatus);
    } catch {
      // Revert on error - refetch
      fetchTasksByProject(projectId);
    }
  };

  const handleTaskClick = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleCreateTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleTaskCreated = (task: Task) => {
    console.log('Task created:', task);
    addTask(task);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Task Board</h2>
        <Button onClick={handleCreateTask}>
          <Plus size={18} className="mr-2" />
          Add Task
        </Button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLUMNS.map((column) => (
            <KanbanColumn
              key={column.status}
              status={column.status}
              label={column.label}
              color={column.color}
              tasks={tasksByStatus[column.status]}
              onTaskClick={handleTaskClick}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask && (
            <div className="bg-white rounded-lg border border-primary shadow-lg p-3 w-72 opacity-90">
              <p className="text-sm font-medium text-gray-900">{activeTask.title}</p>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        projectId={projectId}
        task={editingTask}
        onSuccess={handleTaskCreated}
      />
    </div>
  );
}
