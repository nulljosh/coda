import SwiftUI

@main
struct QuotableApp: App {
    #if os(iOS)
    init() { WatchLink.shared.start() }
    #endif

    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
