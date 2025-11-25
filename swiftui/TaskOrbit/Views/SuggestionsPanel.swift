import SwiftUI

struct SuggestionsPanel: View {
    let suggestions: [GeminiSuggestion]
    let isLoading: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Label("Gemini planning coach", systemImage: "sparkles")
                    .font(.headline)
                Spacer()
                if isLoading {
                    ProgressView()
                        .controlSize(.small)
                }
            }
            ForEach(suggestions) { suggestion in
                VStack(alignment: .leading, spacing: 4) {
                    Text(suggestion.headline)
                        .font(.subheadline)
                        .bold()
                    Text(suggestion.body)
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                    Text(suggestion.category.rawValue.uppercased())
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                        .padding(.vertical, 4)
                }
                .padding()
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(Color.accentColor.opacity(0.08))
                .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
            }
            if suggestions.isEmpty {
                Text("No suggestions yet. Add tasks or tap refresh to get Gemini's plan.")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
            }
        }
        .padding()
    }
}

struct SuggestionsPanel_Previews: PreviewProvider {
    static var previews: some View {
        SuggestionsPanel(
            suggestions: [
                GeminiSuggestion(headline: "Batch errands", body: "Group short tasks before lunch.", category: .nextSteps),
                GeminiSuggestion(headline: "Prep cardio", body: "Lay out shoes tonight for a quick morning run.", category: .energyBalance)
            ],
            isLoading: false
        )
        .frame(width: 320)
    }
}
