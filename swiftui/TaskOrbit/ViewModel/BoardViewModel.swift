import Foundation
import SwiftUI

@MainActor
final class BoardViewModel: ObservableObject {
    @Published private(set) var columns: [TaskItem.Column: [TaskItem]] = [:]
    @Published var suggestions: [GeminiSuggestion] = []
    @Published var isLoadingSuggestions = false

    private let geminiService = GeminiService()
    private var draggingTask: TaskItem?

    init() {
        TaskItem.Column.allCases.forEach { column in
            columns[column] = []
        }
        seedExamples()
        Task {
            await refreshSuggestions()
        }
    }

    func addTask(title: String, detail: String, column: TaskItem.Column = .today) {
        let task = TaskItem(title: title, detail: detail, column: column)
        columns[column, default: []].append(task)
        persistColumns()
    }

    func toggleCompletion(for task: TaskItem) {
        update(task: task) { item in
            item.isDone.toggle()
            item.column = item.isDone ? .completed : .today
            item.completedAt = item.isDone ? Date() : nil
        }
    }

    func update(task: TaskItem, transform: (inout TaskItem) -> Void) {
        guard var list = columns[task.column] else { return }
        guard let index = list.firstIndex(of: task) else { return }
        var updated = list[index]
        transform(&updated)
        list[index] = updated
        columns[task.column] = list
        if updated.column != task.column {
            move(task: updated, to: updated.column)
        }
        persistColumns()
    }

    func move(task: TaskItem, to newColumn: TaskItem.Column) {
        guard let currentIndex = columns[task.column]?.firstIndex(of: task) else { return }
        columns[task.column]?.remove(at: currentIndex)
        var movedTask = task
        movedTask.column = newColumn
        columns[newColumn, default: []].insert(movedTask, at: 0)
        persistColumns()
    }

    func beginDrag(task: TaskItem) {
        draggingTask = task
    }

    func drop(at column: TaskItem.Column) {
        guard let draggingTask else { return }
        move(task: draggingTask, to: column)
        self.draggingTask = nil
    }

    func refreshSuggestions() async {
        isLoadingSuggestions = true
        defer { isLoadingSuggestions = false }

        let context = recentActivitySnapshot()
        suggestions = await geminiService.generateSuggestions(context: context)
    }

    private func recentActivitySnapshot() -> String {
        let today = columns[.today, default: []].map { "- [ ] \($0.title)" }.joined(separator: "\n")
        let completed = columns[.completed, default: []]
            .sorted { ($0.completedAt ?? .distantPast) > ($1.completedAt ?? .distantPast) }
            .prefix(5)
            .map { "- [x] \($0.title)" }
            .joined(separator: "\n")

        let upcoming = columns[.upcoming, default: []].map { "- [>] \($0.title)" }.joined(separator: "\n")

        return "Today:\n\(today)\nCompleted:\n\(completed)\nUpcoming:\n\(upcoming)"
    }

    private func seedExamples() {
        addTask(title: "Draft Q3 roadmap", detail: "Outline 3 priorities", column: .today)
        addTask(title: "Cardio session", detail: "30 minute run", column: .today)
        addTask(title: "Plan groceries", detail: "Include protein + greens", column: .upcoming)
    }

    private func persistColumns() {
        // Placeholder for persistence (UserDefaults / CoreData). Kept light for demo purposes.
    }
}
