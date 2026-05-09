import { useState, useEffect, useCallback } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { taskApi } from '../../api/tasks';
import { commentApi } from '../../api/comments';
import { userApi } from '../../api/users';
import type { Task, User, TaskStatus, Comment } from '../../types';
import { useUIStore } from '../../store/uiStore';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  task: Task | null;
  onSuccess: (task: Task) => void;
}

export function TaskModal({ isOpen, onClose, projectId, task, onSuccess }: TaskModalProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useUIStore();

  const [form, setForm] = useState({
    title: '',
    description: '',
    link: '',
    assigned_to: '',
    due_date: '',
    status: 'todo' as TaskStatus,
  });

  useEffect(() => {
    if (isOpen) {
      userApi.getAll().then(setUsers).catch(console.error);
      queueMicrotask(() => {
        if (task) {
          setForm({
            title: task.title,
            description: task.description || '',
            link: task.link || '',
            assigned_to: task.assigned_to || '',
            due_date: task.due_date || '',
            status: task.status,
          });
        } else {
          setForm({ title: '', description: '', link: '', assigned_to: '', due_date: '', status: 'todo' });
        }
      });
    }
  }, [isOpen, task]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = {
        title: form.title,
        description: form.description || undefined,
        link: form.link || undefined,
        assigned_to: form.assigned_to || undefined,
        due_date: form.due_date || undefined,
        status: form.status,
      };

      if (task) {
        const updated = await taskApi.update(task.id, payload);
        onSuccess(updated);
        addToast({ message: 'Task updated', type: 'success' });
      } else {
        const created = await taskApi.create({ project_id: projectId, ...payload });
        onSuccess(created);
        addToast({ message: 'Task created', type: 'success' });
      }
      onClose();
    } catch (err) {
      console.error('Task save error:', err);
      addToast({ message: 'Failed to save task', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task ? 'Edit Task' : 'New Task'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Task title"
          required
        />

        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Task description..."
          />
        </div>

        <Input
          label="Link"
          value={form.link}
          onChange={(e) => setForm({ ...form, link: e.target.value })}
          placeholder="https://..."
        />

        <Select
          label="Assigned To"
          id="assigned_to"
          value={form.assigned_to}
          onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
        >
          <option value="">Unassigned</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </Select>

        <Input
          label="Due Date"
          type="date"
          value={form.due_date}
          onChange={(e) => setForm({ ...form, due_date: e.target.value })}
        />

        {task && (
          <Select
            label="Status"
            id="status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })}
          >
            <option value="todo">To Do</option>
            <option value="doing">Doing</option>
            <option value="review">Review</option>
            <option value="needs_revision">Needs Revision</option>
            <option value="done">Done</option>
          </Select>
        )}

        {/* Comment Section - Only show when editing existing task */}
        {task && <CommentSection taskId={task.id} />}

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading} className="flex-1">
            {task ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// Comment Section Component
function CommentSection({ taskId }: { taskId: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToast } = useUIStore();

  const fetchComments = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await commentApi.getByTask(taskId);
      setComments(data);
    } catch {
      addToast({ message: 'Failed to load comments', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [addToast, taskId]);

  useEffect(() => {
    if (taskId) {
      queueMicrotask(() => {
        void fetchComments();
      });
    }
  }, [fetchComments, taskId]);

  const handleSubmitComment = async (comment: string) => {
    if (!comment.trim()) return;

    setIsSubmitting(true);
    try {
      const newCommentObj = await commentApi.create(taskId, comment);
      setComments([newCommentObj, ...comments]);
      setNewComment('');
      addToast({ message: 'Comment added', type: 'success' });
    } catch {
      addToast({ message: 'Failed to add comment', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await commentApi.delete(commentId);
      setComments(comments.filter((c) => c.id !== commentId));
      addToast({ message: 'Comment deleted', type: 'success' });
    } catch {
      addToast({ message: 'Failed to delete comment', type: 'error' });
    }
  };

  return (
    <div className="border-t pt-4 mt-4 space-y-4">
      <h4 className="text-sm font-semibold text-gray-700">Comments</h4>

      {/* Comment Input */}
      <div className="flex gap-2">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          rows={2}
          className="flex-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
        />
        <Button type="button" onClick={() => handleSubmitComment(newComment)} isLoading={isSubmitting} size="sm">
          Send
        </Button>
      </div>

      {/* Comments List */}
      <div className="space-y-3 max-h-60 overflow-y-auto">
        {isLoading ? (
          <p className="text-sm text-gray-500">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-gray-400">No comments yet</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-900">
                  {comment.user?.name || 'Unknown'}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">
                    {new Date(comment.created_at).toLocaleString('id-ID')}
                  </span>
                  <button onClick={() => handleDeleteComment(comment.id)} className="text-gray-400 hover:text-red-500 text-xs">Delete</button>
                </div>
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
