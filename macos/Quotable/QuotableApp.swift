import SwiftUI

@main
struct QuotableApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
                .frame(minWidth: 480, minHeight: 640)
                #if DEBUG
                // Store screenshots (scripts/store-shots.sh): a dark window at the size the store takes.
                .onAppear {
                    guard UserDefaults.standard.string(forKey: "shot") != nil else { return }
                    NSApp.appearance = NSAppearance(named: .darkAqua)
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
                        NSApp.activate(ignoringOtherApps: true)
                        NSApp.windows.first?.setFrame(NSRect(x: 0, y: 0, width: 1280, height: 800), display: true)
                    }
                }
                #endif
        }
        .windowResizability(.contentMinSize)
    }
}
