import SwiftUI

@main
struct TaskOrbitApp: App {
    @StateObject private var boardViewModel = BoardViewModel()

    var body: some Scene {
        WindowGroup {
            BoardView()
                .environmentObject(boardViewModel)
        }
        .commands {
            CommandMenu("Gemini") {
                Button("Refresh Suggestions") {
                    boardViewModel.refreshSuggestions()
                }
                .keyboardShortcut("r", modifiers: [.command, .shift])
            }
        }
    }
}
