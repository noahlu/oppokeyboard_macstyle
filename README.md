# MacKeyboard

English | [简体中文](README.zh.md)

Swap Ctrl and Alt on an Android tablet keyboard so the thumb-position keys next to the space bar act as Ctrl — Mac-style copy/paste on Android.

## The problem

The official OPPO Pad 4 Pro Smart Touch Keyboard has this bottom row:

```text
Ctrl | Search | AI | Alt | Space | Alt | Ctrl | Arrow keys
```

Android copy/paste is `Ctrl+C/V`, but `Ctrl` sits in the far corner where your pinky has to reach for it. The thumb position next to the space bar — where Mac users expect `Cmd` — is `Alt` on this keyboard, and `Alt+C` does nothing.

## The fix

Swap `Ctrl` and `Alt` on both sides. Only four scancodes are remapped; every other key (including Search and AI) is untouched:

| Physical key | Sends after swap |
|---|---|
| Left corner `Ctrl` | `Alt` |
| Left thumb `Alt` (left of space) | `Ctrl` |
| Right thumb `Alt` (right of space) | `Ctrl` |
| Right corner `Ctrl` | `Alt` |

Result:

- Thumb-position `Alt+C/V/X/Z/A` = copy / paste / cut / undo / select all, matching the hand position of `Cmd+C/V/X/Z/A` on a Mac.
- Side effect: Android's `Alt+Tab` app switching moves to the corner key, i.e. corner `Ctrl+Tab`.

The implementation is a standard Android keyboard-layout package (keyboard layout APK): a receiver answering `QUERY_KEYBOARD_LAYOUTS` plus a `.kcm` (Key Character Map) layout file. No permissions, no executable logic. The actual change is four lines, see [`layout/swap-ctrl-alt.kcm`](layout/swap-ctrl-alt.kcm); the full layout packaged into the APK is the AOSP (Android Open Source Project) English (US) layout plus those four lines, see [`layout/oppo-pad-mac-layout.kcm`](layout/oppo-pad-mac-layout.kcm).

## Install and use

1. First check whether your system already has this switch: search Settings for "Physical keyboard" or "Modifier keys". Some Android 14+ systems (including some ColorOS versions) can swap modifier keys natively — if yours can, use that and skip this package.
2. Otherwise, install the APK built from this project (see "Build it yourself" below; the APK is not distributed with the repo).
3. With the keyboard connected, go to Settings → Physical keyboard → select your keyboard → Keyboard layout, and choose `ExKeyMo Layout`.
4. Verify: select some text, press thumb-position `Alt+C` then `Alt+V`. If it copies and pastes, you're done.

Notes:

- Magnetic (pogo-pin) and Bluetooth connections may be treated as two different keyboards; select the layout for each. If shortcuts stop working after switching connection type, check the layout selection first.
- If `ExKeyMo Layout` doesn't appear in the layout list, your system may discover layout packages differently. Please open an issue with your device and OS version.
- Scancodes are the standard Linux evdev codes (left Ctrl=29, left Alt=56, right Ctrl=97, right Alt=100). If your keyboard uses non-standard codes, edit the numbers in [`layout/swap-ctrl-alt.kcm`](layout/swap-ctrl-alt.kcm) and rebuild.
- Rollback: switch the layout back to English (US), or uninstall the APK.

## Build it yourself

Packaging and signing use the open-source [ExKeyMo](https://github.com/ris58h/exkeymo) static builder (Unlicense), which is not vendored in this repo:

```bash
git clone https://github.com/ris58h/exkeymo
EXKEYMO_DIR=./exkeymo node build/build-apk.mjs
# Output: dist/OPPO-Pad-Mac-Keyboard-Alt-Ctrl-Swap.apk
```

The signature is ExKeyMo's generic v1 (JAR) signature with an all-"Unknown" certificate, so Android may show an unknown-source or Play Protect prompt at install time. That's expected; re-sign it yourself if you prefer.

## Scope

- Built for the official OPPO Pad 4 Pro Smart Touch Keyboard; in daily use by the author.
- In principle works for any Android physical keyboard whose bottom row is `Ctrl … Alt | Space | Alt … Ctrl` with standard scancodes.

## License

- This project's own code and docs: MIT, see [LICENSE](LICENSE).
- `layout/oppo-pad-mac-layout.kcm` is derived from AOSP's `english_us.kcm` and retains its Apache License 2.0 header.
- The ExKeyMo build tool is Unlicense and is not included in this repo.
