#!/bin/sh
# App Store screenshots: builds the apps, opens each screen with `-shot` (ContentView.swift) and saves
# the set over screenshots/ios and screenshots/mac. It uploads nothing; look at the files, then commit.
# Run on a Mac: sh scripts/store-shots.sh   Or on a GitHub Mac: gh workflow run shots.yml (artifact "shots").
# Needs Xcode with an iOS simulator runtime, xcodegen, and screen recording allowed for the terminal.
set -eu
cd "$(dirname "$0")/.."
app_id=com.heyitsmejosh.quotable
settle=${SHOT_WAIT:-5}   # seconds for a screen to settle; GitHub's Macs are slow, so shots.yml gives them longer
# pause SHOT: wait for that screen. The speed round's clock runs out at ten, so it is always caught early.
pause() { if [ "$1" = 04-speed ]; then sleep 5; else sleep "$settle"; fi; }
tmp=$(mktemp -d)
sim=
pid=
made_project=
cleanup() {
  if [ -n "$pid" ]; then kill "$pid" 2>/dev/null || true; fi
  if [ -n "$sim" ]; then xcrun simctl shutdown "$sim" 2>/dev/null || true; xcrun simctl delete "$sim" || true; fi
  if [ -n "$made_project" ]; then rm -rf macos/Quotable.xcodeproj; fi
  rm -rf "$tmp"
}
trap cleanup EXIT
trap 'exit 1' INT TERM

# check FILE SIZE...: stop unless the picture is one of the sizes the store takes.
check() {
  file=$1; shift
  got=$(sips -g pixelWidth -g pixelHeight "$file" | awk '/pixelWidth/ {w=$2} /pixelHeight/ {h=$2} END {print w "x" h}')
  for want in "$@"; do if [ "$got" = "$want" ]; then return 0; fi; done
  echo "$file is $got, expected $*" >&2
  exit 1
}

# ios_set FOLDER DEVICE SIZE: a clean simulator each time, so no old score or setting shows.
ios_set() {
  out="$tmp/shots/ios/en-US/$1"; mkdir -p "$out"
  sim=$(xcrun simctl create "Coda store shots" "$2")
  xcrun simctl bootstatus "$sim" -b
  xcrun simctl ui "$sim" appearance dark
  xcrun simctl status_bar "$sim" override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3 --cellularBars 4
  xcrun simctl install "$sim" "$tmp/ios/Build/Products/Debug-iphonesimulator/Coda.app"
  xcrun simctl launch "$sim" $app_id >/dev/null; sleep $((settle * 3))   # lets the poster wall load once
  for shot in 01-menu 02-question 03-reveal 04-speed; do
    xcrun simctl launch --terminate-running-process "$sim" $app_id -shot "${shot#*-}" -AppleLanguages "(en)" >/dev/null
    pause "$shot"
    xcrun simctl io "$sim" screenshot --mask=ignored "$out/$shot.png"
    check "$out/$shot.png" "$3"
  done
  xcrun simctl shutdown "$sim"; xcrun simctl delete "$sim"; sim=
}

xcodebuild -quiet -project ios/Quotable.xcodeproj -scheme Quotable -configuration Debug \
  -destination "generic/platform=iOS Simulator" -derivedDataPath "$tmp/ios" build
ios_set 6.5in "iPhone 14 Plus" 1284x2778
ios_set 12.9in "iPad Pro (12.9-inch) (6th generation)" 2048x2732

# Mac: there is no simulator, so the app runs here and only its own window is captured.
if [ ! -d macos/Quotable.xcodeproj ]; then made_project=1; (cd macos && xcodegen generate --quiet); fi
xcodebuild -quiet -project macos/Quotable.xcodeproj -scheme Quotable -configuration Debug \
  -destination "platform=macOS" -derivedDataPath "$tmp/mac" CODE_SIGNING_ALLOWED=NO build
cat > "$tmp/window.swift" <<'SWIFT'
import CoreGraphics
let list = CGWindowListCopyWindowInfo([.optionOnScreenOnly], kCGNullWindowID) as? [[String: Any]] ?? []
for w in list where w[kCGWindowOwnerPID as String] as? Int == Int(CommandLine.arguments[1]) && w[kCGWindowLayer as String] as? Int == 0 {
    if let id = w[kCGWindowNumber as String] as? Int { print(id); break }
}
SWIFT
swiftc -o "$tmp/window" "$tmp/window.swift"
out="$tmp/shots/mac/en-US/desktop"; mkdir -p "$out"
for shot in 01-menu 02-question 03-reveal 04-speed; do
  "$tmp/mac/Build/Products/Debug/Coda.app/Contents/MacOS/Coda" -shot "${shot#*-}" -AppleLanguages "(en)" -ApplePersistenceIgnoreState YES &
  pid=$!
  pause "$shot"; sleep 1   # a Mac window takes a moment longer to open
  screencapture -x -o -l "$("$tmp/window" "$pid")" "$tmp/window.png"
  kill "$pid"; wait "$pid" 2>/dev/null || true; pid=
  # Through JPEG and back: the store refuses the see-through corners of a window capture.
  sips -s format jpeg -s formatOptions 100 "$tmp/window.png" --out "$tmp/window.jpg" >/dev/null
  sips -s format png "$tmp/window.jpg" --out "$out/$shot.png" >/dev/null
  check "$out/$shot.png" 1280x800 2560x1600
done

# Only now, with every shot taken, replace the saved set.
cp -R "$tmp/shots/ios" "$tmp/shots/mac" screenshots/
echo "saved to screenshots/ios and screenshots/mac; nothing was uploaded"
