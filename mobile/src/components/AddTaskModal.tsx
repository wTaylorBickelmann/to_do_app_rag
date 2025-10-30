import { FC, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { theme } from "../theme";
import type { TaskStatus } from "../types";

interface Props {
  visible: boolean;
  onClose: () => void;
  onSubmit: (payload: { title: string; description: string; dueDate?: string | null; status?: TaskStatus }) => Promise<void>;
}

const statuses: { label: string; value: TaskStatus }[] = [
  { label: "Today", value: "today" },
  { label: "Upcoming", value: "upcoming" }
];

export const AddTaskModal: FC<Props> = ({ visible, onClose, onSubmit }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState<TaskStatus>("today");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reset = () => {
    setTitle("");
    setDescription("");
    setDueDate("");
    setStatus("today");
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      return;
    }
    setIsSubmitting(true);
    try {
      const due = dueDate
        ? (() => {
            const parsed = new Date(dueDate);
            return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
          })()
        : undefined;
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        dueDate: due,
        status
      });
      reset();
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal animationType="slide" visible={visible} onRequestClose={onClose} transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.heading}>Create a new card</Text>
          <TextInput
            style={styles.input}
            placeholder="Task title"
            placeholderTextColor={theme.colors.textMuted}
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Details"
            placeholderTextColor={theme.colors.textMuted}
            value={description}
            onChangeText={setDescription}
            multiline
          />
          <TextInput
            style={styles.input}
            placeholder="Due date (YYYY-MM-DD)"
            placeholderTextColor={theme.colors.textMuted}
            value={dueDate}
            onChangeText={setDueDate}
          />
          <View style={styles.segmented}>
            {statuses.map((item) => (
              <Pressable
                key={item.value}
                style={[styles.segment, status === item.value && styles.segmentActive]}
                onPress={() => setStatus(item.value)}
              >
                <Text style={styles.segmentText}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.actions}>
            <Pressable
              style={styles.secondary}
              onPress={() => {
                reset();
                onClose();
              }}
              disabled={isSubmitting}
            >
              <Text style={styles.secondaryText}>Cancel</Text>
            </Pressable>
            <Pressable style={styles.primary} onPress={handleSubmit} disabled={isSubmitting}>
              <Text style={styles.primaryText}>{isSubmitting ? "Saving..." : "Add card"}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    justifyContent: "center",
    padding: theme.spacing(2)
  },
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    padding: theme.spacing(3),
    gap: theme.spacing(1.5)
  },
  heading: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: theme.spacing(1)
  },
  input: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: 12,
    padding: theme.spacing(1.5),
    color: theme.colors.text
  },
  textarea: {
    minHeight: 80,
    textAlignVertical: "top"
  },
  segmented: {
    flexDirection: "row",
    gap: theme.spacing(1)
  },
  segment: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    paddingVertical: theme.spacing(1.5),
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.colors.surfaceMuted
  },
  segmentActive: {
    borderColor: theme.colors.primary,
    backgroundColor: "rgba(56, 189, 248, 0.2)"
  },
  segmentText: {
    color: theme.colors.text,
    fontWeight: "600"
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: theme.spacing(1)
  },
  primary: {
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: theme.spacing(1.5),
    paddingHorizontal: theme.spacing(3)
  },
  primaryText: {
    color: "#0f172a",
    fontWeight: "700"
  },
  secondary: {
    paddingVertical: theme.spacing(1.5),
    paddingHorizontal: theme.spacing(3)
  },
  secondaryText: {
    color: theme.colors.textMuted,
    fontWeight: "600"
  }
});
