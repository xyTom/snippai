# Installation

Snippai ships native builds for macOS, Windows, and Linux. All downloads are on the [GitHub releases page](https://github.com/xyTom/snippai/releases/latest).

## macOS

1. Download the ZIP for your Mac:
   - **Apple silicon** (M1 and later): `Snippai-darwin-arm64.zip`
   - **Intel**: the `darwin-x64` ZIP
2. Unzip it and drag **Snippai.app** into your **Applications** folder.
3. Open Snippai from Applications.

::: tip First launch on macOS
Snippai releases are not notarized with Apple. If macOS says the app "cannot be verified", right-click **Snippai.app** and choose **Open**, then confirm. If macOS still refuses to open it, remove the quarantine flag once from Terminal:

```bash
xattr -dr com.apple.quarantine /Applications/Snippai.app
```
:::

When you open Snippai for the first time, a short guide leads you to the **Screen Recording** permission, which captures need. Turn on the switch next to Snippai in System Settings; Snippai then reopens by itself and continues where you were. The **Accessibility** permission is only needed for selected text and automatic scrolling, and is optional.

::: tip After an update
macOS may treat a new version of Snippai as a different app and stop honoring a permission although its switch is on. Snippai then asks you to turn the switch on once more. macOS may also ask for your password when Snippai reads a saved API key for the first time after an update.
:::

## Windows

1. Download the installer: `Snippai-…Setup.exe`.
2. Run it. Snippai installs and starts automatically.

Prefer a portable version? Download the Windows ZIP (`Snippai-win.zip` or `Snippai-win32-x64.zip`), unzip it anywhere, and run `Snippai.exe`.

::: tip SmartScreen
Windows may show a SmartScreen warning for a new download. Click **More info → Run anyway** to continue.
:::

## Linux

Builds are available for **x64** and **arm64**:

- **Debian/Ubuntu**: download the `.deb` and install it:

  ```bash
  sudo apt install ./snippai_<version>_amd64.deb
  ```

- **Fedora/RHEL**: download the `.rpm` and install it:

  ```bash
  sudo dnf install ./Snippai-<version>.x86_64.rpm
  ```

- **Any distribution**: download the Linux ZIP, unzip it, and run the `Snippai` executable inside.

::: warning Wayland sessions
On Wayland desktops (GNOME or KDE Plasma on Wayland), the system may prevent apps from registering global keyboard shortcuts. If the screenshot shortcut does nothing, see [FAQ: shortcuts on Linux](/guide/faq#the-screenshot-shortcut-does-nothing-on-linux).
:::

## Updating

Snippai does not update itself. To update, download the latest release and install it over the existing version — your settings and records are kept.

## Which file do I need?

| System | File |
|--------|------|
| macOS, Apple silicon | `Snippai-darwin-arm64.zip` |
| macOS, Intel | `Snippai-darwin-x64…zip` |
| Windows 10/11 | `Snippai-…Setup.exe` (installer) or `Snippai-win.zip` (portable) |
| Debian/Ubuntu | `snippai_<version>_amd64.deb` / `…arm64.deb` |
| Fedora/RHEL | `Snippai-<version>.x86_64.rpm` / `…arm64.rpm` |
| Other Linux | `Snippai-linux-x64.zip` / `Snippai-linux-arm64.zip` |

## Next steps

- [Getting Started](/guide/getting-started) — take your first snip
- [Settings](/guide/settings) — set up shortcuts and language
