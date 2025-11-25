import SwiftUI
#if os(macOS)
import AppKit
#else
import UIKit
#endif

struct BoardView: View {
    @EnvironmentObject var viewModel: BoardViewModel
    @State private var newTaskTitle: String = ""
    @State private var newTaskDetail: String = ""
    @State private var isPresentingNewTask = false
    @State private var selectedColumn: TaskItem.Column = .today

    var body: some View {
        NavigationSplitView {
            sidebar
        } detail: {
            boardColumns
                .navigationTitle("Task Orbit")
                .toolbar { toolbarContent }
                .sheet(isPresented: $isPresentingNewTask) {
                    newTaskSheet
                }
        }
    }

    private var sidebar: some View {
        VStack(alignment: .leading, spacing: 16) {
            SuggestionsPanel(suggestions: viewModel.suggestions, isLoading: viewModel.isLoadingSuggestions)
            Spacer()
        }
        .frame(minWidth: 320)
        .background(sidebarBackground)
    }

    private var boardColumns: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            LazyHStack(alignment: .top, spacing: 16) {
                ForEach(TaskItem.Column.allCases, id: .self) { column in
                    VStack(alignment: .leading, spacing: 12) {
                        Text(column.rawValue)
                            .font(.title3)
                            .bold()
                            .padding(.horizontal)
                        columnView(for: column)
                    }
                    .frame(width: 320)
                    .background(columnBackground)
                    .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 16, style: .continuous)
                            .strokeBorder(Color.primary.opacity(0.08))
                    )
                }
            }
            .padding()
        }
    }

    @ViewBuilder
    private func columnView(for column: TaskItem.Column) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            ForEach(viewModel.columns[column, default: []]) { task in
                TaskCardView(task: task) {
                    viewModel.toggleCompletion(for: task)
                } onDrag: {
                    viewModel.beginDrag(task: task)
                }
            }
            .onMoveCommand { direction in
                guard let first = viewModel.columns[column, default: []].first else { return }
                switch direction {
                case .right:
                    viewModel.move(task: first, to: nextColumn(after: column))
                case .left:
                    viewModel.move(task: first, to: previousColumn(before: column))
                default:
                    break
                }
            }
            .frame(maxWidth: .infinity, alignment: .top)
            Spacer()
        }
        .padding(.horizontal)
        .padding(.bottom)
        .dropDestination(for: String.self) { items, _ in
            guard !items.isEmpty else { return false }
            viewModel.drop(at: column)
            return true
        }
    }

    private func nextColumn(after column: TaskItem.Column) -> TaskItem.Column {
        let all = TaskItem.Column.allCases
        guard let index = all.firstIndex(of: column), index + 1 < all.count else { return column }
        return all[index + 1]
    }

    private func previousColumn(before column: TaskItem.Column) -> TaskItem.Column {
        let all = TaskItem.Column.allCases
        guard let index = all.firstIndex(of: column), index - 1 >= 0 else { return column }
        return all[index - 1]
    }

    private var columnBackground: Color {
        #if os(macOS)
        return Color(NSColor.windowBackgroundColor)
        #else
        return Color(.tertiarySystemBackground)
        #endif
    }

    private var sidebarBackground: Color {
        #if os(macOS)
        return Color(NSColor.underPageBackgroundColor)
        #else
        return Color(.systemBackground).opacity(0.7)
        #endif
    }

    @ToolbarContentBuilder
    private var toolbarContent: some ToolbarContent {
        ToolbarItemGroup(placement: .primaryAction) {
            Button(action: { Task { await viewModel.refreshSuggestions() } }) {
                Label("Refresh", systemImage: "arrow.clockwise")
            }
            Button(action: presentNewTaskForm) {
                Label("Add task", systemImage: "plus")
            }
        }
    }

    private func presentNewTaskForm() {
        newTaskTitle = ""
        newTaskDetail = ""
        selectedColumn = .today
        isPresentingNewTask = true
    }

    private var newTaskSheet: some View {
        NavigationStack {
            Form {
                Section("What needs to get done?") {
                    TextField("Title", text: $newTaskTitle)
                    TextField("Detail", text: $newTaskDetail, axis: .vertical)
                }

                Section("Column") {
                    Picker("Column", selection: $selectedColumn) {
                        ForEach(TaskItem.Column.allCases, id: .self) { column in
                            Text(column.rawValue).tag(column)
                        }
                    }
                    .pickerStyle(.segmented)
                }
            }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { isPresentingNewTask = false }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Add") {
                        viewModel.addTask(title: newTaskTitle.isEmpty ? "Untitled" : newTaskTitle,
                                          detail: newTaskDetail,
                                          column: selectedColumn)
                        isPresentingNewTask = false
                    }
                    .disabled(newTaskTitle.isEmpty)
                }
            }
            .navigationTitle("New task")
            .navigationBarTitleDisplayMode(.inline)
        }
        .frame(minWidth: 360, minHeight: 260)
    }
}

struct BoardView_Previews: PreviewProvider {
    static var previews: some View {
        BoardView().environmentObject(BoardViewModel())
    }
}
