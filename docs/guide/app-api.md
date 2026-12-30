# window.snippai Reference

What the page of an [app](/guide/develop-apps) can use. The same as TypeScript, with every comment: [`snippai.d.ts`](/types/snippai.d.ts){target="_self"}.

What browsers already have is not repeated here. Use it as you would on any page: `localStorage`, IndexedDB, canvas, WebCodecs, WebCrypto, WebAssembly, workers, `<input type="file">` and dropped files.

Two marks are used below: **Permission** means that the [manifest](/guide/app-manifest#permissions) has to declare it. **Click** means that it [needs a click](/guide/develop-apps#what-needs-a-click).

## Entry points

Register these at the top of your script, not after something asynchronous.

| | |
|---|---|
| `onLaunch(handler)`, `onLaunch(action, handler)` | The app was started. With several actions, name the action. The page in the sidebar has the action `home` |
| `onAsk(handler)`, `onAsk(action, handler)` | The user wrote something in the text field below the result (`ask` in the manifest) |
| `onButton(id, handler)` | The user clicked one of the `buttons` in the manifest |

All three get the same object:

| | |
|---|---|
| `screenshot`, `text`, `recording`, `files` | The input, one of them |
| `screenshots` | All captures of this run, with `multiple` |
| `args` | What AI filled in for `schema`; `null` without a model |
| `source` | The program it comes from: `{ app, id, title }`, or `null` |
| `trigger` | Who started it: `user`, `pick` (AI), `auto` or `agent` |
| `action`, `id` | The action, and the number of this run |
| `saved` | Opened again from Records: the `data` you kept |
| `signal` | Fires when the user closes or stops the app. Pass it to `fetch` and to AI |

`onAsk` also gets `question`, `earlier` and `current`, `onButton` gets `current`: the result on display, with what the user changed in it.

## Result

```js
await snippai.result.set({ text: '**Done**', format: 'markdown' })
```

| | |
|---|---|
| `result.set(result)` | Sets the result. The last one replaces the ones before |
| `result.progress(value, message)` | From 0 to 1, or `null` with a message. Uploads with `fetch` show their progress by themselves |

A result can have any of these:

| | |
|---|---|
| `text`, `format` | Text, or Markdown with `"format": "markdown"`. Pass the `textStream` of `ai.streamText` to show it while it is written |
| `link` | A web address. The user can copy it as a link, Markdown or HTML |
| `image` | A `Blob`. It is copied, saved and shared from then on; Records keeps the original |
| `files` | A list of `File` |
| `data` | An object for `view`, `buttons` and `launch.saved`, up to 1 MB |

With a `view` in the manifest, only the view is shown. `text` is then what is copied and handed on.

## Captures and images

A capture has `kind` (`image`, `text` or `recording`), `id`, `createdAt`, `title`, `tags`, `source`, `text`, `thumbnail` and `results`. Images and recordings have `width` and `height` in pixels, images `scale`, recordings `duration` in seconds. `await capture.file()` gives the original as a `File`.

| | |
|---|---|
| `capture.region()` | Click. The user selects an area. `null` if they cancel |
| `capture.recording()` | Click. The user records the screen. `null` if they cancel |
| `capture.screen()` | Permission `capture`. Captures the screen under the pointer. The user is told each time |
| `image.readText(image)` | Reads text on this computer: `{ text, lines: [{ text, box }] }` |
| `image.findPrivate(image)` | Finds private info on this computer: `{ areas: [{ kind, box }] }` |

Wherever an image is wanted, pass a `Blob` or a capture.

## AI

Permission `ai`. These use the model the user has connected. Your app never sees its key.

```js
const { output } = await snippai.ai.generateText({
  prompt: 'List the tasks in this chat',
  images: [screenshot],
  schema: { type: 'object', properties: { tasks: { type: 'array', items: { type: 'string' } } } }
})
```

| | |
|---|---|
| `ai.model()` | What the model can do: `{ name, images, tools }`, or `null` without one. Needs no permission |
| `ai.generateText(options)` | `{ text, output }` |
| `ai.streamText(options)` | `{ textStream, text, output }` |
| `ai.streamUI(options)` | Preview. AI builds a view from the [blocks](/guide/app-manifest#blocks). Pass it to `result.set` |

The options are `prompt` or `messages`, `instructions`, `images`, `schema`, `tools`, `maxSteps` and `signal`. A tool has a `description`, an `inputSchema` and `execute(input)`, which runs in your app and can return an image.

## Records

| | |
|---|---|
| `history.pick({ kind, multiple })` | Click. The user picks records, and your app sees only these. `null` if they cancel |
| `history.search({ query, kind, app, tag, from, to, limit, cursor })` | Permission `history`. `{ items, next }`, the newest first |
| `history.get(id)` | Permission `history`. A capture, or `null` |
| `history.changes({ since, limit })` | Permission `history`. What was added, changed and deleted since a position, to keep an index of your own |
| `history.onChange(listener)` | Permission `history`. Tells you to call `changes` |
| `history.open(id)` | Click. Opens the record in the main window |
| `history.update(id, { title, tags })` | Permission `history.write` |
| `history.remove(ids)` | Permission `history.write`. The user can restore them for 30 days |

Recordings are not kept in Records.

## Network

| | |
|---|---|
| `fetch(url, init)` | Permission `network`. Works like the `fetch` of the browser and returns a standard `Response`, which can be streamed |
| `auth.launchWebAuthFlow(url)` | Permission `network`, click. Opens a sign-in page in the user's browser and returns the address it came back with, or `null` |
| `auth.redirectUrl` | The callback address to give to the service |

Snippai sends the request, so CORS does not apply. No cookies are sent, and redirects are returned, not followed. You can set headers such as `Authorization`, but not `Host`, `Cookie`, `Origin` or `Content-Length`.

## Settings and secrets

| | |
|---|---|
| `settings` | The [settings](/guide/app-manifest#settings) the user made, by `key`. Read-only |
| `onSettingsChange(listener)` | The user changed one |
| `openSettings()` | Click. Opens the settings of your app |
| `secrets.get(key)`, `secrets.set(key, value)`, `secrets.delete(key)` | Keeps something encrypted, such as a token from signing in |

## Clipboard, files and sharing

| | |
|---|---|
| `clipboard.write({ text, html, image })` | Click |
| `paste({ text, image })` | Click. Pastes into the window the user came from. `{ pasted: false }` if it could only copy |
| `files.save(file)` | Click. The user chooses where. `{ saved }` |
| `files.pickFolder({ access })` | Click. A folder for this run, or `null` |
| `share({ text, image, files })` | Click. A menu to hand it to another app. `{ shared }` |

### Files and folders

A folder comes from `files.pickFolder` or from a setting of type `folder`.

| | |
|---|---|
| `name` | Its name |
| `list()` | `[{ path, size, modifiedAt }]`, with folders below it as `a/b.png`. Up to 10,000 files |
| `read(path)` | A `File` of up to 200 MB, or `null` |
| `write(path, data, { overwrite })` | Returns the actual `path`, as an existing file is never replaced. `overwrite` works only on files your app saved |
| `reveal(path)` | Shows it in Finder or File Explorer |

Hidden files and programs cannot be written.

## Interface

| | |
|---|---|
| `ui.theme`, `ui.locale` | `light` or `dark`, and a language such as `en` |
| `ui.onChange(listener)` | One of them changed. Standard elements and the CSS variables follow by themselves |
| `ui.toast(message)` | A short message, also from the background |
| `ui.notify({ title, body })` | A system notification. Up to 5 a minute; the user can turn them off |
| `ui.openURL(url)` | Click. The user sees the full address first, unless they already allowed your app to connect to it. `{ opened }` |
| `ui.renderMarkdown(element, markdown)` | Shows Markdown with math and code. It is cleaned, so you can pass in what AI wrote |
| `ui.close()` | Closes this card or window |
| `version` | The version of Snippai |

Every `on…` listener except the entry points returns a function that ends it.

## Errors

When the user cancels, that is not an error. Otherwise, look at `error.code`:

| | |
|---|---|
| `not_declared` | The manifest does not name this permission or address |
| `denied` | The user refused. They are not asked again |
| `needs_click` | The user has to click first |
| `unavailable` | Not possible at present, for example without a model |
| `limit` | Too large, too long, too often, or past the AI use the user has set |
| `network` | The network or the service failed |
| `invalid` | The parameters are wrong |

Stopped by a `signal`, a method throws the usual `AbortError`. An error you do not catch is shown to the user with a button to try again.
