# Manifest Reference

`manifest.json` describes an [app](/guide/develop-apps). The same as TypeScript, with every comment: [`manifest.d.ts`](/types/manifest.d.ts){target="_self"}.

Any text the user reads can be one string, or one for each language: `{ "en": "Upload", "zh": "上传" }`.

## The app

| Field | | |
|---|---|---|
| `id` | Required | `author.name`, in lowercase letters, digits and hyphens. It cannot change later. `app`, `snippai` and names Windows keeps for devices, such as `con`, cannot be the author |
| `name`, `summary` | Required | The name, and one sentence on what it does |
| `version` | Required | `1.0.0`, without leading zeros |
| `sdk` | Required | `1` |
| `icon` | Required | One of the [icons](#icons), or an `.svg` or `.png` file in the package |
| `color` | | The background of the icon: `blue`, `teal`, `green`, `indigo`, `purple`, `rose`, `red`, `orange` or `ink` |
| `main` | | The page, such as `index.html`. Leave it out when there is no code |
| `actions` | | What the app can do, up to 20 [actions](#actions) |
| `home` | | `{ "title" }` for a page in the sidebar. Needs `main` |
| `settings` | | Up to 30 [settings](#settings) |
| `permissions` | | See [permissions](#permissions) |
| `homepage` | | An `https://` address |

An app needs `actions`, `home` or both.

## Actions

| Field | |
|---|---|
| `id`, `title` | Required. The id has lowercase letters, digits and hyphens and is not `home` |
| `input` | Required. Any of `screenshot`, `text`, `recording` and `files`. A run gets one of them |
| `multiple` | `true` to get several captures at once. Otherwise the action runs once for each, and the results are put together |
| `accept` | The types `files` takes, such as `[".pdf"]` |
| `output` | Any of `text`, `link`, `image` and `files`. Decides what can follow in a [flow](/guide/recognition-modes#flows) |

**When it is offered**

| Field | |
|---|---|
| `when` | For AI: what content the action is for. Up to 300 characters |
| `match` | `{ "text": "^\\s*\\{" }`, a regular expression for the text, `{ "app": ["com.apple.Terminal"] }`, the programs it comes from, or both |
| `appearsIn` | Any of `capture`, `selection`, `result`, `recording` and `history` |
| `auto` | Can run after every capture or recording |
| `agent` | Can be run by other AI tools |

**How it works**

| Field | |
|---|---|
| `schema` | A JSON Schema that AI fills in from the input before the run starts. Code gets it as `launch.args` |
| `run` | `ai` to show what AI filled in, `code` to run `main`. By default `code` if there is a `main` |

**How it is shown**

| Field | |
|---|---|
| `display` | `result` (default), `card` or `window`. The last two show [your own page](/guide/develop-apps#draw-your-own-page) |
| `view` | The [blocks](#blocks) that show the data |
| `defaults` | Values the view uses that the data does not have |
| `computed` | Calculated values, each a [formula](#values-and-formulas): `{ "monthly": "rate / 1200" }` |
| `buttons` | Up to 8 [buttons](#buttons) |
| `ask` | A text field below the result: `{ "kind": "change" }` to change it, `{ "kind": "answer" }` to add answers. `suggestions` are offered with it |
| `after` | What to do when it is done: `show` (default), `copy`, `paste` or `save`. The user can change it |

`auto`, `agent`, `view` and `after` need `"display": "result"`.

## Values and formulas

The texts of blocks and buttons can hold values of the data.

| Write | For |
|---|---|
| `{total}`, `{seller.name}` | A value, or one inside an object |
| `{= price * count}` | A formula |
| `{$text}`, `{$link}` | The text and the link of the result |
| `{name}`, `{$data.total}`, `{$index}` | In a row of a table, a list or a chart: a value of the row, a value of the whole data, the number of the row from 1 |
| <code v-pre>{{</code> | A brace |

Formulas only calculate:

- `+ - * / % **`, `== != < <= > >=`, `&& || !`, `a ? b : c`
- `round(x, digits)`, `floor`, `ceil`, `abs`, `sqrt`, `log`, `exp`, `min`, `max`
- `count(list)`, `sum(list, "key")`

Where a field below says *key*, write the name of a value without braces: `"rows": "items"`.

`format` is `money`, `date`, `number`, `percent` (0.05 is shown as 5%) or `bytes` (1536 is shown as 1.5 KB).

## Blocks

A block with nothing to show is left out.

| Content | Fields |
|---|---|
| `stat` | `value`, `label`, `format`: one large figure |
| `fields` | `items`: a list of `{ "label", "value", "format" }`, or the key of one |
| `table` | `rows` (key), `columns`: a list of `{ "title", "value", "format" }` |
| `prose` | `text`: Markdown with math |
| `list` | `items` (key), `text`, `checkable` |
| `code` | `code`, `language` |
| `formula` | `latex` |
| `swatches` | `colors` (key of a list of `{ "hex", "name" }`) |
| `event` | `events` (key of a list of `{ "title", "start", "end", "location", "notes" }`), times as `2026-05-01T09:00` |

| Controls | Fields |
|---|---|
| `slider` | `label`, `bind` (key), `min`, `max`, `step`, `format` |
| `input` | `label`, `bind` (key), `kind`: `text`, `number` or `date` |
| `choice` | `bind` (key), `options`: a list of `{ "value", "title" }`, `label` |
| `switch` | `label`, `bind` (key) |

When the user changes a control, everything that uses its value is updated.

| Charts and layout | Fields |
|---|---|
| `chart` | `kind`: `bar`, `line` or `pie`, `rows`, `label`, `values`: a list of `{ "title", "value" }`, `format`. `rows` is a key, or `{ "from": "1", "to": "years" }` for a run of numbers, each `{$value}` |
| `row`, `section` | `blocks`, side by side or below a `title` |
| `tabs` | `tabs`: a list of `{ "title", "blocks" }` |
| `if` | `test` (a formula), `blocks` |

## Buttons

Snippai adds the buttons to copy and save a result. Add others with `id`, `title` and one of:

| Field | |
|---|---|
| `copy` | Copies this text |
| `open` | Opens this address in the browser |
| `save` | Saves the result as `txt`, `md`, `csv`, `xlsx`, `ics` or `svg` |
| None of them | Calls [`snippai.onButton(id)`](/guide/app-api#entry-points) |

`primary` makes it the main button. `if` is a formula: the button is only there when it is true.

## Settings

Snippai draws the settings and keeps them. Read them from [`snippai.settings`](/guide/app-api#settings-and-secrets). Each has a `key`, a `title` and a `type`, and can have a `description`. With `"required": true`, Snippai asks for it before the first run.

| Type | Also | The app gets |
|---|---|---|
| `boolean` | `default` | `true` or `false` |
| `number` | `default`, `min`, `max` | A number |
| `text` | `default`, `placeholder` | A string |
| `select` | `default`, `options`: a list of `{ "value", "title" }` | The `value` |
| `secret` | | A string. It is encrypted on disk and never shown again |
| `address` | `suggested` | A web address, which `permissions.network` can use as `{key}` |
| `folder` | `access`: `write` (default) or `read` | A [folder](/guide/app-api#files-and-folders), or `null` |

## Permissions

Each has a `why`, one sentence for the user.

```json
"permissions": {
  "network": { "hosts": ["https://api.example.com/*"], "why": "Sends the text to Example" },
  "ai": { "why": "Writes the reply" }
}
```

The others are `history`, `history.write` and `capture`; see [what they allow](/guide/develop-apps#permissions). `hosts` has up to 20 of these, each of at most 200 characters:

| Address | Allows |
|---|---|
| `https://api.example.com/v1/*` | Everything below that path |
| `https://*.example.com/*` | The domain and its subdomains. Not for domains many people share, such as `*.github.io` |
| `{endpoint}` | The address the user entered in the `address` setting with that key. It can be on this computer or the local network |
| `*` | Any address. The user is asked about each new site |

Name addresses as narrowly as you can. Users see them before they install.

## Icons

`message`, `text`, `languages`, `table`, `sigma`, `code`, `pipette`, `calendar`, `pen`, `receipt`, `feather`, `book`, `arrows`, `list`, `check`, `bookmark`, `tag`, `star`, `heart`, `wallet`, `cart`, `chart`, `folder`, `file`, `globe`, `link`, `mail`, `phone`, `user`, `users`, `home`, `map`, `plane`, `clock`, `history`, `bell`, `image`, `camera`, `music`, `video`, `search`, `sparkles`, `lightbulb`, `graduation`, `flask`, `calculator`, `hash`, `quote`, `terminal`, `bug`, `database`, `key`, `shield`, `ruler`, `scale`, `food`, `pill`, `activity`, `qr`, `film`, `reply`, `send`, `share`, `upload`, `download`, `cloud`, `server`, `lock`, `eye`, `eraser`, `palette`, `brush`, `crop`, `scissors`, `frame`, `layers`, `grid`, `play`, `mic`, `volume`, `monitor`, `window`, `printer`, `clipboard`, `note`, `archive`, `box`, `briefcase`, `building`, `gift`, `game`, `sun`, `flag`, `target`, `filter`, `puzzle`, `robot`, `zap`, `plug`, `settings`, `git`, `braces`, `percent`, `coins`, `dumbbell`, `car`, `smile`
