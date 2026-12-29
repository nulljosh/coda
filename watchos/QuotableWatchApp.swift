import SwiftUI

@main
struct QuotableWatchApp: App {
    init() { PhoneScore.shared.start() }

    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
