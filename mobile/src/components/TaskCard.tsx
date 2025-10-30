import { format } from "date-fns";
import { FC, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { Task, TaskStatus } from "../types";
import { theme } from "../theme";

interface Props {
  task: Task;
  onMove: (taskId: string, status: TaskStatus) => void;
  onDelete: (taskId: string) => void;
}

const nextStatus: Record<TaskStatus, TaskStatus> = {
  today: "completed",
  upcoming: "today",
  completed: "today"
};

const statusLabel: Record<TaskStatus, string> = {
  today: "Move to Done",
  upcoming: "Schedule for Today",
  completed: "Reopen"
};

export const TaskCard: FC<Props> = ({ task, onMove, onDelete }) => {
  const dueDisplay = useMemo(() => {
    if (!task.dueDate) return null;
    try {
      return format(new Date(task.dueDate), "MMM d");
    } catch (err) {
      return task.dueDate;
    }
  }, [task.dueDate]);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{task.title}</Text>
      {dueDisplay ? <Text style={styles.due}>Due {dueDisplay}</Text> : null}
      {task.description ? <Text style={styles.description}>{task.description}</Text> : null}
      {task.advice ? (
        <View style={styles.adviceBox}>
          <Text style={styles.adviceTitle}>Orbit tips</Text>
          {task.advice.split(/\n+/).map((line, index) => (
            <Text key={index} style={styles.adviceLine}>
              {line.trim()}
            </Text>
          ))}
        </View>
      ) : null}
      <View style={styles.actions}>
        <Pressable style={styles.primaryAction} onPress={() => onMove(task.id, nextStatus[task.status])}>
          <Text style={styles.primaryActionText}>{statusLabel[task.status]}</Text>
        </Pressable>
        <Pressable style={styles.secondaryAction} onPress={() => onDelete(task.id)}>
          <Text style={styles.secondaryActionText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: theme.spacing(2),
    marginBottom: theme.spacing(2),
    gap: theme.spacing(1)
  },
  title: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "600"
  },
  due: {
    color: theme.colors.accent,
    fontSize: 12,
    fontWeight: "600"
  },
  description: {
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 20
  },
  adviceBox: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: 12,
    padding: theme.spacing(1.5)
  },
  adviceTitle: {
    color: theme.colors.primary,
    fontWeight: "700",
    marginBottom: 4,
    fontSize: 12
  },
  adviceLine: {
    color: theme.colors.text,
    fontSize: 12,
    lineHeight: 18
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: theme.spacing(1)
  },
  primaryAction: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing(1),
    paddingHorizontal: theme.spacing(2),
    borderRadius: 12
  },
  primaryActionText: {
    color: "#0f172a",
    fontWeight: "700"
  },
  secondaryAction: {
    paddingVertical: theme.spacing(1),
    paddingHorizontal: theme.spacing(2)
  },
  secondaryActionText: {
    color: theme.colors.textMuted,
    fontWeight: "600"
  }
});
