import SwiftUI

struct TaskCardView: View {
    let task: TaskItem
    let onToggle: () -> Void
    let onDrag: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Button(action: onToggle) {
                    Image(systemName: task.isDone ? "checkmark.circle.fill" : "circle")
                        .foregroundStyle(task.isDone ? .green : .secondary)
                }
                Text(task.title)
                    .font(.headline)
                    .foregroundStyle(.primary)
                Spacer()
                Image(systemName: "line.3.horizontal")
                    .foregroundStyle(.secondary)
            }
            if !task.detail.isEmpty {
                Text(task.detail)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
        }
        .padding()
        .background(.thinMaterial)
        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
        .shadow(radius: 1, y: 1)
        .onDrag {
            onDrag()
            return NSItemProvider(object: task.id.uuidString as NSString)
        }
    }
}

struct TaskCardView_Previews: PreviewProvider {
    static var previews: some View {
        TaskCardView(task: TaskItem(title: "Design sprint", detail: "Outline research plan", column: .today), onToggle: {}, onDrag: {})
            .padding()
            .previewLayout(.sizeThatFits)
    }
}
