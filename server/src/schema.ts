import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().default(""),
  dueDate: z.string().datetime().optional(),
  status: z.enum(["today", "upcoming", "completed"]).optional()
});

export const updateStatusSchema = z.object({
  status: z.enum(["today", "upcoming", "completed"])
});

export const suggestionRequestSchema = z.object({
  limit: z.number().min(1).max(10).default(3)
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
export type SuggestionRequestInput = z.infer<typeof suggestionRequestSchema>;
