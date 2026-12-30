/**
 * The interface of Snippai Apps. Explained at https://snip.js.org/guide/app-api
 *
 * Snippai puts `window.snippai` into every page of an App; there is nothing to install.
 * Add this file to your project, and your editor completes and checks your code.
 *
 * Three rules hold everywhere:
 * 1. What browsers already have is used as it is and not offered again: localStorage, IndexedDB,
 *    canvas, WebCodecs, WebCrypto, WebAssembly, workers, <input type="file">, dropped files.
 *    All pages of an App share one localStorage, IndexedDB and navigator.locks.
 * 2. When the user cancels, that is no error: you get null, or false in the returned value. Everything else
 *    that cannot be done throws a SnippaiError, whose `error.code` says why. Stopped by a `signal`, it is the usual AbortError.
 * 3. A method does the same in a card, a window and the background.
 *
 * Marks in the comments:
 *   [permission x]  the manifest has to declare x; the user is asked the first time it is used.
 *   [click]         only works right after the user did something, see https://snip.js.org/guide/develop-apps#what-needs-a-click
 *   [preview]       may still change. Everything else is only ever added to.
 */

declare global {
  /** The same as `window.snippai`. */
  const snippai: Snippai;
  interface Window {
    readonly snippai: Snippai;
  }
}

export interface Snippai {
  // ───────────── Entry points ─────────────
  // Register all three at the top of your script, not after something asynchronous.

  /**
   * Where an App starts, whether by a button, AI, itself, another AI tool, or its page in the sidebar.
   *
   * With `display: "result"` the run has succeeded once the promise of the handler is done, with or without a result.
   * A page of your own stays until the user closes it. Snippai shows an error you throw, with a button to try again.
   *
   * @example
   * snippai.onLaunch<"screenshot">(async ({ screenshot }) => { … });
   */
  onLaunch<Input extends InputKind = never, Args = unknown>(handler: (launch: Launch<Input, Args>) => Handled): void;
  /** For one action, when the manifest has several. The page in the sidebar has the action `"home"`. */
  onLaunch<Input extends InputKind = never, Args = unknown>(
    action: string,
    handler: (launch: Launch<Input, Args>) => Handled,
  ): void;

  /**
   * The user asked for more in the text field below the result, such as "use a dark background". Only for actions with `ask`.
   * The input, the arguments and the present result are handed over again. Opened from the records it is a new page,
   * so do not rely on variables of before.
   */
  onAsk<Input extends InputKind = never, Args = unknown>(handler: (ask: Ask<Input, Args>) => Handled): void;
  onAsk<Input extends InputKind = never, Args = unknown>(action: string, handler: (ask: Ask<Input, Args>) => Handled): void;

  /** The user clicked one of the `buttons` in the manifest. As with `onAsk`, everything it needs is handed over again. */
  onButton<Input extends InputKind = never, Args = unknown>(
    id: string,
    handler: (press: Launch<Input, Args> & { readonly current: CurrentResult }) => Handled,
  ): void;

  // ───────────── Result ─────────────

  readonly result: {
    /**
     * Sets the result of this run. Snippai copies and saves it, keeps it in the records and hands it to the next App of a flow.
     * With `display: "result"` it also shows it. Can be called again; the last result replaces the ones before.
     * In an `onAsk` with `ask.kind` `"answer"`, set only this answer; Snippai adds it below the result.
     *
     * A stream is shown while it comes in, and the promise is done once it has ended.
     */
    set(result: Result | UIStream | UIDocument): Promise<void>;
    /** From 0 to 1, or null and a message when the total is not known. A large upload with `fetch` shows its progress by itself. */
    progress(value: number | null, message?: string): void;
  };

  // ───────────── Captures and images ─────────────

  readonly capture: {
    /** [click] Lets the user choose an area of the screen. Null when they cancel. */
    region(): Promise<Screenshot | null>;
    /** [click] Lets the user record the screen, and returns the recording. Null when they cancel. */
    recording(): Promise<Recording | null>;
    /** [permission capture] Captures the screen under the pointer without the user choosing. Something of the App has to be on screen, and the user is told each time. */
    screen(): Promise<Screenshot>;
  };

  readonly image: {
    /** Reads the text in an image, on this computer: no network, no AI. Places are in pixels of the image. */
    readText(image: ImageSource): Promise<{ text: string; lines: { text: string; box: Box }[] }>;
    /** Finds private info in an image, such as phone numbers, email addresses and keys, to cover it. On this computer. */
    findPrivate(image: ImageSource): Promise<{ areas: { kind: string; box: Box }[] }>;
  };

  // ───────────── AI ─────────────

  /** [permission ai] The model the user has set up in Snippai. The App never gets its key, and need not care whose model it is. */
  readonly ai: {
    /** What the present model can do; null when none is set up. Needs no permission. */
    model(): Promise<{ name: string; images: boolean; tools: boolean } | null>;
    generateText<Output = unknown>(options: GenerateOptions<Output>): Promise<{ text: string; output: Output }>;
    streamText<Output = unknown>(options: GenerateOptions<Output>): StreamResult<Output>;
    /**
     * [preview] Has AI build a view the user can work with.
     * AI can only use the blocks of Snippai; it neither writes nor runs code.
     */
    streamUI(options: StreamUIOptions): UIStream;
  };

  // ───────────── Records ─────────────

  readonly history: {
    // Recordings are not kept in the records for now, so these are captures and texts.
    /**
     * [click] Lets the user pick records, returned in the order they were picked. Null when they cancel.
     * The App only sees what was picked, so this needs no permission. It lasts for this run.
     */
    pick<Kind extends CaptureKind = CaptureKind>(options?: {
      kind?: Kind | Kind[]; multiple?: boolean;
    }): Promise<Extract<Capture, { kind: Kind }>[] | null>;
    /** [permission history] Searches all records, the newest first. */
    search(options?: HistoryQuery): Promise<{ items: Capture[]; next?: string }>;
    /** [permission history] One record by its id; null when it is gone. */
    get(id: string): Promise<Capture | null>;
    /**
     * [permission history] The records added, changed and deleted since a position, the earliest first.
     * All of them without `since`. For keeping an index of your own: nothing is missed while the App does not run.
     * `reset` means the position is no longer valid and this page starts over: empty your index first.
     */
    changes(options?: { since?: string; limit?: number }): Promise<{
      items: Capture[]; removed: string[]; next: string; hasMore: boolean; reset: boolean;
    }>;
    /** [permission history] Tells you that there are changes; then call `changes`. Returns a function that ends it. */
    onChange(listener: () => void): () => void;
    /** [click] Opens the record in the main window. */
    open(id: string): Promise<void>;
    /** [permission history.write] Changes the title or the tags. The capture itself and the results of other Apps cannot be changed. */
    update(id: string, changes: { title?: string; tags?: string[] }): Promise<void>;
    /** [permission history.write] Deletes records. The user is told on the Records page and can restore them there for 30 days. */
    remove(ids: string[]): Promise<void>;
  };

  // ───────────── Network ─────────────

  /**
   * [permission network] Used like the `fetch` of the browser, with a standard `Response` that can be streamed.
   * Snippai sends the request, so CORS does not apply. Unlike in a browser:
   * it only reaches the addresses in the manifest, sends no cookies and no `Origin`, and returns a redirect instead of following it.
   * Headers such as `Authorization` can be set; `Host`, `Cookie`, `Origin` and `Content-Length` cannot.
   */
  fetch(url: string | URL, init?: RequestInit): Promise<Response>;

  readonly auth: {
    /** The callback address to give to the service. */
    readonly redirectUrl: string;
    /** [permission network] [click] Opens a sign-in page in the user's browser and returns the address the service came back with. Null when the user did not finish. */
    launchWebAuthFlow(url: string | URL): Promise<string | null>;
  };

  // ───────────── Settings and secrets ─────────────

  /**
   * The settings of this run: declared in the manifest, filled in by the user in Snippai, read-only for the App.
   * A `secret` is a string, kept encrypted on disk; a `folder` is a `Folder`, or null while none is chosen.
   */
  readonly settings: Settings;
  /** The user changed a setting. Returns a function that ends it. */
  onSettingsChange(listener: (settings: Settings) => void): () => void;
  /** [click] Opens the settings of this App, for example when a key has expired. */
  openSettings(): Promise<void>;

  /** Keeps what you get while running encrypted, such as a token from signing in. For a key the user enters, use a setting of type `secret`. */
  readonly secrets: {
    get(key: string): Promise<string | null>;
    set(key: string, value: string): Promise<void>;
    delete(key: string): Promise<void>;
  };

  // ───────────── To the user ─────────────

  readonly clipboard: {
    /** [click] Writes to the clipboard. With several formats, the program it is pasted into takes the one it wants. */
    write(content: { text?: string; html?: string; image?: ImageSource }): Promise<void>;
  };

  /**
   * [click] Pastes into the window the user captured or selected text in.
   * When that window is gone, or is a terminal, it only copies and `pasted` is false.
   * Text of several lines that is not the result on display is shown to the user first.
   */
  paste(content: { text?: string; image?: ImageSource }): Promise<{ pasted: boolean }>;

  readonly files: {
    /** [click] Lets the user choose where to save a file of any size. */
    save(file: File): Promise<{ saved: boolean }>;
    /** [click] Lets the user choose a folder for this run. Null when they cancel. For one that is used again and again, use a setting of type `folder`. */
    pickFolder(options?: { access?: FolderAccess }): Promise<Folder | null>;
  };

  /** [click] A menu to hand the content to another App, such as an image to an image host. */
  share(content: { text?: string; image?: ImageSource; files?: File[] }): Promise<{ shared: boolean }>;

  // ───────────── Interface ─────────────

  readonly ui: {
    readonly theme: "light" | "dark";
    /** The language of the user's interface, such as `en` or `zh-CN`. */
    readonly locale: string;
    /**
     * The theme or the language changed. Returns a function that ends it.
     * Most Apps do not need it: plain buttons, inputs and tables already look like Snippai, and its colors and fonts are there
     * as `--snippai-*` CSS variables. All of it follows by itself.
     */
    onChange(listener: () => void): () => void;
    /** A short message, with the name of the App. Also shown while it runs in the background. */
    toast(message: string): void;
    /** A system notification with the name of the App; a click opens the App. The user can turn them off for an App. */
    notify(notification: { title: string; body?: string }): void;
    /** [click] Opens a web page in the browser. The user is shown the full address first each time, except for addresses they have allowed under `network`. */
    openURL(url: string | URL): Promise<{ opened: boolean }>;
    /** Shows Markdown, with math and highlighted code, in an element of the page. It is cleaned, so the answer of an AI can be passed in as it is. */
    renderMarkdown(element: Element, markdown: string): void;
    /** Closes this card or window. */
    close(): void;
  };

  /** The version of Snippai, such as `1.4.0`. To see whether something is there, look for it: `if (snippai.ai.streamUI)`. */
  readonly version: string;
}

type Handled = void | Promise<void>;

// ═════════════ Captures, texts, recordings ═════════════

export type CaptureKind = "image" | "text" | "recording";

/** A capture. What was just captured, what the user picked and what was found are all this; `kind` tells them apart. */
export type Capture = Screenshot | Recording | TextCapture;

interface CaptureBase {
  /** Its id in the records. An image that an earlier step of a flow has changed is still the same record, with the same id. */
  readonly id: string;
  readonly createdAt: Date;
  /** The program it comes from; null when the system does not say. */
  readonly source: Source | null;
  readonly title: string;
  readonly tags: readonly string[];
  /** The selected text, or the text read from the image. Null while it has not been read; use `image.readText()`. */
  readonly text: string | null;
  /** A small picture for `<img src>`. */
  readonly thumbnail?: string;
  /** What Apps made of it, the latest first. [permission history] Empty without the permission. */
  readonly results: readonly { app: string; text: string; createdAt: Date }[];
  /** The original: PNG for a capture, MP4 for a recording, a dropped video as it was, plain text for a text. Its name is made of the title and the time. */
  file(): Promise<File>;
}

/** Width and height are in pixels. `scale` is how many pixels a point of the screen has, 2 on a Retina display. */
export interface Screenshot extends CaptureBase {
  readonly kind: "image";
  readonly width: number;
  readonly height: number;
  readonly scale: number;
}

/** `duration` is in seconds. */
export interface Recording extends CaptureBase {
  readonly kind: "recording";
  readonly width: number;
  readonly height: number;
  readonly duration: number;
}

export interface TextCapture extends CaptureBase {
  readonly kind: "text";
  readonly text: string;
}

export interface Source {
  /** The name of the program, in the language of the system. */
  readonly app: string;
  /** What to tell programs apart by: the bundle id on macOS, the name of the program file on Windows, the window class on Linux. */
  readonly id: string;
  readonly title: string;
}

/** Wherever an image is wanted, a capture will do. */
export type ImageSource = Blob | Screenshot;

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

// ═════════════ Launch ═════════════

export type InputKind = "screenshot" | "text" | "recording" | "files";

interface Inputs {
  /** A capture. An image the user dropped or pasted comes as one too, with `source` null. */
  screenshot: Screenshot;
  /** The selected text. In a flow, also the text or the link of the App before. */
  text: string;
  recording: Recording;
  /** Other files the user dropped, or the files of the App before in a flow. */
  files: File[];
}

interface LaunchBase<Args> {
  /** The number of this run. It stays the same when the user tries again, so you can keep from creating something twice. */
  readonly id: string;
  /** The id of the action in the manifest; `"home"` for the page in the sidebar. */
  readonly action: string;
  /**
   * Who started it:
   * - `user`   the user: a button, a tab, a shortcut, a flow, or the page in the sidebar
   * - `pick`   AI put it first, and it opened by itself
   * - `auto`   it ran by itself after a capture or a recording
   * - `agent`  another AI tool, such as Claude Code, through MCP
   */
  readonly trigger: "user" | "pick" | "auto" | "agent";
  /** The program the content comes from; null when it is not known. */
  readonly source: Source | null;
  /**
   * All captures of this run, in the order the user picked them; `screenshot` is the first.
   * At most one without `multiple` in the manifest, none when the input is something else.
   */
  readonly screenshots: readonly Screenshot[];
  /** What AI filled in for `schema`. Null without a `schema`, or without a model. */
  readonly args: Args | null;
  /**
   * Opened again from the records: what was kept with `result.set({ data })`.
   * Only pages of your own get this. Show it as it is, and do not do the work again.
   */
  readonly saved?: unknown;
  /** Fires when the user closes, runs again or stops. Pass it to `fetch` and to AI, and they stop with it. */
  readonly signal: AbortSignal;
}

/**
 * The type parameter is the `input` of the manifest. With several kinds a run has one of them: tell them apart with `if (launch.text)`.
 */
export type Launch<Input extends InputKind = never, Args = unknown> = LaunchBase<Args> &
  ([Input] extends [never] ? { readonly [K in InputKind]?: Inputs[K] } : OneOf<Input>);
type OneOf<Input extends InputKind> = {
  [K in Input]: { readonly [P in K]: Inputs[P] } & { readonly [P in Exclude<InputKind, K>]?: undefined };
}[Input];

export type Ask<Input extends InputKind = never, Args = unknown> = Launch<Input, Args> & {
  /** What the user wrote. */
  readonly question: string;
  readonly current: CurrentResult;
  /** What they asked before and the text they got, the earliest first. */
  readonly earlier: readonly { question: string; text: string }[];
};

// ═════════════ Result ═════════════

export interface Result {
  /** Text. Pass the `textStream` of `streamText` to show it while it is written. */
  text?: string | AsyncIterable<string>;
  /** `"markdown"` when `text` is Markdown, which can have math. Plain text by default. */
  format?: "plain" | "markdown";
  /** A web address, such as the one an image host returns. The user can copy it as a link, Markdown or HTML. */
  link?: string;
  /** An image. It is what gets copied, saved and shared from then on; the records keep the original. */
  image?: Blob;
  /** Other files, such as a GIF, a PDF or a video. */
  files?: File[];
  /**
   * Structured data of up to 1 MB, kept with the record. With a `view` in the manifest, only that is shown;
   * `text` is then what gets copied and handed on, and `{$text}` in the `view` shows it.
   * Without a `view` it is not shown, but `buttons` can use it. A page of your own comes back with it, see `launch.saved`.
   */
  data?: Record<string, unknown>;
}

/** The result on display. `data` includes what the user has changed in it. */
export interface CurrentResult {
  /** An empty string when there is no text. */
  readonly text: string;
  readonly format?: "plain" | "markdown";
  readonly link?: string;
  readonly image?: Blob;
  readonly files?: File[];
  readonly data?: Record<string, unknown>;
  readonly ui?: UIDocument;
}

// ═════════════ AI ═════════════

export interface GenerateOptions<Output = unknown> {
  prompt?: string;
  /** A conversation, in place of `prompt`. */
  messages?: { role: "user" | "assistant"; content: string; images?: ImageSource[] }[];
  /** The system prompt. */
  instructions?: string;
  /** Images to send with `prompt`. */
  images?: ImageSource[];
  /** Asks for data that fits this JSON Schema, returned as `output`. */
  schema?: JSONSchema<Output>;
  /** Functions the AI can call. They run in the App, and what they return goes back to the AI. */
  tools?: Record<string, Tool>;
  /** How many rounds at most; 10 by default. */
  maxSteps?: number;
  signal?: AbortSignal;
}

export interface Tool<Input = unknown> {
  description: string;
  inputSchema: JSONSchema<Input>;
  /** Returns text, or data that can be written as JSON. An image it returns can be seen by the AI. */
  execute(input: Input): unknown | Promise<unknown>;
}

export interface StreamResult<Output = unknown> {
  readonly textStream: AsyncIterable<string>;
  readonly text: Promise<string>;
  readonly output: Promise<Output>;
}

/** A standard JSON Schema. The type parameter only serves to infer the type of the result. */
export type JSONSchema<_Type = unknown> = { readonly [key: string]: unknown };

/** [preview] */
export interface StreamUIOptions {
  /** What the view should be. */
  prompt: string;
  images?: ImageSource[];
  text?: string;
  /** Data the view is to use. AI only lays it out, so no number is copied wrongly. */
  data?: Record<string, unknown>;
  /** The view to change. */
  change?: UIDocument;
  signal?: AbortSignal;
}

/** [preview] A view being built. Pass it to `result.set()` to show it while it is built. */
export interface UIStream {
  readonly document: Promise<UIDocument>;
}

/** The same format as `view` in the manifest, so a view that was built can be kept as an App. */
export interface UIDocument {
  view: import("./manifest").Block[];
  data: Record<string, unknown>;
  computed?: Record<string, string>;
}

// ═════════════ Records and folders ═════════════

export interface HistoryQuery {
  /** Looks in titles, texts, results and tags. */
  query?: string;
  kind?: CaptureKind;
  /** The program it comes from, by `source.id`. */
  app?: string;
  tag?: string;
  from?: Date;
  to?: Date;
  /** How many on a page: 50 by default, 200 at most. */
  limit?: number;
  /** The `next` of the page before. */
  cursor?: string;
}

/**
 * - `write`  saves new files; only files it saved itself can be read and changed. The default.
 * - `read`   can also read everything in the folder.
 */
export type FolderAccess = "write" | "read";

/** A folder the user chose. Hidden files and programs cannot be written. */
export interface Folder {
  readonly name: string;
  /** With the files in folders below it, as `a/b.png`. */
  list(): Promise<{ path: string; size: number; modifiedAt: Date }[]>;
  /** Null when there is no such file. */
  read(path: string): Promise<File | null>;
  /** Creates folders as needed. When the name is taken, it is saved under another one, and the actual path is returned. `overwrite` only works on files it saved itself. */
  write(path: string, data: Blob | string, options?: { overwrite?: boolean }): Promise<{ path: string }>;
  /** Shows it in Finder or File Explorer. */
  reveal(path?: string): Promise<void>;
}

/** The type of each comes from its `type` in the manifest, so it is not narrowed here. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Settings = Readonly<Record<string, any>>;

// ═════════════ Errors ═════════════

export interface SnippaiError extends Error {
  readonly code:
    /** The manifest does not declare this permission or address. */
    | "not_declared"
    /** The user refused. They are not asked again; you can tell them where to allow it. */
    | "denied"
    /** The user has to click first. */
    | "needs_click"
    /** Not possible at present: no model, a model that takes no images, a system that cannot do it. */
    | "unavailable"
    /** Past a limit of size, time, number, or the AI use the user has set. */
    | "limit"
    /** The network or the service failed. */
    | "network"
    /** The parameters are wrong, which includes headers that cannot be set. */
    | "invalid";
}
