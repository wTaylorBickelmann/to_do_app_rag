import Foundation

struct TaskItem: Identifiable, Codable, Hashable {
    enum Column: String, Codable, CaseIterable {
        case today = "Today"
        case upcoming = "Upcoming"
        case completed = "Completed"
    }

    var id: UUID = UUID()
    var title: String
    var detail: String
    var isDone: Bool = false
    var column: Column
    var completedAt: Date?

    var previewSummary: String {
        detail.isEmpty ? title : "\(title): \(detail)"
    }
}

struct GeminiSuggestion: Identifiable, Hashable {
    var id: UUID = UUID()
    var headline: String
    var body: String
    var category: Category

    enum Category: String, CaseIterable, Hashable {
        case nextSteps = "Next steps"
        case followUp = "Follow-up"
        case energyBalance = "Balance"
    }
}
