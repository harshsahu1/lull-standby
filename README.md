<p align="center"><img src="docs/icon.png" width="96" alt="Lull app icon"></p>

<h1 align="center">Lull</h1>

<p align="center">
A calm standby screen for the iPad beside your desk.<br>
Clock, book reader, music with live visuals, focus timer, breathing and eye breaks,<br>
plus live tiles for the web pages you keep coming back to.
</p>

![Lull's Horizon look at dusk](docs/horizon.jpg)

- 🕰 **Glanceable clock** with the date, week number and a "Next up" reminder
- 📖 **Reader** for EPUB (without DRM) and plain-text books that remembers your page
- 🎵 **Music with live visuals**: a built-in ambient soundscape or your own audio files, and the scene moves with the sound
- 🍅 **Focus timer** in 15, 25, 50 or 90-minute blocks, with a goal of four a day
- 🌬 **Breathing** (box, 4-7-8, even) and an **eye break** every 20 minutes
- 🌙 **Night dim**, by hand or automatically from 10 pm to 7 am. The board also shifts a few pixels every two minutes to spare the screen
- 🪟 **Live tiles** in the iPad app: pin up to 4 web pages, such as your Claude sessions on claude.ai, and open them with a tap
- 🎨 **Five looks**, each with its own type, layout and animated scene

| Stillwater | Ink & Paper |
| :---: | :---: |
| ![Stillwater look](docs/stillwater.jpg) | ![Ink & Paper look](docs/ink.jpg) |
| **Terminal Garden** | **Console** |
| ![Terminal Garden look](docs/terminal.jpg) | ![Console look](docs/console.jpg) |

<sub>These are from the web version, where the session list shows examples. In the iPad app it lists your pinned tiles.</sub>

## Install on your iPad

You need a Mac with Xcode 16 or later and an iPad on iPadOS 17 or later. A free Apple ID is enough.

1. Sign in to Xcode with your Apple ID: **Xcode › Settings › Accounts**.
2. Connect the iPad with a cable, unlock it and tap **Trust**. On the iPad, turn on **Settings › Privacy & Security › Developer Mode** (it restarts).
3. Run:

   ```sh
   git clone https://github.com/harshsahu1/lull-standby.git
   cd lull-standby
   ./install-ipad.sh
   ```

The script finds your Apple team and saves it in `Config/Local.xcconfig`, which git ignores. Then it builds Lull, installs it and opens it. If the iPad says *Untrusted Developer*, trust your Apple ID under **Settings › General › VPN & Device Management**.

With a free Apple ID the app stops opening after 7 days, so run `./install-ipad.sh` again to renew it. A paid developer account makes it last a year.

**Prefer Xcode?** Open `LullStandby.xcodeproj`, choose your team under **Signing & Capabilities**, pick the iPad and press Run.

**Just want a look?** Open `LullStandby/board.html` in a browser. It's the same board the app shows.

## Using it

- **Pin a page:** tap *Pin a Claude session* on the board (or **+ Pin** on the tiles screen), open the page in the small browser and tap **Pin this page**. Any site works. Tap a pinned row to open its tile, and **Board** takes you back.
- **Claude Code in the terminal:** start it with `claude --remote-control` and the session shows up on claude.ai, ready to pin.
- **Signing in:** Google and Apple sign-in need passkeys, which iPadOS only allows in Safari, so use *Continue with email*. If you get a sign-in link instead of a code, long-press it, tap **Copy Link**, then tap **Paste** in the pin browser.
- **Spotify:** Spotify's website won't play music on an iPad, so Lull opens the Spotify app for you to keep beside Lull. Lull can't hear other apps, so with Spotify the visuals drift on their own.
- **Keyboard:** `1`–`5` switch looks, `←` `→` turn pages, `Space` plays or pauses, `B` starts breathing and `,` opens settings.
- The screen stays awake while Lull is open. You can turn that off in settings.

## How it works

The board is a single HTML page built from `web/src/`. The SwiftUI app shows it in a web view, and each tile is another web view, all sharing one sign-in. When the page finds the app, it lists your pinned tiles instead of example sessions and sends the app the current look's colours for its own screens.

Lull has no account and no server. Your settings, book and reminders stay on the iPad. Fonts load from Google Fonts, and EPUB support loads JSZip from cdnjs the first time you open an EPUB.

```
LullStandby/           the SwiftUI app (board.html is generated)
web/src/               the board: HTML, CSS and JS, one file per part and per look
web/build.sh           builds web/src into LullStandby/board.html
Config/                signing settings; Local.xcconfig holds your team
tools/make-icon.swift  draws the app icon
install-ipad.sh        builds, installs and opens Lull on a connected iPad
```

After editing `web/src/`, run `web/build.sh` and rebuild the app. Debug builds accept test flags in the simulator: `-LullLook horizon`, `-LullSeedTiles YES`, `-LullScreen tiles`, `-LullFocusFirst YES` and `-LullPin code`.
