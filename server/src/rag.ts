import { Document } from "@langchain/core/documents";
import { ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings } from "@langchain/google";
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import type { TaskRecord } from "./storage.js";

interface RagConfig {
  model?: string;
  apiKey: string;
}

const DEFAULT_MODEL = "gemini-1.5-pro";

export interface RagEngine {
  hydrate(tasks: TaskRecord[]): Promise<void>;
  upsertTask(task: TaskRecord): Promise<void>;
  generateAdvice(task: TaskRecord): Promise<string>;
  suggestFutureTasks(limit?: number): Promise<string[]>;
}

class TaskRagEngine implements RagEngine {
  private vectorStore: MemoryVectorStore;
  private chat: ChatGoogleGenerativeAI;

  constructor(private readonly config: RagConfig) {
    const embeddings = new GoogleGenerativeAIEmbeddings({
      apiKey: config.apiKey
    });
    this.vectorStore = new MemoryVectorStore(embeddings);
    this.chat = new ChatGoogleGenerativeAI({
      model: config.model ?? DEFAULT_MODEL,
      apiKey: config.apiKey,
      temperature: 0.6
    });
  }

  async hydrate(tasks: TaskRecord[]) {
    if (!tasks.length) return;
    const docs = tasks.map((task) => this.toDocument(task));
    await this.vectorStore.addDocuments(docs);
  }

  async upsertTask(task: TaskRecord) {
    await this.vectorStore.addDocuments([this.toDocument(task)]);
  }

  async generateAdvice(task: TaskRecord): Promise<string> {
    const retriever = this.vectorStore.asRetriever(5);
    const docs = await retriever.getRelevantDocuments(`${task.title} ${task.description}`);
    const context = docs
      .map((doc, idx) => `Task ${idx + 1}: ${doc.pageContent}`)
      .join("\n");
    const systemPrompt =
      "You are Orbit, a planning copilot that gives concise, actionable guidance for personal tasks.";
    const userPrompt = `Here is a new task that was just added to the user's Trello-style board.\n\n` +
      `Task: ${task.title}\nDescription: ${task.description}\n` +
      (task.dueDate ? `Due: ${task.dueDate}\n` : "") +
      (context ? `\nOther relevant tasks from the user's backlog:\n${context}\n` : "") +
      `\nPlease respond with 2-3 bullet points that include tips, reminders, or resources to complete the task well.`;

    const response = await this.chat.invoke([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]);
    return normalizeContent(response.content);
  }

  async suggestFutureTasks(limit = 3): Promise<string[]> {
    const docs = await this.vectorStore.similaritySearch("future planning", limit * 2);
    if (!docs.length) {
      return [
        "Review upcoming deadlines and break larger projects into smaller cards.",
        "Schedule time for personal development or learning.",
        "Plan buffer time for unexpected tasks."
      ].slice(0, limit);
    }
    const systemPrompt =
      "You analyze a user's productivity board and suggest proactive, future-looking tasks.";
    const userPrompt = `Based on these existing tasks, propose ${limit} future tasks that the user could queue up next. ` +
      `Focus on balancing work, personal life, and maintenance. Return a bullet list.` +
      `\n\nTasks:\n${docs.map((doc) => `- ${doc.pageContent}`).join("\n")}`;
    const response = await this.chat.invoke([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ]);
    const text = normalizeContent(response.content);
    return text
      .split(/\n+/)
      .map((line) => line.replace(/^[-*]\s*/, "").trim())
      .filter(Boolean)
      .slice(0, limit);
  }

  private toDocument(task: TaskRecord): Document {
    const lines = [
      task.title,
      task.description,
      task.advice ? `Advice: ${task.advice}` : undefined,
      task.dueDate ? `Due ${task.dueDate}` : undefined,
      `Status: ${task.status}`
    ].filter(Boolean);
    return new Document({
      pageContent: lines.join(" | "),
      metadata: { id: task.id }
    });
  }
}

class FallbackRagEngine implements RagEngine {
  async hydrate(): Promise<void> {
    return;
  }

  async upsertTask(): Promise<void> {
    return;
  }

  async generateAdvice(task: TaskRecord): Promise<string> {
    const base = `• Clarify the desired outcome for "${task.title}".\n` +
      `• Block focused time on your calendar and gather needed materials.\n` +
      `• Add a quick win or checkpoint you can finish today.`;
    return base;
  }

  async suggestFutureTasks(limit = 3): Promise<string[]> {
    const canned = [
      "Plan tomorrow's priorities and move unfinished cards forward.",
      "Identify one maintenance task for your workspace or finances.",
      "Schedule time for learning or health to stay balanced."
    ];
    return canned.slice(0, limit);
  }
}

export const createRagEngine = (apiKey?: string, model?: string): RagEngine => {
  if (!apiKey) {
    return new FallbackRagEngine();
  }
  return new TaskRagEngine({ apiKey, model });
};

type MessageContent = string | Array<{ text?: string } & Record<string, unknown>> | Record<string, unknown>;

const normalizeContent = (content: MessageContent): string => {
  if (typeof content === "string") {
    return content.trim();
  }
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") {
          return part;
        }
        if ("text" in part && typeof part.text === "string") {
          return part.text;
        }
        return "";
      })
      .join("\n")
      .trim();
  }
  if (typeof content === "object" && content && "text" in content && typeof (content as any).text === "string") {
    return (content as any).text.trim();
  }
  return "";
};
