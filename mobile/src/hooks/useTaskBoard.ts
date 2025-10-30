import { useCallback, useEffect, useState } from "react";

import { createTask, deleteTask, fetchBoard, fetchSuggestions, updateTaskStatus } from "../api/client";
import type { BoardColumns, Task, TaskStatus } from "../types";

const emptyBoard: BoardColumns = {
  today: [],
  upcoming: [],
  completed: []
};

const groupTasks = (tasks: Task[]): BoardColumns => {
  return tasks.reduce(
    (acc, task) => {
      acc[task.status].push(task);
      return acc;
    },
    {
      today: [] as Task[],
      upcoming: [] as Task[],
      completed: [] as Task[]
    }
  );
};

export interface UseTaskBoardResult {
  columns: BoardColumns;
  isLoading: boolean;
  error?: string | null;
  suggestions: string[];
  addTask: (task: { title: string; description: string; dueDate?: string | null; status?: TaskStatus }) => Promise<void>;
  moveTask: (id: string, status: TaskStatus) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
  loadSuggestions: (limit?: number) => Promise<void>;
}

export const useTaskBoard = (): UseTaskBoardResult => {
  const [columns, setColumns] = useState<BoardColumns>(emptyBoard);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const board = await fetchBoard();
      setColumns(board.columns ?? groupTasks(board.tasks));
      setError(null);
    } catch (err) {
      console.warn("Failed to load board", err);
      setError(err instanceof Error ? err.message : "Unable to load tasks");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addTaskHandler: UseTaskBoardResult["addTask"] = useCallback(
    async (input) => {
      try {
        const created = await createTask(input);
        setColumns((current) => {
          const next = { ...current, [created.status]: [created, ...current[created.status]] };
          return next;
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to add task");
      }
    },
    []
  );

  const moveTaskHandler: UseTaskBoardResult["moveTask"] = useCallback(async (id, status) => {
    try {
      const updated = await updateTaskStatus(id, status);
      setColumns((current) => {
        const withoutTask = (column: Task[]) => column.filter((task) => task.id !== id);
        const next: BoardColumns = {
          today: withoutTask(current.today),
          upcoming: withoutTask(current.upcoming),
          completed: withoutTask(current.completed)
        };
        next[updated.status] = [updated, ...next[updated.status]];
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to move task");
    }
  }, []);

  const removeTaskHandler: UseTaskBoardResult["removeTask"] = useCallback(async (id) => {
    try {
      await deleteTask(id);
      setColumns((current) => ({
        today: current.today.filter((task) => task.id !== id),
        upcoming: current.upcoming.filter((task) => task.id !== id),
        completed: current.completed.filter((task) => task.id !== id)
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to remove task");
    }
  }, []);

  const loadSuggestions = useCallback(async (limit = 3) => {
    try {
      const ideas = await fetchSuggestions(limit);
      setSuggestions(ideas);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to fetch suggestions");
    }
  }, []);

  return {
    columns,
    isLoading,
    error,
    suggestions,
    addTask: addTaskHandler,
    moveTask: moveTaskHandler,
    removeTask: removeTaskHandler,
    refresh,
    loadSuggestions
  };
};
