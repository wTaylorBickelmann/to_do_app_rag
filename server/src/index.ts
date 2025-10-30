import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import type { Request, Response } from "express";

import { createRagEngine } from "./rag.js";
import { createTaskSchema, suggestionRequestSchema, updateStatusSchema } from "./schema.js";
import { TaskStorage, mapByStatus } from "./storage.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const storage = new TaskStorage(process.env.DB_FILE);
const rag = createRagEngine(process.env.GOOGLE_API_KEY, process.env.GOOGLE_MODEL);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/tasks", (_req, res) => {
  const tasks = storage.list();
  res.json({
    columns: mapByStatus(tasks),
    tasks
  });
});

app.post("/tasks", async (req: Request, res: Response) => {
  const parseResult = createTaskSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ error: parseResult.error.flatten() });
  }
  const payload = parseResult.data;
  const task = storage.create({
    title: payload.title,
    description: payload.description ?? "",
    dueDate: payload.dueDate,
    status: payload.status
  });

  try {
    const advice = await rag.generateAdvice(task);
    const updated = storage.updateAdvice(task.id, advice);
    await rag.upsertTask(updated);
    return res.status(201).json({ task: updated });
  } catch (error) {
    console.error("Failed to generate advice", error);
    return res.status(201).json({ task, warning: "Advice generation unavailable" });
  }
});

app.patch("/tasks/:id/status", (req: Request, res: Response) => {
  const { id } = req.params;
  const parseResult = updateStatusSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ error: parseResult.error.flatten() });
  }
  const existing = storage.get(id);
  if (!existing) {
    return res.status(404).json({ error: "Task not found" });
  }
  const updated = storage.updateStatus(id, parseResult.data.status);
  rag.upsertTask(updated).catch((error) => console.error("Failed to sync task", error));
  return res.json({ task: updated });
});

app.delete("/tasks/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  storage.delete(id);
  res.status(204).send();
});

app.post("/suggestions", async (req: Request, res: Response) => {
  const parseResult = suggestionRequestSchema.safeParse(req.body ?? {});
  if (!parseResult.success) {
    return res.status(400).json({ error: parseResult.error.flatten() });
  }
  const suggestions = await rag.suggestFutureTasks(parseResult.data.limit);
  res.json({ suggestions });
});

const port = Number(process.env.PORT ?? 4000);

const bootstrap = async () => {
  const tasks = storage.list();
  await rag.hydrate(tasks);
  app.listen(port, () => {
    console.log(`Task Orbit server running on port ${port}`);
  });
};

bootstrap().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
