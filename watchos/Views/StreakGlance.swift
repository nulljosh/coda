import SwiftUI

/// High score, last score and streak from the iPhone, as `PhoneScore` last stored them.
struct StreakGlance: View {
    @AppStorage("shared_high_score") private var highScore = 0
    @AppStorage("shared_score") private var score = 0
    @AppStorage("shared_streak") private var streak = 0
    @AppStorage("shared_phase") private var phase = "menu"
    @AppStorage("shared_updated_at") private var updated = 0.0

    private var statusLine: String {
        switch phase {
        case "playing": return "Game in progress"
        case "over": return "Game over"
        default: return "Ready to play"
        }
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 10) {
                Text("Coda")
                    .font(.headline)
                    .foregroundStyle(.secondary)

                if updated > 0 {
                    VStack(spacing: 2) {
                        Text("\(highScore)")
                            .font(.system(size: 40, weight: .bold, design: .rounded))
                            .monospacedDigit()
                        Text("High score").font(.caption).foregroundStyle(.secondary)
                    }

                    HStack(spacing: 16) {
                        VStack {
                            Text("\(score)").font(.title3.bold()).monospacedDigit()
                            Text("Last score").font(.caption2).foregroundStyle(.secondary)
                        }
                        VStack {
                            Label("\(streak)", systemImage: "flame.fill")
                                .font(.title3.bold())
                                .monospacedDigit()
                                .foregroundStyle(streak > 0 ? .orange : .secondary)
                            Text("Streak").font(.caption2).foregroundStyle(.secondary)
                        }
                    }

                    Text(statusLine)
                        .font(.caption)
                        .foregroundStyle(.secondary)

                    Text("Synced \(Date(timeIntervalSince1970: updated), style: .relative) ago")
                        .font(.caption2)
                        .foregroundStyle(.tertiary)
                } else {
                    Image(systemName: "iphone.gen3")
                        .font(.system(size: 30))
                        .foregroundStyle(.secondary)
                    Text("Play a round on your iPhone to sync your score here.")
                        .font(.caption)
                        .multilineTextAlignment(.center)
                        .foregroundStyle(.secondary)
                }
            }
            .padding(.horizontal, 4)
        }
    }
}
