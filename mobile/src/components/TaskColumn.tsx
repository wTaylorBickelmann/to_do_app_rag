import { FC } from "react";
import { StyleSheet, Text, View } from "react-native";

import type { Task, TaskStatus } from "../types";
import { theme } from "../theme";
import { TaskCard } from "./TaskCard";

interface Props {
  title: string;
  tasks: Task[];
  onMove: (taskId: string, status: TaskStatus) => void;
  onDelete: (taskId: string) => void;
}

export const TaskColumn: FC<Props> = ({ title, tasks, onMove, onDelete }) => {
  return (
    <View style={styles.column}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.list}>
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onMove={onMove} onDelete={onDelete} />
        ))}
        {tasks.length === 0 ? <Text style={styles.empty}>No cards yet</Text> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  column: {
    width: 280,
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: 20,
    padding: theme.spacing(2),
    marginRight: theme.spacing(2)
  },
  title: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: theme.spacing(2)
  },
  list: {
    flex: 1
  },
  empty: {
    color: theme.colors.textMuted,
    fontStyle: "italic"
  }
});
