import Database from "better-sqlite3";
import { randomUUID } from "crypto";
import { z } from "zod";

export type TaskStatus = "today" | "upcoming" | "completed";

export interface TaskRecord {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate?: string | null;
  createdAt: string;
  updatedAt: string;
  advice?: string | null;
}

const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  status: z.union([
    z.literal("today"),
    z.literal("upcoming"),
    z.literal("completed")
  ]),
  dueDate: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  advice: z.string().nullable()
});

export class TaskStorage {
  private db: Database.Database;

  constructor(filename = "task_orbit.db") {
    this.db = new Database(filename);
    this.bootstrap();
  }

  private bootstrap() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        status TEXT NOT NULL,
        due_date TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        advice TEXT
      );
    `);
  }

  list(): TaskRecord[] {
    const rows = this.db.prepare("SELECT * FROM tasks ORDER BY created_at DESC").all();
    return rows.map((row) => this.mapRow(row));
  }

  get(id: string): TaskRecord | undefined {
    const row = this.db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
    if (!row) return undefined;
    return this.mapRow(row);
  }

  create(data: {
    title: string;
    description: string;
    status?: TaskStatus;
    dueDate?: string | null;
    advice?: string | null;
  }): TaskRecord {
    const id = randomUUID();
    const now = new Date().toISOString();
    const status = data.status ?? "today";
    this.db
      .prepare(
        `INSERT INTO tasks (id, title, description, status, due_date, created_at, updated_at, advice)
         VALUES (@id, @title, @description, @status, @dueDate, @createdAt, @updatedAt, @advice)`
      )
      .run({
        id,
        title: data.title,
        description: data.description,
        status,
        dueDate: data.dueDate ?? null,
        createdAt: now,
        updatedAt: now,
        advice: data.advice ?? null
      });
    return this.get(id)!;
  }

  updateStatus(id: string, status: TaskStatus): TaskRecord {
    const now = new Date().toISOString();
    this.db
      .prepare("UPDATE tasks SET status = ?, updated_at = ? WHERE id = ?")
      .run(status, now, id);
    const updated = this.get(id);
    if (!updated) {
      throw new Error("Task not found after update");
    }
    return updated;
  }

  updateAdvice(id: string, advice: string | null): TaskRecord {
    const now = new Date().toISOString();
    this.db
      .prepare("UPDATE tasks SET advice = ?, updated_at = ? WHERE id = ?")
      .run(advice, now, id);
    const updated = this.get(id);
    if (!updated) {
      throw new Error("Task not found after advice update");
    }
    return updated;
  }

  delete(id: string) {
    this.db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  }

  private mapRow(row: any): TaskRecord {
    const parsed = taskSchema.parse({
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status as TaskStatus,
      dueDate: row.due_date ?? null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      advice: row.advice ?? null
    });
    return {
      id: parsed.id,
      title: parsed.title,
      description: parsed.description,
      status: parsed.status,
      dueDate: parsed.dueDate,
      createdAt: parsed.createdAt,
      updatedAt: parsed.updatedAt,
      advice: parsed.advice
    };
  }
}

export const mapByStatus = (tasks: TaskRecord[]) => {
  return tasks.reduce(
    (acc, task) => {
      acc[task.status].push(task);
      return acc;
    },
    {
      today: [] as TaskRecord[],
      upcoming: [] as TaskRecord[],
      completed: [] as TaskRecord[]
    }
  );
};
