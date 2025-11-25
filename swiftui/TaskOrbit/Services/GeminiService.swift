import Foundation

struct GeminiService {
    struct Response: Decodable {
        let candidates: [Candidate]
    }

    struct Candidate: Decodable {
        let content: Content
    }

    struct Content: Decodable {
        let parts: [Part]
    }

    struct Part: Decodable {
        let text: String
    }

    private let apiKey: String? = ProcessInfo.processInfo.environment["GEMINI_API_KEY"]
    private let model: String = "gemini-1.5-flash-latest"

    func generateSuggestions(context: String) async -> [GeminiSuggestion] {
        guard let apiKey else {
            return fallbackSuggestions(for: context)
        }

        do {
            let requestPayload: [String: Any] = [
                "contents": [
                    ["parts": [["text": prompt(for: context)]]]
                ]
            ]

            let data = try JSONSerialization.data(withJSONObject: requestPayload)
            var request = URLRequest(url: URL(string: "https://generativelanguage.googleapis.com/v1beta/models/\(model):generateContent?key=\(apiKey)")!)
            request.httpMethod = "POST"
            request.httpBody = data
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")

            let (responseData, response) = try await URLSession.shared.data(for: request)
            guard let httpResponse = response as? HTTPURLResponse, 200..<300 ~= httpResponse.statusCode else {
                return fallbackSuggestions(for: context)
            }

            let decoded = try JSONDecoder().decode(Response.self, from: responseData)
            let combined = decoded.candidates.flatMap { $0.content.parts.map { $0.text } }.joined(separator: "\n")
            return parseSuggestions(from: combined)
        } catch {
            return fallbackSuggestions(for: context)
        }
    }

    private func prompt(for context: String) -> String {
        """
        You are Task Orbit's planning copilot. Suggest 3 short ideas that help a user finish today's tasks
        and propose what to schedule tomorrow. Use bullet points and keep each line under 120 characters.
        User's recent activity:
        \(context)
        """
    }

    private func parseSuggestions(from text: String) -> [GeminiSuggestion] {
        let lines = text
            .split(separator: "\n")
            .map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
            .filter { !$0.isEmpty }

        let categories = GeminiSuggestion.Category.allCases
        return lines.enumerated().map { index, line in
            GeminiSuggestion(
                headline: line.replacingOccurrences(of: "- ", with: "").trimmingCharacters(in: .whitespacesAndNewlines),
                body: "Actionable tip",
                category: categories[index % categories.count]
            )
        }
    }

    private func fallbackSuggestions(for context: String) -> [GeminiSuggestion] {
        let hasWorkout = context.localizedCaseInsensitiveContains("workout") || context.localizedCaseInsensitiveContains("cardio")
        var tips: [GeminiSuggestion] = [
            GeminiSuggestion(headline: "Pick one focus task", body: "Guard 90 minutes for deep work.", category: .nextSteps),
            GeminiSuggestion(headline: "Stack small wins", body: "Finish two quick tasks before lunch.", category: .followUp),
            GeminiSuggestion(headline: "Plan recovery", body: "Add a light task to keep momentum.", category: .energyBalance)
        ]

        if hasWorkout {
            tips.append(GeminiSuggestion(headline: "Alternate cardio", body: "Try a 20-minute run to balance yesterday's strength work.", category: .energyBalance))
        }

        return tips
    }
}
