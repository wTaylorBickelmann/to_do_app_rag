export type TaskStatus = "today" | "upcoming" | "completed";

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate?: string | null;
  createdAt: string;
  updatedAt: string;
  advice?: string | null;
}

export interface BoardColumns {
  today: Task[];
  upcoming: Task[];
  completed: Task[];
}
