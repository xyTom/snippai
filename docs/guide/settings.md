# Settings

Click **Settings** in the sidebar of the main window. Its parts are **General**, **Appearance**, **Frame**, **Shortcuts**, **Models**, **Advanced**, and **About**, and on macOS also **Permissions**. Changes take effect immediately and don't need to be saved.

[Apps](/guide/recognition-modes) are managed on a separate page. Click **Apps** in the sidebar to open it.

## General

| Setting | What it does | Default |
|---------|--------------|---------|
| **When you confirm a capture** | The action performed by the confirm button, **Enter** and a double-click: capture and recognize, or capture only. **Ctrl/⌘ + Enter** performs the other action | Capture and recognize |
| **Hide Snippai while capturing** | Hides the main window while you capture. When turned off, the window stays where it is and can be captured, for example to share the interface or ask for help | On |
| **Use system screenshot tool** | Uses the macOS screenshot interface instead of Snippai's overlay. Long screenshots require Snippai's overlay | Off (macOS only) |
| **Start scrolling automatically** | Starts scrolling as soon as the area for a long screenshot is selected, without clicking **Auto-scroll** | Off |
| **Scroll speed** | How fast a long screenshot scrolls: slow, normal or fast | Normal |
| **Show the result beside the capture** | Shows the result on the screen, next to the capture. When turned off, results open in the main window | On |
| **Close when clicking outside** | Closes the capture and its result when you click anywhere else. Pinned captures are not affected | On |
| **Copy automatically** | The content copied to the clipboard automatically: off, the capture, or the result | The capture |
| **Keep records** | Keeps captures, texts and results in your [records](/guide/capture#records) on this device | Off |
| **Delete all records** | Deletes every capture, text and result on this device | |
| **Hide private info before sending** | [Covers private information](/guide/capture#hide-private-information) before a capture is sent to AI or to an app that uses the network. Works on your computer; something can be missed | Off |
| **Interface language** | English, Español, 日本語, 한국어, 中文（简体）, 中文（繁體） | System |
| **AI answer language** | The language of answers, explanations and translations unless you choose another; see [Answer language](/guide/recognition-modes#answer-language) | Same as the interface language |
| **Open at login** | Starts Snippai in the background when you log in, so shortcuts are always available | Chosen at the end of the first-run guide |
| **Update apps automatically** | Installs new versions from the [app market](/guide/recognition-modes#app-market) when they ask for no new permissions | On |
| **Hide Snippai from screen recordings** | Excludes Snippai's windows from recordings and screenshots made by other apps | Off |

## Appearance

- **Theme**: **Light**, **Dark**, or **System**.
- **Accent color**: the color of the corners around a capture, of pins and of highlights. It is yellow by default. Pick one of the presets, or use **Custom color** to choose any color or enter its code.
- **Reduce motion**: captures and cards appear without movement, and the light around a capture remains still, which reduces system resource usage. Off by default. If the equivalent system setting is turned on, Snippai follows it.

The accent color is used in the main window, in the results on your screen and while you select an area.

## Frame

The [frame](/guide/capture#frame) around screenshots you copy or save: **Viewfinder** (the default), **Film**, **Strip**, or **None** to turn it off. The picture at the top shows how it looks with your choices.

| Add the frame to | What it is | Default |
|------------------|------------|---------|
| **Copied screenshots** | Every screenshot that is copied, the automatic copy after each capture included | On |
| **Saved screenshots** | Every screenshot you save as a file | On |

| Shown on the frame | What it is | Default |
|--------------------|------------|---------|
| **Date**, **Time** | When the capture was taken | Date on, time off |
| **Image size** | The width and height of the picture in pixels | On |
| **App name** | The app you captured. Left out when the selection covers several windows | Off |
| **Window title** | The title of that window. It may contain the name of a file or a web page, also when you did not select that part | Off |
| **AI caption** | A short line your model writes for each picture. The screenshot is sent to the model you use every time one is copied, automatically or by you, or saved with a frame. The automatic copy when you choose **Edit** gets no caption and is not sent | Off |

On Linux, the app name and the window title are read only for the active window, and require X11 and `xdotool`. When something doesn't fit or isn't known, it is left out.

## Shortcuts

Every global shortcut can be changed, restored to its default or turned off: capture an area, capture the whole screen, process selected text, pin the current capture, and hide or show pinned captures.

To change one, click it and press the new keys. They must include at least one modifier (**Ctrl**, **Alt**, **Shift**, or **⌘**). Snippai tells you when the keys are already used for something else in Snippai or belong to the system.

You can also assign a shortcut to an individual app on the [Apps](/guide/recognition-modes#manage-your-apps) page.

In the Snippai main window, **Ctrl/⌘ + V** processes the text or image on the clipboard. This is not a global shortcut, so it doesn't affect pasting in other apps.

## Models

Connect the AI models Snippai uses: sign in with ChatGPT or OpenRouter, add an API key, or run a model on your computer. See [Connect a Model](/guide/ai-providers).

**Model for creating apps** sets another model for [creating apps with AI](/guide/make-apps#create-with-ai) than for recognition. Creating an app involves writing code, so a more capable model is recommended.

New API keys and your ChatGPT sign-in are encrypted and kept on your device when your system's secure storage is available. When it is not, they last only for the current session and you enter the key or sign in again after a restart; Snippai says so on the page.

Keys saved by older versions stay where they are until they can be moved to secure storage. Until then, changes to other settings are not written to the settings file either.

## Permissions

Only on macOS. Shows whether Snippai may use each of the two permissions, and leads to the switch in System Settings for one that is missing:

- **Screen capture** — needed for every capture. The screen is read only when you capture.
- **Accessibility** — needed to process selected text and to scroll automatically in long screenshots.

## Content privacy

Your capture or source text is sent to the AI provider you choose to produce a result, and to write a caption when **AI caption** is on in [Frame](#frame). With **Hide private info before sending** on, private information in a capture is covered first. [Apps that work on your computer](/guide/recognition-modes#without-a-model) and [screen recordings](/guide/capture#screen-recording) send nothing. An app you install has to [ask you](/guide/recognition-modes#permissions) before it connects to the internet. To look for new versions of apps, Snippai downloads the list of the whole market and sends nothing about you or the apps you have. Usage statistics do not include captures, source text or results. These areas are also masked in error-reporting session replay.

## Advanced

| Setting | What it does | Default |
|---------|--------------|---------|
| **Simultaneous recognitions** | The maximum number of captures recognized at the same time (1–5) | 2 |
| **Allow other agents to capture the screen** | Turns on the [MCP server](/guide/capture#share-a-region-with-an-mcp-client) for AI agents on this computer. The clients you add can capture the whole screen without asking you, and run the [apps you made available](/guide/recognition-modes#when-an-app-is-done) to them | Off |
| **Developer mode** | For people who [write apps](/guide/develop-apps#try-it-while-you-write-it): load an app from a folder, have it reload when its files change, and see its log | Off |

## About

Shows the version and the build ID. Click the build ID to copy it, which helps when you report an issue. Click **View again** to open the [first-run guide](/guide/getting-started#_2-follow-the-guide) once more.

## Where settings live

Settings are stored only on your device.
