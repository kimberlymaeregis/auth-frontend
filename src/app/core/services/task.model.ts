export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskStatus = 'Pending' | 'Done';

// task.model.ts (update interfaces)
export interface TaskItem {
  id: number;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
  isDisabled?: boolean;
  userId?: number;
  user?: { id: number; name: string; email: string };
  createdAt?: string;
}

export interface SaveTaskPayload {
  title: string;
  description?: string | null;
  priority: TaskPriority;
  dueDate?: string | null;
  userId?: number; // used by Admin "Assign To"
}