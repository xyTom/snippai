# Make Your Own App

In addition to the built-in apps, you can create your own. Open **Apps** in the main window, click **New app**, and choose one of the following:

- **Create with AI**: describe what the app does. AI creates the app and previews it on a capture next to the conversation. Continue the conversation to make changes.
- **Custom instructions**: enter a name and instructions to specify exactly how the model processes the content.
- **Install from file**: install an app from a `.snapp` file.

You can also start from a capture. Click **All apps** above a result, enter what you need, and choose to create the app.

## Create with AI

Describe what the app extracts from a capture and how you use the result, for example:

> Read invoices, list the seller, date and amount, and add a button that copies them as CSV.

The model used for this is shown below the text field, where you can choose another one than for recognition. Creating an app involves writing code, so a more capable model is recommended.

Before you save, the page lists the **required permissions** and the permissions that are **not requested**, such as writing to the clipboard, saving files or accessing the internet. Nothing is installed until you click **Save app**.

## Custom instructions

Your instructions are sent to the model together with the capture or the selected text. Choose what they apply to and what comes back: text, a table, a formula, code, colors or an event. The result is shown the same way as in the matching built-in app.

Fill in **When to use** to let Snippai select the app automatically.

Two placeholders are replaced before the instructions are sent: <code v-pre>{{answerLanguage}}</code> and <code v-pre>{{targetLanguage}}</code>.

## The .snapp format

A `.snapp` file is a ZIP archive with a `manifest.json`. Snippai draws the frame, the tabs, the buttons and the content, so most apps don't require any code.

```json
{
  "format": 1,
  "id": "receipt",
  "name": { "en": "Receipt", "zh": "小票" },
  "version": "1.0.0",
  "sdk": 1,
  "icon": "receipt",
  "color": "indigo",
  "summary": "Seller, date and total of a receipt",
  "when": "The capture shows a receipt or an invoice.",
  "does": "Takes the seller, the date and the total.",
  "tools": [
    {
      "name": "receipt",
      "description": "Use when the input is a receipt or invoice. Extracts who issued it, when, and the total.",
      "inputs": ["image"],
      "inputSchema": {
        "type": "object",
        "properties": {
          "seller": { "type": "string" },
          "date": { "type": "string", "description": "YYYY-MM-DD" },
          "total": { "type": "string", "description": "With its currency sign" }
        },
        "required": ["seller", "total"]
      }
    }
  ],
  "view": [
    { "type": "stat", "label": "Total", "value": "{total}", "format": "money" },
    { "type": "fields", "items": [
      { "label": "Seller", "value": "{seller}" },
      { "label": "Date", "value": "{date}", "format": "date" }
    ] }
  ],
  "commands": [
    { "id": "copy", "title": "Copy", "primary": true },
    { "id": "copy-total", "title": "Copy total", "copy": "{total}" }
  ]
}
```

- `tools` is what the model can call. It fills in the arguments described by `inputSchema`.
- `inputs` says what a tool works on: captures (`image`), selected text (`text`) or [recordings](#finished-recordings) (`video`). List as many as apply.
- Any text the user reads can be a string, or an object with one entry per language.
- A tool can also do its work [without a model](#without-a-model).

### Content

`view` lists blocks from top to bottom. `{placeholders}` are filled in from the tool's arguments, and `{a.b}` reaches into an object. A block without a value is left out.

| Block | Fields | Shows |
|-------|--------|-------|
| `stat` | `label`, `value`, or up to three `items` | Large figures |
| `fields` | `items` with `label` and `value` | Labels and values |
| `table` | `rows`, `columns` with `title` and `value` | A table |
| `prose` | `text`, `plain` | Markdown with math, or text as it is |
| `list` | `items`, `text`, `checkable` | A list, with optional checkboxes |
| `code` | `code`, `language` | Highlighted code |
| `swatches` | `colors` | Color swatches to copy |
| `event` | `title`, `start`, `end`, `location`, `notes`, or `events` | An event with its date |
| `formula` | `latex` | A typeset formula |

`format` can be `money`, `date` or `number`.

### Commands

`commands` are the buttons below the content. The one marked `primary` runs with **Enter**. Snippai supports these ids: `copy`, `copy-csv`, `copy-markdown`, `copy-css`, `copy-ics`, `save-txt`, `save-md`, `save-csv`, `save-xlsx`, `save-ics`, `save-code` and `save-svg`. To copy text that you compose, use a custom id with `copy`. To open a web page in the browser, use a custom id with `link`, for example `"link": "{url}"`. A button whose `copy` or `link` comes out empty is left out.

`followUp` adds one-click changes, for example `[{ "title": "Shorter", "instruction": "Make it shorter." }]`.

### Custom page

For content that the blocks can't show, such as a chart, give the tool `"ui": "index.html"` and put the page in the package. It runs in a sandbox and talks to Snippai through `window.snippai`:

```js
const render = (input) => {
  document.body.textContent = input.seller
  snippai.setOutput({ text: input.seller })
}
snippai.ready().then((context) => render(context.toolInput))
snippai.onToolInput(render)
```

- `snippai.setOutput({ text })` tells Snippai what to copy and keep.
- `snippai.onCommand((id) => …)` receives your own commands.
- Use the CSS variables such as `--snippai-ink`, `--snippai-surface`, `--snippai-line` and `--snippai-accent`. They follow the light and dark theme and the accent color.

### Without a model

A tool can do its work on your computer instead of asking a model. Name a page under `run` and hand it a function; what it returns takes the place of the arguments a model would fill in, and `view` or `ui` shows them as usual:

```json
"tools": [{
  "name": "size", "description": "Reads the size of the image.", "inputs": ["image"],
  "inputSchema": { "type": "object", "properties": { "size": { "type": "string" } } },
  "run": "run.html"
}],
"view": [{ "type": "stat", "label": "Size", "value": "{size}" }],
"captureButton": { "title": "Read size", "tool": "size" },
"permissions": { "input": true }
```

```js
snippai.onRun(async ({ image }) => {
  const { width, height } = await createImageBitmap(image)
  return { size: `${width} × ${height}` }
})
```

- The function gets `{ image }`, a PNG in a `Blob`, or `{ text }`. Return `null` if there is nothing to find. The message of an error you throw is shown to the user.
- The page is not visible while it works, and is closed afterwards. It has 3 minutes, which start again when it reports `snippai.progress(0…1)`.
- Pages can load scripts, WebAssembly and other files from the package, also with `window.fetch`.
- These tools need no model, so they also work before one is connected. Auto does not select them.

The built-in **QR Code** app works this way.

### Capture toolbar

With `captureButton`, the app gets a button on the capture toolbar. Snippai draws it with the app's icon. A click takes the capture and runs the tool, which must accept images. The first two buttons are on the toolbar, the others in its **More** menu.

### Finished recordings

With `recordingButton`, the app gets a button on a [finished screen recording](/guide/capture#screen-recording). A click runs the tool, which must have `video` in its `inputs` and use `run`:

```json
"tools": [{
  "name": "convert", "description": "Turns a recording into a GIF.", "inputs": ["video"],
  "inputSchema": { "type": "object", "properties": {} },
  "run": "run.html"
}],
"recordingButton": { "title": "Convert to GIF", "tool": "convert" },
"permissions": { "input": true, "saveFile": true }
```

```js
snippai.onRun(async ({ video }) => {
  const gif = await convert(video, (done) => snippai.progress(done))
  await snippai.saveFile({ name: 'recording.gif', data: gif })
  return {}
})
```

- The function gets `{ video }`, an MP4 in a `File`. An app can read only the recording whose button was clicked.
- `snippai.progress(0…1)` says how far the work is. The button shows it as a percentage, and the 3 minutes start again.
- Images, audio and video are saved next to the recording and never replace a file. For other files, Snippai asks where to save.
- What the function returns is not shown. A tool that only takes `video` needs no `view`.

The built-in **GIF** app works this way.

### Settings

An app with a page can declare settings. Snippai draws the controls on the app's page and keeps the values; read them from `snippai.settings` and follow changes with `snippai.onSettingsChange(listener)`:

```json
"settings": [
  { "key": "showNotes", "type": "boolean", "title": "Show notes", "default": true },
  { "key": "rows", "type": "number", "title": "Rows", "min": 1, "max": 50, "integer": true, "default": 10 },
  { "key": "prefix", "type": "text", "title": "Prefix", "maxLength": 20, "default": "" },
  {
    "key": "unit", "type": "select", "title": "Unit",
    "options": [{ "value": "cm", "title": "cm" }, { "value": "in", "title": "in" }],
    "default": "cm"
  }
]
```

Values are stored unencrypted on your device, so do not use them for passwords or API keys.

### Permissions

Apps receive the arguments of their tool. They cannot start a capture. Any other access a page needs must be declared in `permissions`:

| Permission | Allows |
|------------|--------|
| `input` | Reading the capture, text or recording the app is used on; pages get a capture or text from `snippai.input()`. Required for `run` |
| `clipboard` | `snippai.clipboard.writeText(text)` |
| `saveFile` | `snippai.saveFile({ name, data })`, which asks where to save; for recordings, see [Finished recordings](#finished-recordings) |
| `model` | `snippai.session.send` and `snippai.session.revise` |
| `history` | Reading your records: the results and small previews, not the full images or the original texts. With **Hide private info before sending** on, apps that use the network get no thumbnails |
| `network` | `snippai.fetch(url)` for the HTTPS addresses in the list |
| `networkAny` | Asking for other addresses, each allowed separately |

The first time an app goes online, Snippai asks you, and says so if the app can also read your captures. `window.fetch` and `XMLHttpRequest` only reach files in the package. If a request is refused or fails, say so in the page and do not send the data elsewhere.

## Related pages

- [Apps](/guide/recognition-modes)
- [Settings](/guide/settings)
