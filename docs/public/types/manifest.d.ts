/** The `manifest.json` of a Snippai App. Explained at https://snip.js.org/guide/app-manifest */

/** One string, or one for each language: `{ "en": "Upload", "zh": "上传" }`. */
export type Localized = string | { [language: string]: string };

export interface Manifest {
  /**
   * `author.name`, such as `xytom.image-host`: lowercase letters, digits and hyphens in both parts.
   * On the market it is tied to your GitHub account, also after you rename that account. It cannot change once published.
   * `app` and `snippai` cannot be the author, nor can names Windows keeps for devices, such as `con` or `com1`.
   */
  id: string;
  name: Localized;
  /** `major.minor.patch`, such as `1.2.0`, without leading zeros. */
  version: string;
  /** The lowest version of the interface it needs. No need to raise it for a newer field it can do without. */
  sdk: 1;
  /** One sentence, shown on the market and in lists. */
  summary: Localized;
  /** The name of a Snippai icon, or an SVG or PNG file of the App. */
  icon: string;
  /** The background of the icon. Left out, one is chosen from the id, always the same. Has no effect on an icon of your own. */
  color?: "blue" | "teal" | "green" | "indigo" | "purple" | "rose" | "red" | "orange" | "ink";
  homepage?: string;
  /** The page of the App, such as `index.html`. An App without code has none. */
  main?: string;
  /** What the App can do. It needs `actions`, `home` or both. */
  actions?: Action[];
  /** A page of its own in the sidebar of the main window. Needs `main`. */
  home?: { title: Localized };
  settings?: Setting[];
  permissions?: Permissions;
}

export interface Action {
  /** Lowercase letters, digits and hyphens; not `home`. */
  id: string;
  title: Localized;
  /**
   * What it works on. With several kinds, a run gets one of them; where more than one is at hand, the one named first.
   * When the user has none at hand, Snippai has them capture, choose a file or pick a record first.
   */
  input: ("screenshot" | "text" | "recording" | "files")[];
  /** Takes several captures at once, as a collage does. Without it, an action runs once for each: texts and links are joined line by line, images and files are put together. */
  multiple?: boolean;
  /** The types that `files` takes, written as in `<input accept>`, such as `[".pdf"]`. */
  accept?: string[];
  /** What it makes. Decides which Apps can follow it in a flow. */
  output?: ("text" | "link" | "image" | "files")[];

  // ── When it is offered (any number of these; one that fits is enough) ──

  /** For AI to decide: what content it is for, such as "The capture shows a receipt or an invoice." At most 300 characters. */
  when?: string;
  /** Decided at once and without AI: shows a tab, which runs it when clicked. With both, both have to fit. */
  match?: {
    /** A regular expression for the selected text, or the text read from the image. */
    text?: string;
    /** The programs it comes from, by `source.id`, such as `["com.apple.Terminal", "WindowsTerminal.exe"]`. */
    app?: string[];
  };
  /** A button that is always there: on the capture toolbar, the card of a selected text, the card of a capture, a finished recording, and records. */
  appearsIn?: ("capture" | "selection" | "result" | "recording" | "history")[];
  /** Can run by itself after a capture or a recording (see `input`). Off until the user turns it on. Only with `display: "result"`. */
  auto?: boolean;
  /** Can be run by other AI tools, such as Claude Code, through MCP. Off until the user turns it on. Only with `display: "result"`. */
  agent?: boolean;

  // ── How it works ──

  /**
   * - `ai`   AI fills in `schema` and `view` shows it; no code runs. The default without `main`.
   * - `code` runs the code in `main`. The default with `main`.
   */
  run?: "ai" | "code";
  /**
   * What AI fills in, as a JSON Schema. It is filled in before the run starts; code gets it as `launch.args`.
   * Snippai does this, so it needs no `ai` permission.
   */
  schema?: { [key: string]: unknown };

  // ── How it is shown ──

  /**
   * - `result` Snippai shows the result, the App works in the background. The default.
   * - `card`   the App's own page in the card beside the capture, as high as its content.
   * - `window` the App's own page in a large window of its own.
   */
  display?: "result" | "card" | "window";
  /** Snippai shows the data with these blocks. The data is what AI filled in, or `result.set({ data })`. */
  view?: Block[];
  /** Values that `view` uses and the data does not have, such as where a slider starts. */
  defaults?: { [key: string]: unknown };
  /** Calculated values: formulas without braces, such as `{ "monthly": "rate / 1200" }`. Each can use the ones before it, and is used like a value of the data. */
  computed?: { [key: string]: string };
  /** Buttons below the result. The ones to copy and save come with the result and need not be listed. For all three displays. */
  buttons?: Button[];
  /**
   * A text field below the result, for the user to ask for more. For all three displays.
   * `change` changes the result, `answer` adds an answer below it. Snippai does this with `run: "ai"`, `onAsk` with `code`.
   */
  ask?: { kind: "change" | "answer"; suggestions?: Localized[] };
  /**
   * What happens once `onLaunch` is done. The user can change it. Only with `display: "result"`; `show` by default.
   * - `copy`  copies the first there is of link, text, image and files; nothing when there are several files
   * - `paste` pastes into the window it came from
   * - `save`  lets the user choose where to save
   *
   * A run by itself shows a short message in place of the card: `copy` only copies when the user has not copied anything else,
   * `save` saves to the folder chosen when it was turned on, `paste` does nothing.
   * In a flow, only the last step does it. For other AI tools it is not done.
   */
  after?: "show" | "copy" | "paste" | "save";
}

/**
 * Snippai does `copy`, `open` and `save` itself; a button with none of them goes to `onButton(id)`.
 * Texts can have the same placeholders as `view`.
 */
export interface Button {
  id: string;
  title: Localized;
  primary?: boolean;
  /** A formula; the button is only there when it is true. `!url` stands for "the data has no `url` yet". */
  if?: string;
  copy?: string;
  open?: string;
  save?: "txt" | "md" | "csv" | "xlsx" | "ics" | "svg";
}

/** Each `why` says what it is for. The user sees it as the developer's note. */
export interface Permissions {
  /**
   * What `hosts` can hold, up to 20 of at most 200 characters:
   * - `https://api.example.com/v1/*`  a fixed address
   * - `https://*.example.com/*`       with its subdomains; not for domains that many people share, such as `*.github.io`
   * - `{endpoint}`                    the address the user entered in a setting of type `address`, with every path below it.
   *                                   It can be on this computer or the local network. Nothing while it is empty
   * - `*`                             any address; the user is asked about each new site, and always about one on this
   *                                   computer or the local network
   */
  network?: { hosts: string[]; why: Localized };
  /** Use the AI model of the user. */
  ai?: { why: Localized };
  /** Read all records. */
  history?: { why: Localized };
  /** Change and delete records. */
  "history.write"?: { why: Localized };
  /** Capture the screen without the user choosing an area. */
  capture?: { why: Localized };
}

export type Setting = {
  key: string;
  title: Localized;
  description?: Localized;
  /** While it is empty, Snippai has the user fill it in before it runs the App. */
  required?: boolean;
} & (
  | { type: "boolean"; default: boolean }
  | { type: "number"; default: number; min?: number; max?: number }
  | { type: "text"; default?: string; placeholder?: string }
  | { type: "select"; options: { value: string; title: Localized }[]; default: string }
  /** Kept encrypted, never shown again. */
  | { type: "secret" }
  /** A web address, for `permissions.network`. `suggested` is only shown as a suggestion until the user takes it. */
  | { type: "address"; suggested?: string }
  /** A folder the user chooses. */
  | { type: "folder"; access?: import("./snippai").FolderAccess }
);

/**
 * The blocks of a result.
 *
 * Texts can hold:
 *   {total}              a value of the data; {seller.name} for a deeper one
 *   {= price * count}    a formula; it only calculates and runs no code
 *   {$text} {$link}      the text and the link of the result
 *   {{                   a brace
 *
 * In the rows of a table, a list or a chart, {name} is of that row, {$data.total} of the whole data,
 * and {$index} the number of the row, from 1.
 *
 * Formulas: + - * / % ** , == != < <= > >= , && || ! , a ? b : c, and the functions
 * round(x, digits) floor ceil abs sqrt log exp min max count(list) sum(list, "key").
 *
 * A field described as a key takes the name of a value without braces, such as `rows: "items"`.
 */
export type Block =
  | { type: "stat"; label?: Localized; value: string; format?: Format }
  /** Names and their values. As a key: a list of `{ label, value }`, when the names are not known beforehand. */
  | { type: "fields"; items: string | { label: Localized; value: string; format?: Format }[] }
  /** `rows` is a key. */
  | { type: "table"; rows: string; columns: { title: Localized; value: string; format?: Format }[] }
  /** Markdown. */
  | { type: "prose"; text: string }
  /** `items` is a key. */
  | { type: "list"; items: string; text?: string; checkable?: boolean }
  | { type: "code"; code: string; language?: string }
  /** `colors` is a key. */
  | { type: "swatches"; colors: string }
  /** `events` is a key. */
  | { type: "event"; events: string }
  | { type: "formula"; latex: string }

  // ── Controls: `bind` is a key. When the user changes it, everything that uses it follows. ──
  /** The range widens when the value is outside of `min` and `max`. */
  | { type: "slider"; label: Localized; bind: string; min: number; max: number; step?: number; format?: Format }
  | { type: "input"; label: Localized; bind: string; kind?: "text" | "number" | "date" }
  | { type: "choice"; label?: Localized; bind: string; options: { value: string; title: Localized }[] }
  | { type: "switch"; label: Localized; bind: string }

  // ── Charts and layout ──
  /** `rows` is a key, or a run of whole numbers (`from` and `to` are formulas, at most 1000 rows, each with `{$value}`). */
  | {
      type: "chart"; kind: "bar" | "line" | "pie"; rows: string | { from: string; to: string };
      label: string; values: { title?: Localized; value: string }[]; format?: Format;
    }
  | { type: "row"; blocks: Block[] }
  | { type: "section"; title?: Localized; blocks: Block[] }
  | { type: "tabs"; tabs: { title: Localized; blocks: Block[] }[] }
  /** `test` is a formula without braces, such as `total > 100`. The blocks are only there when it is true. */
  | { type: "if"; test: string; blocks: Block[] };

/**
 * `money` keeps the currency sign in front of it, as in `"{currency}{total}"`; `percent` shows 0.05 as 5%;
 * `bytes` shows 1536 as 1.5 KB.
 */
export type Format = "money" | "date" | "number" | "percent" | "bytes";
