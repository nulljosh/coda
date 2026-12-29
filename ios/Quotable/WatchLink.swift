#if os(iOS)
import Foundation
import WatchConnectivity

/// Carries the score to the watch app.
final class WatchLink: NSObject, WCSessionDelegate {
    static let shared = WatchLink()

    func start() {
        guard WCSession.isSupported() else { return }
        SharedStore.send = { [weak self] in self?.send($0) }
        WCSession.default.delegate = self
        WCSession.default.activate()
    }

    private func send(_ values: [String: Any]) {
        let session = WCSession.default
        guard session.activationState == .activated, session.isWatchAppInstalled, !values.isEmpty else { return }
        try? session.updateApplicationContext(values)
    }

    func session(_ session: WCSession, activationDidCompleteWith state: WCSessionActivationState, error: Error?) { send(SharedStore.snapshot()) }
    func sessionWatchStateDidChange(_ session: WCSession) { send(SharedStore.snapshot()) }
    func sessionDidBecomeInactive(_ session: WCSession) {}
    func sessionDidDeactivate(_ session: WCSession) { session.activate() }
}
#endif
