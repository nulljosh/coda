import Foundation
import WatchConnectivity

/// The iPhone's score, as last sent. It lands in this watch's own defaults, so views just read @AppStorage.
final class PhoneScore: NSObject, WCSessionDelegate, @unchecked Sendable {
    static let shared = PhoneScore()

    func start() {
        guard WCSession.isSupported() else { return }
        WCSession.default.delegate = self
        WCSession.default.activate()
    }

    private func save(_ values: [String: Any]) {
        for (key, value) in values { UserDefaults.standard.set(value, forKey: key) }
    }

    func session(_ session: WCSession, activationDidCompleteWith state: WCSessionActivationState, error: Error?) { save(session.receivedApplicationContext) }
    func session(_ session: WCSession, didReceiveApplicationContext context: [String: Any]) { save(context) }
}
