# Capturing screens

The captures decide how good the set can be. Spend time on the product state, not on the frame.

## 1. Prepare the product state

- Run the app with a demo account or seed data made for screenshots. Believable content: realistic names (invented), plausible numbers, a few items in every list, a filled chart. No lorem ipsum, no "test test", no empty states unless the slide is about onboarding.
- Hide development noise: debug toolbars, cookie banners on staging, dev-server overlays, console warnings shown in the UI, "staging" ribbons.
- Fix the clock and dates where the UI shows them (a demo date, not today's date in a later release).
- Turn off animations or wait until they settle (the script emulates `prefers-reduced-motion: reduce` and waits for fonts and images).
- Personal data check before composing: names, e-mails, phone numbers, addresses, avatars of real people, tokens in URLs, notifications, real customer records, the owner's bookmarks or tabs.

## 2. Web apps (public or local URL)

```bash
node scripts/appshot.mjs capture <url> --device iphone|android|tablet|desktop --out <file.png> [--dark] [--full] [--wait 3000]
```

- The browser runs headless with a fresh, throwaway profile: no sign-ins, extensions or history of the owner leak into a capture, and the profile is deleted afterwards.
- Device emulation sets the viewport, pixel density, touch and a mobile user agent, so responsive layouts render as on a phone.
- `--dark` sets `prefers-color-scheme: dark`. Apps that keep their theme in a setting or local storage need that set instead (a URL parameter, a demo route, or the signed-in route below).
- `--width`, `--height`, `--dpr` override the device. `--full` captures the full page height (for long landing pages; crop later with the `zoom` layout or a `plain` slide).
- The browser is Chrome, Chromium or Edge found on the machine; set `APPSHOT_CHROME` to choose one.

## 3. Pages behind a login or after several steps

The script does not handle credentials. Use the project's browser tooling for these and save PNGs into the captures folder:

- **agent-browser** (if installed): open the page, sign in with the project's test account, set the viewport, take the screenshot.
- **The project's Playwright setup**: a throwaway script that signs in with the seeded test user, sets `viewport` and `deviceScaleFactor`, and calls `page.screenshot`. Delete the script afterwards or keep it in `.work/` if the set will be refreshed each release.
- Never type the owner's real password; use the project's test credentials from its seed or example config. Production accounts are out of bounds.

Match the device sizes in `presets` so phone captures are 1179x2556 or 1080x2400 and frames fit without scaling artefacts.

## 4. iOS (simulator)

```bash
xcrun simctl boot "iPhone 17 Pro"            # or the device the project targets
xcrun simctl status_bar booted override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3
xcrun simctl ui booted appearance dark       # for dark variants
xcrun simctl io booted screenshot capture.png
```

The override gives a clean status bar; render these with `"statusBar": false` because the capture already has one. Localized captures: launch the app with `-AppleLanguages "(tr)" -AppleLocale tr_TR`, or use Xcode's test plans with UI tests that call `XCUIScreen.main.screenshot()` for a repeatable set.

## 5. Android (emulator or device)

```bash
adb shell settings put global sysui_demo_allowed 1
adb shell am broadcast -a com.android.systemui.demo -e command enter
adb shell am broadcast -a com.android.systemui.demo -e command clock -e hhmm 0941
adb shell am broadcast -a com.android.systemui.demo -e command notifications -e visible false
adb exec-out screencap -p > capture.png
adb shell am broadcast -a com.android.systemui.demo -e command exit
```

Demo mode hides notifications and fixes the clock. Use `"statusBar": false` for these captures too. Fastlane `screengrab` (Android) and `snapshot` (iOS) automate multi-language capture for larger sets.

## 6. Desktop apps

Electron and other desktop apps: capture the window from the app (Electron's `webContents.capturePage()` in a dev script) or with the OS tool at a known window size, then present it with the `browser` or `bare` frame and the `plain` or `split` layout.

## 7. Keep the sources

Keep raw captures next to the spec. Edits happen in the spec, so a release only needs new captures and one `render`.
