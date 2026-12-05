#!/bin/sh
# Builds Lull and installs it on the iPad plugged into this Mac.
# First time only: connect the iPad with a cable, unlock it, tap Trust, and turn on
# Settings › Privacy & Security › Developer Mode (the iPad restarts).
set -e
cd "$(dirname "$0")"
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"

# Lull is signed by your Apple team, saved in Config/Local.xcconfig (git ignores it).
# The team ID is in the "Apple Development" certificate that Xcode makes when you
# sign in under Xcode › Settings › Accounts.
if [ ! -f Config/Local.xcconfig ]; then
  TEAM="${DEVELOPMENT_TEAM:-$(security find-certificate -a -c "Apple Development" -p 2>/dev/null |
    awk '/BEGIN CERT/ { c = "" } { c = c $0 "\n" } /END CERT/ { cmd = "openssl x509 -noout -subject -nameopt multiline"; printf "%s", c | cmd; close(cmd) }' |
    awk -F' = ' '/organizationalUnitName/ { print $2 }' | sort -u)}"
  case "$TEAM" in
    "" | *[!A-Z0-9]*)
      echo "Couldn't tell which Apple team should sign Lull${TEAM:+ (found: $(echo $TEAM))}."
      echo "Sign in under Xcode › Settings › Accounts and run this again, or name the team:"
      echo "  DEVELOPMENT_TEAM=ABCDE12345 ./install-ipad.sh"
      exit 1 ;;
  esac
  printf '// Signing for this Mac'\''s Apple account. Git ignores this file.\nDEVELOPMENT_TEAM = %s\n' "$TEAM" > Config/Local.xcconfig
  echo "Signing with team $TEAM (saved in Config/Local.xcconfig)."
fi

./web/build.sh > /dev/null

DEVICE=$(xcrun devicectl list devices 2>/dev/null | awk '/physical/ && /iPad/ { for (i = 1; i <= NF; i++) if ($i ~ /^[0-9A-Fa-f-]{20,}$/) { print $i; exit } }')
if [ -z "$DEVICE" ]; then
  echo "No iPad found. Connect it with a cable, unlock it and tap Trust, then run this again."
  exit 1
fi

echo "Building Lull…"
xcodebuild -quiet -project LullStandby.xcodeproj -scheme LullStandby -configuration Release \
  -destination "generic/platform=iOS" -derivedDataPath build -allowProvisioningUpdates build

APP=build/Build/Products/Release-iphoneos/LullStandby.app
echo "Installing on the iPad…"
xcrun devicectl device install app --device "$DEVICE" "$APP"
BUNDLE_ID=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$APP/Info.plist")
xcrun devicectl device process launch --device "$DEVICE" "$BUNDLE_ID" > /dev/null 2>&1 || true
echo "Done. If the iPad says Untrusted Developer, open Settings › General › VPN & Device Management and trust your Apple ID."
