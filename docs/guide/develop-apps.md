# Develop an App

An app is a folder with a `manifest.json` and, if it needs code, a web page. The page runs in a sandbox and uses Snippai through one global, `window.snippai`. There is nothing to install and no build step.

If you would rather describe an app than write one, see [Make your own app](/guide/make-apps).

| | Who does the work | Who draws it | For example |
|---|---|---|---|
| [Manifest only](#an-app-without-code) | AI fills in the fields you describe | Snippai, from the blocks in `view` | A receipt, a loan calculator |
| [With code](#an-app-with-code) | Your code | Snippai, from the result you set | An image host, a picture frame, a converter |
| [With a page of its own](#draw-your-own-page) | Your code | Your page | An editor, a chat, a form |

All three use the same format, so an app can start with the first and grow.

## An app without code

This app reads receipts. AI fills in `schema`, `view` shows it, and the slider recalculates without asking AI again.

```json
{
  "id": "ann.receipt",
  "name": { "en": "Receipt", "zh": "小票" },
  "version": "1.0.0",
  "sdk": 1,
  "summary": "Seller, total and what each person pays",
  "icon": "receipt",
  "actions": [
    {
      "id": "read",
      "title": "Read receipt",
      "input": ["screenshot"],
      "when": "The capture shows a receipt, an invoice or a bill.",
      "schema": {
        "type": "object",
        "properties": {
          "seller": { "type": "string" },
          "currency": { "type": "string", "description": "The currency sign, such as €" },
          "total": { "type": "number" },
          "items": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": { "name": { "type": "string" }, "price": { "type": "number" } }
            }
          }
        },
        "required": ["seller", "total"]
      },
      "defaults": { "people": 1 },
      "computed": { "share": "round(total / people, 2)" },
      "view": [
        { "type": "stat", "label": "Total", "value": "{currency}{total}", "format": "money" },
        { "type": "fields", "items": [{ "label": "Seller", "value": "{seller}" }] },
        { "type": "table", "rows": "items", "columns": [
          { "title": "Item", "value": "{name}" },
          { "title": "Price", "value": "{$data.currency}{price}", "format": "money" }
        ] },
        { "type": "slider", "label": "People", "bind": "people", "min": 1, "max": 10 },
        { "type": "if", "test": "people > 1", "blocks": [
          { "type": "stat", "label": "Each pays", "value": "{currency}{share}", "format": "money" }
        ] }
      ],
      "buttons": [{ "id": "copy-total", "title": "Copy total", "copy": "{total}" }]
    }
  ]
}
```

Everything the manifest can hold is in the [manifest reference](/guide/app-manifest).

## An app with code

This app uploads a capture and copies the link. It has three files.

```json
{
  "id": "ann.image-host",
  "name": "Image host",
  "version": "1.0.0",
  "sdk": 1,
  "summary": "Uploads a capture and gives you its link",
  "icon": "upload",
  "main": "index.html",
  "actions": [
    {
      "id": "upload",
      "title": "Upload",
      "input": ["screenshot"],
      "output": ["link"],
      "appearsIn": ["capture", "result", "history"],
      "auto": true,
      "after": "copy"
    }
  ],
  "settings": [
    { "key": "endpoint", "type": "address", "title": "Upload address", "required": true },
    { "key": "token", "type": "secret", "title": "Token", "required": true }
  ],
  "permissions": {
    "network": { "hosts": ["{endpoint}"], "why": "Uploads to the image host you entered" }
  }
}
```

```html
<!doctype html>
<script type="module" src="main.js"></script>
```

```js
// main.js
snippai.onLaunch(async ({ screenshot, signal }) => {
  const { endpoint, token } = snippai.settings
  const body = new FormData()
  body.append('file', await screenshot.file())
  const reply = await snippai.fetch(endpoint, {
    method: 'POST', headers: { Authorization: token }, body, signal
  })
  if (!reply.ok) throw new Error(`The upload failed: ${reply.status}`)
  await snippai.result.set({ link: (await reply.json()).url })
})
```

Snippai draws the settings, asks for the missing ones before the first run, shows the progress of the upload, and offers the link as a link, Markdown or HTML. With an error, it shows your message and a button to try again.

Everything a page can call is in the [`window.snippai` reference](/guide/app-api).

## Where an app appears

Each action says where it is offered. Use as many of these as fit.

| Field | The action is offered |
|---|---|
| `when` | When AI finds that the content fits your description |
| `match` | At once and without AI, when a text or a program fits. It shows a tab, which runs the app when clicked |
| `appearsIn` | Always, as a button: on the capture toolbar, on the card of a capture or a selected text, after a recording, or in Records |
| `auto` | After every capture or every recording, each once the user turns it on |
| `agent` | To other AI tools through [MCP](/guide/capture#share-a-region-with-an-mcp-client), once the user turns it on |
| `home` | As a page in the sidebar of the main window |

Every action is also in **All apps**, can have a shortcut and can be used in a [flow](/guide/recognition-modes#flows). If there is nothing to work on yet, Snippai lets the user capture, choose a file or pick a record first, so an action always starts with content.

An app that AI puts first opens by itself, with two exceptions. An app that uses the network waits for a click. An app with code by another developer waits until the user has opened it once.

## Draw your own page

Set `"display": "card"` for a page beside the capture, as high as its content, or `"window"` for a large window. The page stays until the user closes it.

- Plain buttons, inputs and tables already look like Snippai. For more, use the CSS variables `--snippai-surface`, `--snippai-sunken`, `--snippai-line`, `--snippai-ink`, `--snippai-ink-2`, `--snippai-ink-3`, `--snippai-primary`, `--snippai-on-primary`, `--snippai-accent`, `--snippai-danger`, `--snippai-radius` and `--snippai-font-mono`. They follow the theme.
- `snippai.result.set()` does not change your page. It keeps the result in Records and hands it to the next step of a flow.
- To come back from Records, keep what you need with `result.set({ data })`. Your page is then opened with it as `launch.saved`. Show it, and do not do the work again.

```js
snippai.onLaunch(async (launch) => {
  if (launch.saved) return show(launch.saved)
  const data = await analyze(launch.screenshot)
  show(data)
  await snippai.result.set({ text: data.summary, data })
})
```

## How a run works

- Every run is a new page. Only the page in the sidebar (`home`) is there once.
- With `"display": "result"`, a run is over when the promise of your `onLaunch` handler is done. A run without a result is fine, for example when it only sends something.
- The buttons and the text field below a result still work afterwards. `onButton` and `onAsk` get the input, the arguments and the present result again, so do not rely on variables of an earlier run.
- A closed card keeps working in the background for up to 10 minutes.
- `launch.id` stays the same when the user tries again. Use it so that nothing is created twice.
- When the user cancels, a method returns `null` or `false`. Everything else that fails throws an error with an [`error.code`](/guide/app-api#errors).

## Permissions

What the user chooses needs no permission: the input, a picked record, an area they select, a folder. What the app gets by itself does.

| Permission | Allows |
|---|---|
| `network` | `snippai.fetch` and signing in, for the addresses in `hosts` |
| `ai` | The user's AI model with `snippai.ai`. Filling in `schema` does not need it |
| `history` | Reading all records |
| `history.write` | Changing and deleting records. Users can restore what an app deleted for 30 days |
| `capture` | Capturing the screen without the user choosing an area |

All permissions are listed before the app is installed. Snippai asks for each one the first time it is used, and shows your `why` as the developer's note. If the user refuses, you get the error `denied` and they are not asked again. An address the user typed into an `address` setting is allowed by that.

`auto` and `agent` runs never ask, as nobody may be there. Snippai asks for everything when the user turns them on.

## What needs a click

Some methods only work after the user did something: clicked or pressed a key in your page, started the app, clicked one of its buttons, or sent a request in the text field. Runs started by AI, automatically or by another AI tool do not count.

After each of these, every method below works once:

- **Within a minute**: `clipboard.write`, `paste`, `ui.openURL`, `openSettings`, `history.open`, `auth.launchWebAuthFlow`
- **Without a time limit**, because the user confirms in a dialog: `capture.region`, `capture.recording`, `history.pick`, `files.save`, `files.pickFolder`, `share`

To copy, paste or save when a run is done, use `after` in the manifest instead.

## What the sandbox allows

- Pages cannot reach the network by themselves. Use `snippai.fetch`, which only reaches the addresses in your manifest. Images and scripts from other sites do not load.
- Only scripts in the package run. `eval` and attributes such as `onclick` do not work. WebAssembly and workers do.
- Files cannot be read by a path. The user picks a file, drops it, or chooses a folder. In a folder, an app only sees the files it saved itself, unless it asks for `"access": "read"`. When a later version asks for that, the user has to choose the folder again.
- `localStorage`, IndexedDB and `snippai.secrets` belong to your app and are cleared when it is uninstalled.
- With **Hide private info before sending** on, an app that uses the network gets captures, texts, titles and records with private info covered. Recordings and other files cannot be covered.
- Text is never pasted into a terminal, only copied.

| Limit | |
|---|---|
| Package | 500 files, 50 MB |
| `snippai.fetch` | 500 MB each way; ends after 5 minutes in which nothing moves |
| `data` of a result | 1 MB |
| In the background | 10 minutes |
| Automatic runs | 3 at the same time, the others wait |

## Try it while you write it

1. Turn on **Settings → Advanced → Developer mode**.
2. Go to **Apps → New app → Install from file**, click **Load a folder…**, and choose the folder that holds `manifest.json`. If a tool builds your app, choose the folder it writes to.

Snippai loads the app again each time a file in the folder changes. A page that is open starts over. To use the new version on the same capture, run the app on it again.

**Apps** shows more about the app under **Development**:

- What is wrong when a change could not be loaded, such as a mistake in the manifest. Until it is fixed, the previous version stays in use.
- The log: what the app writes to the console, its errors, and options that a method of `snippai` does not have, with the file and line. Apps you installed from a file have a log too.

The browser's developer tools are not available. To see a value, write it to the console. Objects are written out as text, and very long ones are cut short.

## Package and install

Load the folder as described above, then click **Export…** on the page of the app. Snippai saves a `.snapp` file.

The file is a ZIP archive with `manifest.json` at the top or in one folder, so a script can make it too. On macOS or Linux, in the folder of the app:

```bash
zip -r ../image-host.snapp . -x '.*'
```

On Windows, in PowerShell:

```powershell
Compress-Archive -Path .\* -DestinationPath ..\image-host.zip
Rename-Item ..\image-host.zip image-host.snapp
```

To install it, open the file, or go to **Apps → New app → Install from file**. If the manifest has a mistake, Snippai says where. Installing a new version replaces the old one and keeps its settings and data. Files and folders whose name starts with a dot, and `node_modules`, are not installed.

An app from a file has an identity of its own. It does not share settings, data or permissions with an app of the same `id` from elsewhere.

## Publish on the app market

The apps of the market are in the repository [snippai/apps](https://github.com/snippai/apps) on GitHub, one folder for each. To publish yours:

1. Put it into `apps/<your GitHub name>/<name of the app>/`. The `id` in `manifest.json` has to match: `ann.rates` for `apps/ann/rates/`.
2. Open a pull request. The checks answer in a comment.
3. Once somebody has read and merged it, it is in the market within minutes.

For an update, raise `version` above every one you have published, and open another pull request. The [readme](https://github.com/snippai/apps#readme) has the details, and what gets a closer look.

To link to an app in the market, use `snippai://market/<id>`.

An app from the market is known by its `id`, which belongs to your GitHub account. The copy you load from a folder or install from a file is separate from it, so you can work on the next version without touching the data of the published one.

## Types and AI assistants

Two files describe the whole interface, with comments:

- [`snippai.d.ts`](/types/snippai.d.ts){target="_self"}: everything on `window.snippai`
- [`manifest.d.ts`](/types/manifest.d.ts){target="_self"}: the format of `manifest.json`

Put them into your project, and your editor completes and checks your code. In TypeScript, name the inputs of the action: `snippai.onLaunch<"screenshot">(…)`.

To have an AI assistant write an app, give it both files and this page. When something does not work, copy the log and give it that as well.

## Compatibility

- The interface is only ever added to. Only what is marked as a preview, such as `ai.streamUI`, may still change.
- To use something newer where it exists, check for it: `if (snippai.ai.streamUI)`.
- `sdk` is the lowest version your app needs. An older Snippai asks the user to update, or installs the last version from the market that it can run. If the number is too low for what the manifest uses, developer mode and the market tell you.
- `trigger`, `error.code` and `kind` may get new values. Handle ones you do not know.

## Related pages

- [Manifest reference](/guide/app-manifest)
- [`window.snippai` reference](/guide/app-api)
- [Make your own app](/guide/make-apps)
