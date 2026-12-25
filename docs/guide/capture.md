# Screenshots and Text Actions

Snippai can analyze a screenshot or work directly with text you provide. This page covers both workflows and how to use their results.

## Keyboard shortcuts

Snippai registers global shortcuts, so they work from any app:

| Action | Default shortcut |
|--------|------------------|
| Area screenshot | **Ctrl/⌘ + Shift + A** |
| Fullscreen screenshot | **Ctrl/⌘ + Shift + F** |
| Selected text action | **Ctrl/⌘ + Shift + Space** |
| Pin current screenshot to screen | **Ctrl/⌘ + Shift + P** |
| Hide/show all sticky notes | **Ctrl/⌘ + Shift + H** |

Every shortcut can be changed or disabled in **Settings → Shortcuts**. Use **Ctrl** on Windows and Linux, **⌘** on macOS.

Inside the Snippai main window, **Ctrl/⌘ + V** pastes whatever is on the clipboard: text starts a [text action](#clipboard-text), and an image is analyzed just like a dropped one. You can also drag an image file onto the window.

## Text Quick Actions

For text you can already select, you can skip taking a screenshot:

1. Select text in any app and press **Ctrl/⌘ + Shift + Space**. A small **Reading selection…** pill appears next to the pointer.
2. The text opens in the same floating result card used for screenshots, and Snippai runs your last-used text action right away — **Translate** the first time. Choose another action from the chips at the top of the card: **Translate**, **Rewrite**, **Explain**, **Solve**, **Code**, **Calendar**, **Auto**, or any custom action that applies to text.
3. Use the result:
   - For **Translate** and **Rewrite**, the main button is **Replace selection** (or press **Enter**). Snippai pastes the result over the text you selected. It only does this while the app you selected the text in, or Snippai itself, is still in front; otherwise it copies the result so you can paste it yourself.
   - For the other actions, the main button is **Copy** (or press **Enter**).
   - **Ctrl/⌘ + C** always copies without replacing anything. **Esc** closes the card.

Rewrite improves the wording while keeping the meaning and the original language; Explain helps you understand the text. To translate into another language, click the **Translate to …** chip in the result (see [Answer language](/guide/recognition-modes#answer-language)).

The text is sent to your selected AI provider and model as soon as an action runs. Snippai reads text only when you press the shortcut or paste. It never watches your selection or clipboard in the background.

If the selection can't be read, the card explains why and offers **Use clipboard text**: copy the text yourself, then click it.

When **Show Results Next to the Capture** is turned off, and on Wayland, text actions open in the main window instead of the floating card.

### Clipboard text

To work with text you have already copied, press **Ctrl/⌘ + V** in the Snippai main window, or choose **Quick Action on Clipboard Text** from the tray menu. In the main window, a text session shows your source text in a card above the text actions and the result. Click **Edit** to change the text, then **Run** (or press **Ctrl/⌘ + Enter**) to run the action again.

### Platform notes

Reading the selected text depends on your system and the app holding the selection:

- **macOS**: allow Snippai in **System Settings → Privacy & Security → Accessibility**. It's needed both to read the selection and to replace it. If macOS asks to let Snippai control **System Events**, allow that under **Automation** too.
- **Windows**: keep the app containing the selection in front. Some apps, including windows running as administrator, may refuse to let Snippai copy or replace the selection.
- **Linux (X11)**: Snippai reads the selected text directly, without copying it, so your clipboard is left untouched. `xdotool` must be installed.
- **Linux (Wayland)**: selected text can't be read. Copy the text and press **Ctrl/⌘ + V** in the Snippai window instead.

## Area screenshot

Press the area screenshot shortcut, then drag to select the part of the screen you want. White corner brackets mark the selection; drag a corner or an edge to resize it, or drag inside it to move it.

Confirm the selection and the screenshot appears where you selected, without switching away from the app you were in. You can drag the screenshot to move it. While Snippai analyzes it, soft colored light flickers around its edges. The result card appears beside the image where space permits; near screen edges or for large captures, it overlays the image so it stays visible:

- Switch **recognition modes** from the row at the top of the card. After an **Auto** run, a dot marks the modes Auto already produced a result for, so switching to them is instant.
- **Copy** the result with the button, **Enter**, or **Ctrl/⌘ + C**. The card then closes on its own.
- **Retry** to analyze again, or **Pin to screen** to keep this same screenshot visible on top. Pinning does not open a separate sticky-note window; use **Unpin** to restore normal dismissal.
- Press **Esc** or click **Close** to dismiss the capture. By default, clicking outside both the screenshot and result card also dismisses an unpinned capture; turn off **Settings → General → Close on Outside Click** to keep it visible.
- **Open in Snippai** brings up the main window. Closing or copying from the floating result keeps Snippai in the background.

Long screenshots, the system snipping tool, and Wayland sessions always open the result in the main window. To always use the main window, turn off **Settings → General → Show Results Next to the Capture**.

Snippai's own capture overlay is used by default: drag to select, then use the toolbar to annotate, take a long screenshot, or confirm. On macOS you can switch to the **system snipping tool** in **Settings → General → Use System Screenshot Tool**. Windows always uses Snippai's overlay; it never reads the clipboard looking for a system screenshot.

The confirm button has a small menu next to it: **Capture and recognize** or **Capture only**. Capture only copies the screenshot to the clipboard and sends nothing to the AI. When **Save Screenshot History** is on, the screenshot is also kept in your local history as not recognized. **Enter** runs the default and **Ctrl/⌘ + Enter** the other one; pick the default in **Settings → General → Default Confirm Action**.

## Share a region with an MCP client

When a connected MCP client calls `capture_region`, a small panel shows the client name you assigned in Settings. Nothing has been captured yet. Switch to your target app, choose its display in the panel, then click **Select an area for…**. If the panel shows a temporary shortcut (⌘/Ctrl + Alt + Shift + 9), it works without leaving the target app. With **Auto**, the shortcut uses the display under the pointer at the time you press it; the button uses the panel’s display. An explicit display selection overrides both. Ordinary screenshot shortcuts never share a screenshot with the client.

Drag on the frozen preview and choose **Share selection**. Only that crop is returned; it is not sent for recognition, stored in history, or copied to the clipboard. Esc or **Cancel** discards it. The whole request expires after two minutes. Other region requests get `busy` rather than waiting in a queue.

## Long screenshot

To capture a page that is taller or wider than the screen, select the area you want, then click the **Long screenshot** button in the toolbar. Snippai captures frames as the page scrolls and stitches them into one long image. You can scroll down, up, right or left, and go back and forth along the way; a single capture follows one axis, so it is either a tall image or a wide one.

Once you have made the selection, a small floating bar appears. It shows what the capture is doing and how large the image is so far, and has four direction arrows, **Auto-scroll**, **Done** and **Cancel**:

1. Scroll the page yourself, or pick a direction with the arrows and press **Auto-scroll** to let Snippai scroll it for you. Once the capture has started moving along one axis, the arrows for the other axis are disabled.
2. While Snippai is scrolling, the same button becomes **Pause** — press it, or simply move the mouse, to take over by hand, and **Resume** to hand the scrolling back.
3. Press **Enter** (or **Done**) when you reach the end, or **Esc** (or **Cancel**) to discard the capture. Auto-scroll also finishes on its own when the page stops moving.

Auto-scroll keeps your mouse out of it whenever it can: for most windows the scrolling is sent to the window under your selection, so the pointer can stay wherever you left it — even over another app. A few applications only react to a real pointer; for those Snippai moves the mouse into the selection once and leaves it there for the rest of the capture. It is never nudged step by step and never moved back behind your back, and you stay in charge throughout: **move the mouse and auto-scroll pauses right away**, then press **Resume** to hand the scrolling back. If an application ignores everything Snippai sends it, the capture simply stays manual and Snippai tells you so once — scroll the page yourself and everything else works as usual.

The bar warns you while there is still time to do something about it: when the page moved too far between two frames to be joined (scroll back a little), and when the image has reached its size limit (press **Done**). After the capture, Snippai says so if the result is not the whole page — nothing scrolled and you got the selection as it was, some stretches could not be joined, or the size limit cut the image short. A failed capture clears the previous result and a cancelled one says so, so an old image is never mistaken for the new one.

Two settings under **Settings → General** control the automatic scrolling:

- **Start Auto Scroll After Selection** — off by default. Turn it on to skip the button and have Snippai start scrolling as soon as you finish the selection.
- **Auto Scroll Speed** — **Slow**, **Normal** (default) or **Fast**. Pick a slower speed for pages that load more content as you scroll.

Platform notes:

- **macOS**: automatic scrolling needs the **Accessibility** permission (System Settings → Privacy & Security → Accessibility). It is only needed for auto-scroll — scrolling the page yourself always works. If you ask for auto-scroll without the permission, Snippai keeps the capture manual and offers to open the permission dialog once the image is delivered.
- **Windows**: no extra permission is needed; if the target window cannot be driven, scroll it yourself.
- **Linux**: automatic scrolling is not available — long screenshots are captured while you scroll the page yourself, so the floating bar has no **Auto-scroll** button. The floating controls also cannot be shown when the selection covers the whole screen, so use **Enter** and **Esc** in that case.

Very tall captures (more than 8000 px on a side, or over 20 MiB) are kept as images but skip automatic AI analysis; press **Retry** to analyze them anyway.

## Fullscreen screenshot

Press the fullscreen shortcut to capture the entire screen in one keystroke — no selection step. With floating results enabled, the actions appear over the screenshot so they remain visible. Drag, pin and close work the same way as for a region capture.

## Other ways to add an image

- **Drag and drop** — drop an image file (PNG, JPG, GIF, or WebP) anywhere on the Snippai window. Drop several at once and they are recognized in the background into the [history](#history), with a progress bar to pause, cancel, or retry failed ones; this needs **Save Screenshot History**.
- **Paste** — copy an image, then press **Ctrl/⌘ + V** in the Snippai window.
- **Open with Snippai** — open an image file with Snippai from your file manager.

## Pin to screen (sticky notes)

In the floating result, click **Pin to screen** or press **Ctrl/⌘ + Shift + P** to keep the current screenshot on top, in the same movable window. Outside clicks leave pinned captures visible, and further captures keep earlier pins. From the main window, click **Pin to screen** to create a sticky note. Useful for keeping a reference visible while you work — an error message, a design, a number you're copying from.

- Pin as many screenshots as you like.
- Press **Ctrl/⌘ + Shift + H** to hide all pinned screenshots and sticky notes at once, and again to bring them back.

## Clipboard

By default, every screenshot is **copied to the clipboard** as soon as you take it, so you can paste it straight into a chat or document. If you also want the recognition result copied automatically when analysis finishes, enable **Auto Copy Result** in Settings.

## History

Snippai can keep a local history of your screenshots. Open **History** from the main window to view, restore, copy, or delete past snips.

- Up to 2000 entries are kept; the oldest are removed first.
- Captures that were not analyzed are kept as **Not recognized**. Click **Recognize** on one, or **Recognize all unrecognized**.

- History is **off by default**. Turn on **Save Screenshot History** in Settings to enable it.
- History is stored **only on your device**. It is never uploaded.

## Related

- [Recognition Modes](/guide/recognition-modes) — what Snippai can do with a capture
- [Settings](/guide/settings) — change shortcuts and capture behavior
- [FAQ](/guide/faq) — shortcut conflicts and platform-specific notes
