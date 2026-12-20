# MacKeyboard

English | [简体中文](README.zh.md)

Mac-style thumb-position shortcuts for the official OPPO Pad 4 Pro Smart Touch Keyboard, while keeping as many original ColorOS/Android shortcuts as possible.

## The problem

The keyboard's bottom row is:

```text
Ctrl | Search (four-square Meta key) | AI | Alt | Space | Alt | Ctrl | Arrow keys
```

Android copy/paste is `Ctrl+C/V`, but `Ctrl` sits in the far corner. The thumb position next to the space bar — where Mac users expect `Cmd` — is `Alt`, and `Alt+C` does nothing.

A plain Ctrl/Alt swap fixes copy/paste but breaks the system's own shortcuts (`Alt+Tab` recents, `Meta+D` home, and so on all move or stop working). The recommended layout below avoids that.

## Recommended layout: custom

File: [`layout/oppo-pad-mac-layout-custom.kcm`](layout/oppo-pad-mac-layout-custom.kcm)

The trick: the left thumb `Alt` sends **right Ctrl**, and the right corner `Ctrl` sends **left Ctrl**. That makes the thumb modifier uniquely identifiable in the KCM (Key Character Map) file as `rctrl`, so thumb combinations can get their own behaviors without affecting corner-Ctrl combinations. The right thumb `Alt`, the left corner `Ctrl`, and the Search/Meta and AI keys are untouched.

Resulting shortcuts (left thumb `Alt` = the key left of the space bar):

| Shortcut | Action |
|---|---|
| `Alt+C/V/X/Z/A/S/B` | Copy / paste / cut / undo / select all / save / bold (ordinary Ctrl editing shortcuts) |
| `Alt+Tab` | Recent tasks |
| `Alt+D` | Home |
| `Alt+L` | Lock screen |
| `Alt+Backspace` | Back |
| `Alt+F` | Emits `F13` as a sentinel; map it to your file manager with [Key Mapper](https://github.com/keymapperorg/KeyMapper) (Android has no file-manager keycode, so the layout alone cannot open it). Without Key Mapper, keep using `Meta+F`. |
| Corner `Ctrl+S` | Global search |
| `Meta+…` | All original system shortcuts unchanged (`Meta+D` home, `Meta+A` screenshot, `Meta+F` file manager, `Meta+/` shortcut list, etc.) |
| Right `Alt+Tab` | Recent tasks (original) |

Verified on the author's OPPO Pad 4 Pro: thumb copy/paste, `Alt+D` home, and `Alt+Tab` recents after reconnecting the keyboard (see the cache note under Install).

## Other layout variants

| File | Behavior | Trade-off |
|---|---|---|
| [`layout/oppo-pad-mac-layout-custom.kcm`](layout/oppo-pad-mac-layout-custom.kcm) | Recommended layout above | `Alt+F` needs Key Mapper |
| [`layout/oppo-pad-mac-layout-thumb-system.kcm`](layout/oppo-pad-mac-layout-thumb-system.kcm) | Thumb `Alt` also aliases `Q` app drawer, `N` notifications, `B` browser, `E` mail, `S` search | Loses thumb `Ctrl+B` bold, `Ctrl+S` save, etc. |
| [`layout/oppo-pad-mac-layout-left-alt.kcm`](layout/oppo-pad-mac-layout-left-alt.kcm) | Only left thumb `Alt` becomes `Ctrl`; everything else original | `Alt+Tab` recents moves to right `Alt` only |
| [`layout/oppo-pad-mac-layout.kcm`](layout/oppo-pad-mac-layout.kcm) | Full Ctrl/Alt swap on both sides (core change in [`layout/swap-ctrl-alt.kcm`](layout/swap-ctrl-alt.kcm)) | Original system shortcuts largely stop working |

All variants share the same package name, so installing one overwrites the previous and the layout selection is kept.

## How it works

The implementation is a standard Android keyboard-layout package (keyboard layout APK): a receiver answering `QUERY_KEYBOARD_LAYOUTS` plus a `.kcm` layout file. No permissions, no executable logic. Each layout file is the AOSP (Android Open Source Project) English (US) layout plus the remappings described above. KCM `replace` behaviors strip the listed modifier and emit a clean replacement keycode, which is how thumb combinations become `HOME`, `APP_SWITCH`, `POWER`, `BACK`, `SEARCH`, and the `F13` sentinel.

## Install and use

1. First check whether your system already has this switch: search Settings for "Physical keyboard" or "Modifier keys". Some Android 14+ systems (including some ColorOS versions) can swap modifier keys natively — if yours can, use that and skip this package.
2. Otherwise, install the APK built from this project (see "Build it yourself" below; the APK is not distributed with the repo).
3. With the keyboard connected, go to Settings → Physical keyboard → select your keyboard → Keyboard layout, and choose `ExKeyMo Layout`.
4. Verify: select some text, press thumb-position `Alt+C` then `Alt+V`. If it copies and pastes, you're done.

Notes:

- **After overwriting the APK with a newer variant, reconnect the keyboard** (detach and re-attach, or toggle the layout to English (US) and back). The system caches the old layout file; without reconnecting, newly added aliases appear not to work.
- Magnetic (pogo-pin) and Bluetooth connections may be treated as two different keyboards; select the layout for each. If shortcuts stop working after switching connection type, check the layout selection first.
- If `ExKeyMo Layout` doesn't appear in the layout list, your system may discover layout packages differently. Please open an issue with your device and OS version.
- Scancodes are the standard Linux evdev codes (left Ctrl=29, left Alt=56, right Ctrl=97, right Alt=100). If your keyboard uses non-standard codes, edit the `map key` numbers in the layout file and rebuild.
- Rollback: switch the layout back to English (US), or uninstall the APK.

## Build it yourself

Packaging and signing use the open-source [ExKeyMo](https://github.com/ris58h/exkeymo) static builder (Unlicense), which is not vendored in this repo:

```bash
git clone https://github.com/ris58h/exkeymo
# Recommended custom layout (default):
EXKEYMO_DIR=./exkeymo node build/build-apk.mjs
# Output: dist/OPPO-Pad-Mac-Keyboard-Custom.apk

# Any other variant:
EXKEYMO_DIR=./exkeymo node build/build-apk.mjs layout/oppo-pad-mac-layout-left-alt.kcm dist/OPPO-Pad-Mac-Keyboard-LeftAlt-Ctrl.apk
```

The signature is ExKeyMo's generic v1 (JAR) signature with an all-"Unknown" certificate, so Android may show an unknown-source or Play Protect prompt at install time. That's expected; re-sign it yourself if you prefer.

## Scope

- Built for the official OPPO Pad 4 Pro Smart Touch Keyboard; in daily use by the author.
- In principle works for any Android physical keyboard whose bottom row is `Ctrl … Alt | Space | Alt … Ctrl` with standard scancodes.

## License

- This project's own code and docs: MIT, see [LICENSE](LICENSE).
- The `layout/oppo-pad-mac-layout*.kcm` files are derived from AOSP's `english_us.kcm` and retain its Apache License 2.0 header.
- The ExKeyMo build tool is Unlicense and is not included in this repo.
