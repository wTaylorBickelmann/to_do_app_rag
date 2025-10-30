import { FC, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";

import { theme } from "../theme";
import type { UseTaskBoardResult } from "../hooks/useTaskBoard";
import { TaskColumn } from "./TaskColumn";
import { AddTaskModal } from "./AddTaskModal";

export const TaskBoard: FC<UseTaskBoardResult> = ({
  columns,
  isLoading,
  error,
  suggestions,
  addTask,
  moveTask,
  removeTask,
  loadSuggestions
}) => {
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    loadSuggestions(3);
  }, [loadSuggestions]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Task Orbit</Text>
          <Text style={styles.subtitle}>Gemini-powered cards, nightly nudges, and RAG suggestions to stay ahead.</Text>
        </View>
        <Pressable style={styles.addButton} onPress={() => setModalOpen(true)}>
          <Text style={styles.addButtonText}>New card</Text>
        </Pressable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.suggestions}>
        <View style={styles.suggestionsHeader}>
          <Text style={styles.suggestionsTitle}>Orbit foresight</Text>
          <Pressable onPress={() => loadSuggestions(3)}>
            <Text style={styles.refreshSuggestions}>Refresh</Text>
          </Pressable>
        </View>
        {suggestions.length === 0 ? (
          <Text style={styles.suggestionsEmpty}>Tap refresh to see ideas for future tasks.</Text>
        ) : (
          suggestions.map((item, index) => (
            <Text key={index} style={styles.suggestionItem}>
              • {item}
            </Text>
          ))
        )}
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: theme.spacing(4) }} />
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.board}>
          <TaskColumn title="Today" tasks={columns.today} onMove={moveTask} onDelete={removeTask} />
          <TaskColumn title="Upcoming" tasks={columns.upcoming} onMove={moveTask} onDelete={removeTask} />
          <TaskColumn title="Completed" tasks={columns.completed} onMove={moveTask} onDelete={removeTask} />
        </ScrollView>
      )}

      <AddTaskModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={async (payload) => {
          await addTask(payload);
          await loadSuggestions(3);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: theme.spacing(2),
    paddingVertical: theme.spacing(3),
    gap: theme.spacing(2)
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  headerText: {
    flex: 1,
    marginRight: theme.spacing(2)
  },
  title: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: "700"
  },
  subtitle: {
    color: theme.colors.textMuted,
    marginTop: 4
  },
  addButton: {
    backgroundColor: theme.colors.accent,
    paddingHorizontal: theme.spacing(2),
    paddingVertical: theme.spacing(1.5),
    borderRadius: 14
  },
  addButtonText: {
    color: theme.colors.background,
    fontWeight: "700"
  },
  suggestions: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: theme.spacing(2)
  },
  suggestionsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing(1)
  },
  suggestionsTitle: {
    color: theme.colors.primary,
    fontWeight: "700"
  },
  refreshSuggestions: {
    color: theme.colors.textMuted,
    fontWeight: "600"
  },
  suggestionsEmpty: {
    color: theme.colors.textMuted,
    fontStyle: "italic"
  },
  suggestionItem: {
    color: theme.colors.text,
    marginBottom: 4
  },
  board: {
    flexGrow: 0
  },
  error: {
    color: "#f87171",
    fontWeight: "600"
  }
});
