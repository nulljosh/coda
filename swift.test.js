// node --test: builds the shared Swift game code and runs ios/Checks, so a change to Game.swift is compiled in CI.
// Linux CI only. On a Mac, run the command at the top of ios/Checks/main.swift, which uses the real SharedStore.
const { test } = require('node:test');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// SharedStore.swift needs iCloud, which Linux does not have. Same two calls, nothing stored.
const STORE = `enum SharedStore {
    static func sync(score: Int, streak: Int, highScore: Int, phase: Game.Phase) {}
    static func cloudHigh(_ local: Int) -> Int { local }
}
`;

const skip = process.platform === 'linux' && process.env.CI ? false : 'runs on Linux CI';
test('the Swift game builds and passes ios/Checks', { skip }, () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'coda-swift-'));
  const run = (cmd, args) => execFileSync(cmd, args, { cwd: __dirname, encoding: 'utf8' });
  try {
    const store = path.join(tmp, 'SharedStore.swift'), daily = path.join(tmp, 'daily.json'), bin = path.join(tmp, 'quotablecheck');
    fs.writeFileSync(store, STORE);
    fs.writeFileSync(daily, run(process.execPath, ['scripts/daily-expect.mjs']));
    const shared = ['Quote', 'Game', 'Daily', 'ChallengeLink'].map(f => `ios/Quotable/${f}.swift`);
    run('swiftc', ['-o', bin, ...shared, store, 'ios/Checks/main.swift']);
    console.log(run(bin, ['quotes.json', daily]).trim());
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
