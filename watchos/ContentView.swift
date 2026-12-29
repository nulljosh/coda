import SwiftUI

struct ContentView: View {
    var body: some View {
        TabView {
            DailyPlay()
            StreakGlance()
        }
        .tabViewStyle(.verticalPage)
    }
}
