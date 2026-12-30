# Captures and Text

Snippai can recognize screen captures and process selected text. This page describes both, and how to use the results.

## Keyboard shortcuts

Snippai registers global shortcuts, so they work from any app:

| Action | Default shortcut |
|--------|------------------|
| Capture an area | **Ctrl/⌘ + Shift + A** |
| Capture the whole screen | **Ctrl/⌘ + Shift + F** |
| Process selected text | **Ctrl/⌘ + Shift + Space** |
| Pin the current capture | **Ctrl/⌘ + Shift + P** |
| Hide or show pinned captures | **Ctrl/⌘ + Shift + H** |

Every shortcut can be changed or disabled in **Settings → Shortcuts**. An [app](/guide/recognition-modes#manage-your-apps) can also have its own shortcut, which captures an area and processes it with that app. Use **Ctrl** on Windows and Linux, **⌘** on macOS.

Inside the Snippai main window, **Ctrl/⌘ + V** pastes whatever is on the clipboard: text is handled like [selected text](#clipboard-text), and an image is recognized just like a dropped one. You can also drag an image file onto the window.

## Process selected text

If the text can be selected, no capture is needed:

1. Select text in any app and press **Ctrl/⌘ + Shift + Space**.
2. A result card opens next to the text, and Snippai immediately runs the app you used last, or **Translate** the first time. At the top of the card, you can switch to any other app that supports text, such as **Rewrite**, **Answer**, or an app you created.
3. Use the result:
   - For **Translate** and **Rewrite**, the main button is **Replace selection**, or press **Enter**. This works while the app you selected the text in, or Snippai itself, is still in front. Otherwise the result is copied, and you can paste it yourself.
   - To make the translation or rewrite shorter, more formal or different in another way, enter your request in **Describe your changes…**.
   - For other apps, the main button is **Copy**.
   - **Ctrl/⌘ + C** always copies without replacing anything. **Esc** closes the card.

Choose the language to translate into above the result. Rewrite keeps the language of the original.

The text is sent to the AI provider and model you chose. Snippai reads text only when you press the shortcut or paste. It never looks at your selection or clipboard in the background.

If the selection can't be read, the card explains why and offers **Use clipboard text**: copy the text yourself, then click it.

When **Show the result beside the capture** is turned off, and on Wayland, text opens in the main window.

### Clipboard text

To work on text you have already copied, press **Ctrl/⌘ + V** in the Snippai main window, or choose **Quick Action on Clipboard Text** from the tray menu. The main window shows your text and the result side by side. Click **Edit** to change the text, then **Run** (or press **Ctrl/⌘ + Enter**).

### Platform notes

Reading the selected text depends on your system and the app holding the selection:

- **macOS**: turn on **Accessibility** in Snippai under **Settings → Permissions**, or in the first-run guide. It's needed both to read the selection and to replace it. If macOS asks to let Snippai control **System Events**, allow that under **Automation** too.
- **Windows**: keep the app containing the selection in front. Some apps, including windows running as administrator, may refuse to let Snippai copy or replace the selection.
- **Linux (X11)**: Snippai reads the selected text directly, without copying it, so your clipboard is left untouched. `xdotool` must be installed.
- **Linux (Wayland)**: selected text can't be read. Copy the text and press **Ctrl/⌘ + V** in the Snippai window instead.

## Capture an area

Press the capture shortcut, then drag over the part of the screen you want, or click a window to select all of it. The window under the pointer is highlighted; a double-click captures it at once. Corner marks show the selection; drag a corner or an edge to resize it, or drag inside it to move it.

The toolbar below the selection has three groups. Point at a button to see what it does.

- **Mark the capture**: shapes, arrows and lines, brush and highlighter, text, numbered steps, and mosaic. A small triangle in the corner of a button means that there is another tool behind it. Click the button, then choose the tool at the start of its options: the ellipse is with the rectangle, the straight line with the arrow, the highlighter with the brush, and the **Spotlight**, which dims everything except the area you drag over, with the mosaic.
- **Capture in another way**: a [long screenshot](#long-screenshot) or a [screen recording](#screen-recording). Apps that can be used during a capture, such as **QR Code**, have a button here as well.
- **Keep the capture**: [pin it to the screen](#pin-to-screen) or save it. **More** has the other choices, such as **Edit**.

Click **Recognize** or press **Enter** to confirm.

To cover private information before you recognize or copy the picture, choose **Mosaic** and click **Hide private info**; see [Hide private information](#hide-private-information).

If you only want the picture, choose **Capture only** from the **More** menu or press **Ctrl/⌘ + Enter**. The picture is copied to the clipboard and nothing is sent to the AI. With **Keep records** on, it also stays in your records as not recognized. To make **Capture only** the default, see **Settings → General → When you confirm a capture**.

To crop or mark the picture first, choose **Edit** from the **More** menu. It opens in the [image editor](#edit-a-capture), and nothing is sent to the AI.

After you confirm, the capture stays where you selected it, and you never leave the app you were in. While it is being recognized, colored light moves around the capture and **Recognizing…** shows below it. The result card then opens in that place. Where there is no room next to the capture, the card lies on top of it.

- Switch [apps](/guide/recognition-modes) at the top of the card. An app that already has a result shows it at once.
- Press **Enter** for the main button at the bottom left, such as **Copy table**. After copying, a card that is not pinned closes by itself.
- Drag the capture to move it.
- Click the **pin** to keep the capture and its result on top.
- Press **Esc** or click **×** to close it. A pinned capture closes with **Esc** only after you click on it, so that one alone closes and the others stay.

If you click anywhere else during recognition, the capture closes and recognition continues in the background. When the result is ready, a notification appears in the corner of the screen; click **View** to open it. To keep captures open when you click elsewhere, turn off **Settings → General → Close when clicking outside**.

You can also click the window icon next to **Recognizing…** and choose **Continue in Snippai**: the capture moves to the main window and is removed from the screen.

Long screenshots, the system screenshot tool and Wayland sessions always show the result in the main window. To always use the main window, turn off **Settings → General → Show the result beside the capture**.

On macOS you can switch to the system's own tool with **Settings → General → Use system screenshot tool**. Windows and Linux always use Snippai's overlay.

Platform notes:

- **Linux (X11)**: a click on a window does not include a title bar drawn by the system.
- **Linux (Wayland)**: the system does not tell where windows are. Drag over the area instead.

## Hide private information

Snippai can find phone numbers, email addresses, ID and bank card numbers, IP addresses, API keys and labeled passwords in a capture and cover them with a mosaic. The image is read on your computer and is not uploaded.

- **During a capture** — choose **Mosaic** in the toolbar, then click **Hide private info**.
- **After a capture** — choose **Mosaic** in the [image editor](#edit-a-capture), then click **Hide private info**. Next to the button you see how many places were covered, or that nothing was found.
- **Before every capture is sent** — turn on **Settings → General → Hide private info before sending**. Private information is then covered before a capture goes to AI or to an app that uses the network, which takes a few seconds each time. A capture that could not be checked is not sent. The picture you copy or save is not changed.

Something can be missed, especially handwriting and very small or slanted text. Check the picture yourself before you send anything important.

## Screen recording

1. Press the capture shortcut, select an area or click a window, then click **Record screen** in the toolbar.
2. A control bar appears next to the area. To record sound, click the **microphone** icon. Then click **Start recording**.
3. While recording, you can pause, resume, and turn the microphone on or off. Click **Finish** to end.

Recordings are saved as MP4 files in a **Snippai** folder inside your Videos folder (Movies on macOS). They are written to disk while you record, so long recordings do not take up much memory. When it is finished, you can play the recording, show it in its folder, or delete it.

To turn it into a GIF, click **Convert to GIF**. The GIF is saved next to the recording. Recordings of up to 60 seconds are supported. The button comes from the built-in **GIF** app and is not shown when that app is turned off.

- The microphone can be recorded, but not the sound your computer plays.
- Private information is not covered in recordings. Check the video before you share it.
- Recordings are not sent anywhere by themselves and are not kept in your [records](#records). An [app](/guide/recognition-modes) can only read a recording you use it on.
- **macOS**: the system asks for permission when you use the microphone.
- **Linux (X11)**: when the area fills the whole screen, the control bar is visible in the video.
- **Linux (Wayland)**: recording is not supported, and the toolbar does not show the button.

## Share a region with an MCP client

With **Allow other agents to capture the screen** on in [**Settings → Advanced**](/guide/settings#advanced), the clients you add there can use Snippai. Each client has its own token. A client can:

- **Capture the whole screen under the pointer** (`capture_screen`), or have it recognized by your selected model (`recognize`). It can do this **at any time and without asking you**; a notification with the client’s name appears each time. Add only clients you trust.
- **Ask you to select an area** (`capture_region`), as described below. You decide what is shared.
- **Run the apps you made available**: on the page of an [app](/guide/recognition-modes#when-an-app-is-done) that supports it, turn on **Available to other AI tools**. The client sends the content or names a record; it cannot name a file on your computer. The result goes back to the client.

When a connected MCP client calls `capture_region`, a small panel shows the client name you assigned in Settings. Nothing has been captured yet. Switch to your target app, choose its display in the panel, then click **Select an area for…**. If the panel shows a temporary shortcut (⌘/Ctrl + Alt + Shift + 9), it works without leaving the target app. With **Auto**, the shortcut uses the display under the pointer at the time you press it; the button uses the panel’s display. An explicit display selection overrides both. Ordinary screenshot shortcuts never share a screenshot with the client.

Drag on the frozen preview and choose **Share selection**. Only that crop is returned; it is not sent for recognition, kept in your records, or copied to the clipboard. With **Hide private info before sending** on, [private information](#hide-private-information) is covered first, and a crop that could not be checked is not sent. Esc or **Cancel** discards it. The whole request expires after two minutes. Other region requests get `busy` rather than waiting in a queue.

## Long screenshot

To capture a page that is taller or wider than the screen, select the area you want, then click the **Long screenshot** button in the toolbar. Snippai captures frames as the page scrolls and stitches them into one long image. You can scroll down, up, right or left, and go back and forth along the way; a single capture follows one axis, so it is either a tall image or a wide one.

Once you have made the selection, a control bar appears next to it. It shows what the capture is doing and how large the image is so far, and has four direction arrows, **Auto-scroll**, a pencil (**Edit**), **Done** and **Cancel**:

1. Scroll the page yourself, or pick a direction with the arrows and press **Auto-scroll** to let Snippai scroll it for you. Once the capture has started moving along one axis, the arrows for the other axis are disabled.
2. While Snippai is scrolling, the same button becomes **Pause** — press it, or simply move the mouse, to take over by hand, and **Resume** to hand the scrolling back.
3. Press **Enter** (or **Done**) when you reach the end, or **Esc** (or **Cancel**) to discard the capture. Auto-scroll also finishes on its own when the page stops moving.
4. To crop or mark the long screenshot first, click the **pencil** instead of **Done**. The finished image opens in the [image editor](#edit-a-capture), and nothing is sent to the AI.

Auto-scroll usually doesn't use your mouse: for most windows, scrolling is sent directly to the window under the selection, so the pointer can stay anywhere, including over another app. A few applications only respond to a real pointer. In that case, Snippai moves the pointer into the selection once and keeps it there for the rest of the capture. In either case, **moving the mouse pauses auto-scroll immediately**; press **Resume** to continue. If an application doesn't respond to scrolling, the capture stays in manual mode and Snippai notifies you once. Scroll the page manually; all other features are unaffected.

The control bar alerts you when the page has moved too far between two frames to be joined (scroll back), and when the image has reached its size limit (press **Done**). After the capture, Snippai explains why if the result is not the whole page: the page did not scroll and only the visible area was captured, some sections could not be joined, or the image was cut off at the size limit. A failed capture clears the previous result, and a cancelled capture shows a message, so that earlier images are not mistaken for new ones.

Two settings under **Settings → General** control the automatic scrolling:

- **Start scrolling automatically** — off by default. When turned on, scrolling starts as soon as you finish the selection, without clicking the button.
- **Scroll speed** — **Slow**, **Normal** (default) or **Fast**. Pick a slower speed for pages that load more content as you scroll.

Platform notes:

- **macOS**: automatic scrolling needs the **Accessibility** permission (**Settings → Permissions** in Snippai). Scrolling the page yourself always works without it. If you ask for auto-scroll without the permission, Snippai keeps the capture manual and offers to turn the permission on once the image is delivered.
- **Windows**: no extra permission is needed; if the target window cannot be driven, scroll it yourself.
- **Linux**: automatic scrolling is not available — long screenshots are captured while you scroll the page yourself, so the floating bar has no **Auto-scroll** button. The bar also stays hidden when there is not enough room around the selection. Press **Enter** to finish or **Esc** to cancel in that case.

Very tall captures (more than 8000 px on a side, or over 20 MiB) are kept as images but skip automatic AI analysis; press **Retry** to analyze them anyway.

To crop a long screenshot, remove parts of it or cover something up, [edit it](#edit-a-capture): click the pencil on the control bar to finish, or the one above the image once it is in the main window.

## Capture the whole screen

Press the fullscreen shortcut to capture the entire screen in one keystroke — no selection step. With **Show the result beside the capture** on, the result card lies on top of the capture. Moving, pinning and closing work the same way as for an area.

## Edit a capture

Any capture can be edited afterwards, a long screenshot included. Click the **pencil** (**Edit capture**) above the capture in the main window, on a result card, or on a pinned capture. The capture opens in a window of its own, where you can scroll and zoom.

- **Crop** — drag over the area to keep, then drag its corners and edges to adjust it. **Whole image** brings back what was cropped.
- **Cut out a section** — drag up or down over a section you don't need, then click **Cut out** or press **Enter**. The parts above and below are joined. Drag to the edge of the window to scroll on. In a wide long screenshot, columns can't be removed.
- **Rectangle, Ellipse, Line, Arrow, Brush, Text** — mark something, and choose the style, size and color above the image. A rectangle can be filled, a line dashed or wavy, an arrow curved, and a text outlined or boxed. With **Select**, click a mark to move, change or delete it; double-click a text to edit it.
- **Polyline** — click to add corners, then double-click or press **Enter** to finish. It can end in an arrow.
- **Highlighter** — draws over text without hiding it.
- **Counter** — each click places the next number. If you delete a number, the ones after it are renumbered.
- **Spotlight** — drag over what should stay bright. The rest of the image is dimmed.
- **Magnifier** — drag from the detail you want to enlarge to where it should be shown, or click to enlarge what is under the pointer.
- **Mosaic** — covers what you drag over, in pixels or as a blur. The copied or saved image no longer contains what was underneath. **Hide private info** finds and [covers private information](#hide-private-information) for you. Always check the result, as something can be missed; to remove a mosaic, choose **Select**, click it and press **Delete**.
- **Watermark** — repeats a text across the whole image. Snippai remembers the text for the next time.

When you are done, copy the image, save it as a PNG file, pin it to the screen, or click **Recognize** to open it in Snippai as a new capture. Nothing is sent to the AI until you click **Recognize**. The original capture never changes. If you close the window with changes you haven't used yet, Snippai asks first.

| Action | Shortcut |
|--------|----------|
| Undo, redo | **Ctrl/⌘ + Z**, **Ctrl/⌘ + Shift + Z** |
| Copy, save | **Ctrl/⌘ + C**, **Ctrl/⌘ + S** |
| Recognize | **Ctrl/⌘ + Enter** |
| Zoom in, zoom out | **Ctrl/⌘ + +**, **Ctrl/⌘ + -**, or **Ctrl/⌘** and the scroll wheel |
| Fit to the window or actual size | **Ctrl/⌘ + 0** |
| Delete the selected mark | **Delete** |

If Snippai says that the image is too large to export, crop it or cut out a section first.

## Frame

A screenshot you copy or save gets a frame with the Snippai mark, in one of three styles: **Viewfinder**, **Film** or **Strip**. This applies to the image that is [copied automatically](#clipboard) after each capture, to **Capture only** and **Save** on the capture toolbar, to copying and saving in the [image editor](#edit-a-capture), and to **Copy screenshot** in your records. Copying and saving can each be turned off in [**Settings → Frame**](/guide/settings#frame).

A card in the corner of the screen shows the result for a few seconds, and longer the first time. If the result of the capture is open, the card waits until you close it. For automatic copies, it appears only if you have not seen it since Snippai started.

- Choose another style. It is used for this picture and for the next ones.
- Click **Remove frame** to get the original picture back, this time only.
- Click **Change in Settings** to open [**Settings → Frame**](/guide/settings#frame), where you can choose the default style or turn the frame off.

The frame is placed around the picture and covers none of it. Recognition, records and pinned captures always use the original picture, and very small pictures get no frame.

## Other ways to add an image

- **Drag and drop** — drop an image file (PNG, JPG, GIF, or WebP) anywhere on the Snippai window. Drop several at once and they are recognized one after another in the background and the results go to your [records](#records). You can pause, cancel, or retry failed ones; this needs **Keep records**. For videos and other files, you choose an [app](/guide/recognition-modes#start-an-app).
- **Paste** — copy an image, then press **Ctrl/⌘ + V** in the Snippai window.
- **Open with Snippai** — open an image file with Snippai from your file manager.

## Pin to screen

Click the **pin** on a result card, or press **Ctrl/⌘ + Shift + P**, to keep the capture and its result on top of other windows. Clicking elsewhere doesn't close it, and new captures don't affect it. Use it to refer to an error message, a design, or figures while you work.

- During a capture, click the **pin** in the toolbar to keep the picture alone, without recognizing it. It stays right where you captured it.
- In the main window, you can also choose **Pin to screen** for the capture in a record.
- There is no limit to the number of pinned captures.
- Press **Ctrl/⌘ + Shift + H** to hide all pinned captures, and press it again to show them.

## Clipboard

By default, every capture is copied to the clipboard as soon as you take it, so you can paste it straight into a chat or document. This copy has a [frame](#frame), which you can turn off in **Settings → Frame**. To copy the result instead, or nothing at all, see **Settings → General → Copy automatically**.

## Records

Snippai can keep captures, the texts you process, and their results on your device. The **Records** page in the main window has the list on the left, and the capture or text you select with its result next to it. You can search, ask follow-up questions, switch apps, copy, or delete.

Below the title, narrow the list down to one app or to a time, such as today or the last 7 days. A record keeps the latest result of every app you run on it, shows the icons of these apps, and is listed under each of them. Right-click a record to copy its result, its screenshot or its original text, to use an app on it, or to delete it. You can **undo** a deletion for 8 seconds; after that, the record and its image are removed from your device. To delete several records or use an app on them, click **Select several** or hold **Ctrl/⌘** and click them.

- Records are **off by default**. Turn on **Keep records** in **Settings → General**, or click **Keep records** on the **Records** page.
- Records are stored **only on your device** and are not uploaded. An [app you install](/guide/recognition-modes#permissions) can only read them all if you allow it.
- Up to 2000 are kept; the oldest are removed first.
- A text is kept once it has a result. Searching the records also finds the original text.
- Captures that were never recognized are marked **Not recognized**. Recognize them one by one, or click **Recognize all**.

### Arrange the window

- Drag the right edge of the sidebar or of the records to make them wider or narrower. Double-click the edge, or drag it all the way to the left, to put the column away. **Ctrl/⌘ + B** puts the sidebar away and brings it back.
- A capture is shown as large as the window allows. In a wide window, the result is next to it instead of below. Drag the handle between them to give the capture more or less room, and double-click the handle to reset it.
- Click a capture that is reduced in size to see it at its actual size, and click again to fit it to the window.

## Related

- [Apps](/guide/recognition-modes) — what Snippai can do with a capture
- [Settings](/guide/settings) — change shortcuts and capture behavior
- [FAQ](/guide/faq) — shortcut conflicts and platform-specific notes
