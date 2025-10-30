import type { BoardColumns, Task, TaskStatus } from "../types";

const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";

const headers = {
  "Content-Type": "application/json"
};

export interface CreateTaskPayload {
  title: string;
  description: string;
  dueDate?: string | null;
  status?: TaskStatus;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(errorBody || `Request failed with status ${response.status}`);
  }
  return (await response.json()) as T;
}

export async function fetchBoard(): Promise<{ tasks: Task[]; columns: BoardColumns }> {
  const response = await fetch(`${API_BASE}/tasks`);
  return handleResponse(response);
}

export async function createTask(payload: CreateTaskPayload): Promise<Task> {
  const response = await fetch(`${API_BASE}/tasks`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload)
  });
  const body = await handleResponse<{ task: Task }>(response);
  return body.task;
}

export async function updateTaskStatus(id: string, status: TaskStatus): Promise<Task> {
  const response = await fetch(`${API_BASE}/tasks/${id}/status`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ status })
  });
  const body = await handleResponse<{ task: Task }>(response);
  return body.task;
}

export async function deleteTask(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/tasks/${id}`, {
    method: "DELETE"
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Failed to delete task");
  }
}

export async function fetchSuggestions(limit = 3): Promise<string[]> {
  const response = await fetch(`${API_BASE}/suggestions`, {
    method: "POST",
    headers,
    body: JSON.stringify({ limit })
  });
  const body = await handleResponse<{ suggestions: string[] }>(response);
  return body.suggestions;
}
