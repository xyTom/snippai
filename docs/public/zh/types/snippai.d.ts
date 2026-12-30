/**
 * Snippai 应用的接口。说明见 https://snip.js.org/zh/guide/app-api
 *
 * Snippai 把 `window.snippai` 注入每个应用页面，应用不需要安装任何依赖。
 * 把这个文件放进你的项目，编辑器就能提示和检查。
 *
 * 三条总规则：
 * 1. 浏览器已有的能力直接用标准写法，这里不重复提供：localStorage、IndexedDB、
 *    canvas、WebCodecs、WebCrypto、WebAssembly、Worker、<input type="file">、拖入文件。
 *    同一个应用的所有页面共用一份 localStorage、IndexedDB 和 navigator.locks。
 * 2. 用户取消不算错误，得到 null，或返回值里的 false。其他做不到的情况抛出 SnippaiError，
 *    用 `error.code` 判断原因。被 `signal` 停止时，抛出标准的 AbortError。
 * 3. 每个方法在卡片、窗口和后台里行为一致。
 *
 * 注释里的标记：
 *   【权限 x】  清单里要声明 x，用户第一次用到时会被询问。
 *   【需点击】  只在用户刚操作过时可用，见 https://snip.js.org/zh/guide/develop-apps#需点击。
 *   【预览】    发布后仍可能调整，其余接口发布后只增不改。
 */

declare global {
  /** 也可以写成 `window.snippai`。 */
  const snippai: Snippai;
  interface Window {
    readonly snippai: Snippai;
  }
}

export interface Snippai {
  // ───────────── 入口 ─────────────
  // 三个处理函数都要在脚本最外层注册，不要等异步操作完成后再注册。

  /**
   * 应用的入口。点按钮、AI 选中、自动运行、外部 AI 调用、打开应用主页，都从这里进来。
   *
   * `display` 为 `"result"` 时，处理函数的 Promise 完成，本次运行就成功结束，不设置结果也可以。
   * 自己画界面时，界面一直保留到用户关闭。抛出的错误由 Snippai 显示，并附上“重试”。
   *
   * @example
   * snippai.onLaunch<"screenshot">(async ({ screenshot }) => { … });
   */
  onLaunch<Input extends InputKind = never, Args = unknown>(handler: (launch: Launch<Input, Args>) => Handled): void;
  /** 只处理某一个动作；清单里有多个动作时用。应用主页的动作名是 `"home"`。 */
  onLaunch<Input extends InputKind = never, Args = unknown>(
    action: string,
    handler: (launch: Launch<Input, Args>) => Handled,
  ): void;

  /**
   * 用户在结果下方的输入框里继续提要求，例如“换成深色背景”。清单里的动作声明了 `ask` 才有输入框。
   * 原来的截图、参数和现在的结果都会重新传入。从记录重新打开后页面是新的，所以不要依赖以前的变量。
   */
  onAsk<Input extends InputKind = never, Args = unknown>(handler: (ask: Ask<Input, Args>) => Handled): void;
  onAsk<Input extends InputKind = never, Args = unknown>(action: string, handler: (ask: Ask<Input, Args>) => Handled): void;

  /** 用户点了清单里 `buttons` 声明的某个按钮。和 `onAsk` 一样，需要的内容都会重新传入。 */
  onButton<Input extends InputKind = never, Args = unknown>(
    id: string,
    handler: (press: Launch<Input, Args> & { readonly current: CurrentResult }) => Handled,
  ): void;

  // ───────────── 结果 ─────────────

  readonly result: {
    /**
     * 设置本次运行的结果。Snippai 负责复制、保存、写入记录，并把它交给流程里的下一个应用。
     * `display` 为 `"result"` 时也负责显示。可以多次调用，后一次完全替换前一次。
     * 在 `ask.kind` 为 `"answer"` 的 `onAsk` 里，只设置这次的回答，Snippai 把它加在原来的结果下面。
     *
     * 传入流时边生成边显示，流结束后 Promise 才完成。
     */
    set(result: Result | UIStream | UIDocument): Promise<void>;
    /** 进度，0 到 1；不知道总量时传 null 和文字。`fetch` 上传大文件时会自动显示进度，不用自己报告。 */
    progress(value: number | null, message?: string): void;
  };

  // ───────────── 截图与图片 ─────────────

  readonly capture: {
    /** 【需点击】让用户框选一块屏幕。取消时为 null。 */
    region(): Promise<Screenshot | null>;
    /** 【需点击】让用户录屏，录完后返回。取消时为 null。 */
    recording(): Promise<Recording | null>;
    /** 【权限 capture】不经用户框选，截取鼠标所在的屏幕。应用的界面要在屏幕上，每次都会提示用户。 */
    screen(): Promise<Screenshot>;
  };

  readonly image: {
    /** 识别图片里的文字。在本机完成，不联网，也不消耗 AI 额度。位置以图片的像素为单位。 */
    readText(image: ImageSource): Promise<{ text: string; lines: { text: string; box: Box }[] }>;
    /** 找出图片里的隐私内容（手机号、邮箱、密钥等），用于打码。在本机完成。 */
    findPrivate(image: ImageSource): Promise<{ areas: { kind: string; box: Box }[] }>;
  };

  // ───────────── AI ─────────────

  /** 【权限 ai】使用用户在 Snippai 里配置的模型。应用拿不到密钥，也不用关心是哪家的模型。 */
  readonly ai: {
    /** 当前模型的能力；用户还没有配置模型时为 null。不需要权限。 */
    model(): Promise<{ name: string; images: boolean; tools: boolean } | null>;
    generateText<Output = unknown>(options: GenerateOptions<Output>): Promise<{ text: string; output: Output }>;
    streamText<Output = unknown>(options: GenerateOptions<Output>): StreamResult<Output>;
    /**
     * 【预览】让 AI 直接生成一个可以操作的界面（GenUI）。
     * AI 只能使用 Snippai 的组件，不会生成或运行代码。
     */
    streamUI(options: StreamUIOptions): UIStream;
  };

  // ───────────── 记录 ─────────────

  readonly history: {
    // 录屏目前不保存为记录，所以这里只会得到截图和文字。
    /**
     * 【需点击】让用户自己挑选记录，按用户选择的顺序返回。取消时为 null。
     * 应用只能看到选中的，所以不需要权限；只在本次运行期间有效。
     */
    pick<Kind extends CaptureKind = CaptureKind>(options?: {
      kind?: Kind | Kind[]; multiple?: boolean;
    }): Promise<Extract<Capture, { kind: Kind }>[] | null>;
    /** 【权限 history】搜索全部记录，最新的在前。 */
    search(options?: HistoryQuery): Promise<{ items: Capture[]; next?: string }>;
    /** 【权限 history】按 id 取一条，已删除时为 null。 */
    get(id: string): Promise<Capture | null>;
    /**
     * 【权限 history】从上次的位置开始，取出之后新增、修改和删除的记录，最早的在前。
     * 不传 `since` 就是全部记录。用来建立和更新自己的索引：应用没有运行时的变化也不会漏。
     * `reset` 为 true 表示位置已失效，本页是从头开始的，请先清空自己的索引。
     */
    changes(options?: { since?: string; limit?: number }): Promise<{
      items: Capture[]; removed: string[]; next: string; hasMore: boolean; reset: boolean;
    }>;
    /** 【权限 history】有新变化时通知，收到后再调用 `changes`。返回取消函数。 */
    onChange(listener: () => void): () => void;
    /** 【需点击】在 Snippai 主窗口里打开这条记录。 */
    open(id: string): Promise<void>;
    /** 【权限 history.write】改标题或标签。不能改原图和其他应用的结果。 */
    update(id: string, changes: { title?: string; tags?: string[] }): Promise<void>;
    /** 【权限 history.write】删除记录。“记录”页会提示用户，30 天内可以恢复。 */
    remove(ids: string[]): Promise<void>;
  };

  // ───────────── 联网 ─────────────

  /**
   * 【权限 network】用法与浏览器的 `fetch` 相同，返回标准的 `Response`，支持流式读取。
   * 请求由 Snippai 发出，所以没有跨域限制。与浏览器不同的地方：
   * 只能访问清单里声明的地址，不带 Cookie 和 `Origin`，重定向原样返回、不自动跟随。
   * `Authorization` 等请求头都可以设置；`Host`、`Cookie`、`Origin`、`Content-Length` 不能设置。
   */
  fetch(url: string | URL, init?: RequestInit): Promise<Response>;

  readonly auth: {
    /** 填给服务商的回调地址。 */
    readonly redirectUrl: string;
    /** 【权限 network】【需点击】在用户的浏览器里打开登录页，返回服务商跳回来的地址。用户没有完成时为 null。 */
    launchWebAuthFlow(url: string | URL): Promise<string | null>;
  };

  // ───────────── 设置与密钥 ─────────────

  /**
   * 本次运行使用的设置，在清单里声明，由用户在 Snippai 里填写，应用不能修改。
   * `secret` 是字符串，在磁盘上加密保存；`folder` 是 `Folder`，没有选择时为 null。
   */
  readonly settings: Settings;
  /** 用户修改设置时通知。返回取消函数。 */
  onSettingsChange(listener: (settings: Settings) => void): () => void;
  /** 【需点击】打开这个应用的设置页，例如密钥失效时。 */
  openSettings(): Promise<void>;

  /** 加密保存运行中得到的内容，例如登录令牌。用户手填的密钥请用 `secret` 类型的设置项。 */
  readonly secrets: {
    get(key: string): Promise<string | null>;
    set(key: string, value: string): Promise<void>;
    delete(key: string): Promise<void>;
  };

  // ───────────── 交给用户 ─────────────

  readonly clipboard: {
    /** 【需点击】写入剪贴板。可以同时给出多种格式，由粘贴的程序选择。 */
    write(content: { text?: string; html?: string; image?: ImageSource }): Promise<void>;
  };

  /**
   * 【需点击】把内容粘贴到用户截图或选中文字时所在的窗口。
   * 原窗口已经不在，或者是终端时，只复制，不粘贴，`pasted` 为 false。
   * 多行文字如果不是 Snippai 正在显示的结果，会先显示给用户确认。
   */
  paste(content: { text?: string; image?: ImageSource }): Promise<{ pasted: boolean }>;

  readonly files: {
    /** 【需点击】让用户选择保存位置。没有大小限制。*/
    save(file: File): Promise<{ saved: boolean }>;
    /** 【需点击】让用户选择一个文件夹，在本次运行期间使用。取消时为 null。长期使用的请用 `folder` 类型的设置项。 */
    pickFolder(options?: { access?: FolderAccess }): Promise<Folder | null>;
  };

  /** 【需点击】弹出菜单，让用户把内容交给另一个应用，例如把图片交给图床。 */
  share(content: { text?: string; image?: ImageSource; files?: File[] }): Promise<{ shared: boolean }>;

  // ───────────── 界面 ─────────────

  readonly ui: {
    readonly theme: "light" | "dark";
    /** 用户的界面语言，例如 `zh-CN`。 */
    readonly locale: string;
    /**
     * 主题或语言变化时通知。返回取消函数。
     * 多数应用用不到：按钮、输入框、表格等普通 HTML 元素默认就是 Snippai 的样式，
     * 颜色和字体也以 `--snippai-*` CSS 变量提供，都会自动切换。
     */
    onChange(listener: () => void): () => void;
    /** 一句短提示，带有应用的名字。后台运行时也会显示。 */
    toast(message: string): void;
    /** 系统通知，带有应用的名字，点击后打开应用的主页。用户可以对单个应用关闭。 */
    notify(notification: { title: string; body?: string }): void;
    /** 【需点击】用浏览器打开网页。除了用户已同意 `network` 访问的地址，每次都会先显示完整地址让用户确认。 */
    openURL(url: string | URL): Promise<{ opened: boolean }>;
    /** 把 Markdown（含公式和代码高亮）显示到页面的一个元素里。内容会被清理，可以放心传入 AI 的回答。 */
    renderMarkdown(element: Element, markdown: string): void;
    /** 关闭当前卡片或窗口。 */
    close(): void;
  };

  /** Snippai 的版本，例如 `1.4.0`。要判断某个接口有没有，直接看它存不存在：`if (snippai.ai.streamUI)`。 */
  readonly version: string;
}

type Handled = void | Promise<void>;

// ═════════════ 截图、文字、录屏 ═════════════

export type CaptureKind = "image" | "text" | "recording";

/** 一条记录。刚截的图、用户挑选的和搜到的都是它，用 `kind` 区分。 */
export type Capture = Screenshot | Recording | TextCapture;

interface CaptureBase {
  /** 记录的 id。流程里上一步改过的图片仍然是同一条记录，id 不变。 */
  readonly id: string;
  readonly createdAt: Date;
  /** 来自哪个程序；系统不提供时为 null。 */
  readonly source: Source | null;
  readonly title: string;
  readonly tags: readonly string[];
  /** 选中的原文，或图片里已识别出的文字。还没有识别时为 null，可以用 `image.readText()`。 */
  readonly text: string | null;
  /** 小预览图，可以直接用于 `<img src>`。 */
  readonly thumbnail?: string;
  /** 各个应用对它的处理结果，最近的在前。【权限 history】没有权限时是空的。 */
  readonly results: readonly { app: string; text: string; createdAt: Date }[];
  /** 原文件：截图是 PNG，录屏是 MP4，用户拖进来的视频保持原样，文字是纯文本。文件名由标题和时间组成。 */
  file(): Promise<File>;
}

/** 宽高都是像素。`scale` 是每个屏幕点对应几个像素，Retina 屏为 2。 */
export interface Screenshot extends CaptureBase {
  readonly kind: "image";
  readonly width: number;
  readonly height: number;
  readonly scale: number;
}

/** `duration` 的单位是秒。 */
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
  /** 显示用的程序名，会随系统语言变化。 */
  readonly app: string;
  /** 固定的标识，用来判断是哪个程序：macOS 是 bundle id，Windows 是程序文件名，Linux 是窗口类名。 */
  readonly id: string;
  readonly title: string;
}

/** 凡是要图片的地方，都可以直接传一条截图记录。 */
export type ImageSource = Blob | Screenshot;

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

// ═════════════ 启动 ═════════════

export type InputKind = "screenshot" | "text" | "recording" | "files";

interface Inputs {
  /** 截图。用户拖进来或粘贴的图片也从这里传入，此时 `source` 为 null。 */
  screenshot: Screenshot;
  /** 选中的文字。流程里上一个应用输出的文字或链接也从这里传入。 */
  text: string;
  recording: Recording;
  /** 用户拖进来的其他文件，或流程里上一个应用输出的文件。 */
  files: File[];
}

interface LaunchBase<Args> {
  /** 本次运行的编号，重试时不变。用来避免重复创建外部记录。 */
  readonly id: string;
  /** 清单里动作的 id；打开应用主页时为 `"home"`。 */
  readonly action: string;
  /**
   * 谁启动的：
   * - `user`   用户点了按钮、标签、快捷键、流程，或打开了主页
   * - `pick`   AI 把它排在第一位，自动打开
   * - `auto`   截图或录屏完成后自动运行
   * - `agent`  外部 AI（如 Claude Code）通过 MCP 调用
   */
  readonly trigger: "user" | "pick" | "auto" | "agent";
  /** 内容来自哪个程序；不知道时为 null。 */
  readonly source: Source | null;
  /**
   * 本次要处理的全部截图，按用户选择的顺序，`screenshot` 是第一张。
   * 清单里没有声明 `multiple` 时最多一张；输入不是截图时为空。
   */
  readonly screenshots: readonly Screenshot[];
  /** AI 按清单里 `schema` 填好的内容。没有声明 `schema`，或没有可用的模型时为 null。 */
  readonly args: Args | null;
  /**
   * 从记录重新打开时，上次通过 `result.set({ data })` 保存的内容。
   * 只有自己画界面的应用会遇到：应当直接显示它，不要重新执行。
   */
  readonly saved?: unknown;
  /** 用户关闭、重新运行或停止时触发。传给 `fetch` 和 AI 方法即可一起停止。 */
  readonly signal: AbortSignal;
}

/**
 * 类型参数写清单里 `input` 的内容。声明了多种时，每次只有其中一种，用 `if (launch.text)` 区分。
 */
export type Launch<Input extends InputKind = never, Args = unknown> = LaunchBase<Args> &
  ([Input] extends [never] ? { readonly [K in InputKind]?: Inputs[K] } : OneOf<Input>);
type OneOf<Input extends InputKind> = {
  [K in Input]: { readonly [P in K]: Inputs[P] } & { readonly [P in Exclude<InputKind, K>]?: undefined };
}[Input];

export type Ask<Input extends InputKind = never, Args = unknown> = Launch<Input, Args> & {
  /** 用户这次输入的内容。 */
  readonly question: string;
  readonly current: CurrentResult;
  /** 之前的提问和当时得到的文字，最早的在前。 */
  readonly earlier: readonly { question: string; text: string }[];
};

// ═════════════ 结果 ═════════════

export interface Result {
  /** 文字。可以传 `streamText` 的 `textStream`，边生成边显示。 */
  text?: string | AsyncIterable<string>;
  /** `text` 是 Markdown（支持数学公式）时写 `"markdown"`，默认按纯文本显示。 */
  format?: "plain" | "markdown";
  /** 一个网址，例如图床返回的地址。用户可以选择复制成链接、Markdown 或 HTML。 */
  link?: string;
  /** 图片。之后的复制、保存和分享都用这一张，记录里保留原图。 */
  image?: Blob;
  /** 其他文件，例如 GIF、PDF、视频。 */
  files?: File[];
  /**
   * 结构化数据，最大 1 MB，随记录保存。清单里声明了 `view` 时只按它显示，
   * 这时 `text` 用来复制和传给下一个应用，也要显示它就在 `view` 里写 `{$text}`；
   * 没有 `view` 时不显示，但清单里的 `buttons` 可以引用。自己画界面时用来恢复现场（见 `launch.saved`）。
   */
  data?: Record<string, unknown>;
}

/** 现在显示的结果。用户在界面上改过的值也包含在 `data` 里。 */
export interface CurrentResult {
  /** 没有文字时为空字符串。 */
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
  /** 多轮对话；和 `prompt` 二选一。 */
  messages?: { role: "user" | "assistant"; content: string; images?: ImageSource[] }[];
  /** 系统提示词。 */
  instructions?: string;
  /** 和 `prompt` 一起发送的图片。 */
  images?: ImageSource[];
  /** 要求返回符合此 JSON Schema 的数据，放在 `output` 里。 */
  schema?: JSONSchema<Output>;
  /** AI 可以调用的函数。函数在应用里执行，结果自动交还给 AI。 */
  tools?: Record<string, Tool>;
  /** 最多来回几轮，默认 10。 */
  maxSteps?: number;
  signal?: AbortSignal;
}

export interface Tool<Input = unknown> {
  description: string;
  inputSchema: JSONSchema<Input>;
  /** 返回文字或可以转成 JSON 的数据。返回图片时，AI 能直接看到图。 */
  execute(input: Input): unknown | Promise<unknown>;
}

export interface StreamResult<Output = unknown> {
  readonly textStream: AsyncIterable<string>;
  readonly text: Promise<string>;
  readonly output: Promise<Output>;
}

/** 标准的 JSON Schema 对象。类型参数只用来推断结果的类型。 */
export type JSONSchema<_Type = unknown> = { readonly [key: string]: unknown };

/** 【预览】 */
export interface StreamUIOptions {
  /** 要什么样的界面。 */
  prompt: string;
  images?: ImageSource[];
  text?: string;
  /** 界面要用到的现成数据。AI 只负责排版，不会抄错数字。 */
  data?: Record<string, unknown>;
  /** 在这个界面的基础上修改。 */
  change?: UIDocument;
  signal?: AbortSignal;
}

/** 【预览】正在生成的界面。直接交给 `result.set()` 即可边生成边显示。 */
export interface UIStream {
  readonly document: Promise<UIDocument>;
}

/** 与清单里的 `view` 是同一种格式，所以生成的界面可以直接存成一个应用。 */
export interface UIDocument {
  view: import("./manifest").Block[];
  data: Record<string, unknown>;
  computed?: Record<string, string>;
}

// ═════════════ 记录与文件夹 ═════════════

export interface HistoryQuery {
  /** 搜索标题、文字、结果和标签。 */
  query?: string;
  kind?: CaptureKind;
  /** 来自哪个程序，写 `source.id`。 */
  app?: string;
  tag?: string;
  from?: Date;
  to?: Date;
  /** 每页数量，默认 50，最多 200。 */
  limit?: number;
  /** 上一页返回的 `next`。 */
  cursor?: string;
}

/**
 * - `write`  存入新文件，只能读写自己存入的文件。默认值。
 * - `read`   还能读取文件夹里的全部内容。
 */
export type FolderAccess = "write" | "read";

/** 用户选定的文件夹。不能写入隐藏文件和可执行文件。 */
export interface Folder {
  readonly name: string;
  /** 包括子文件夹里的文件，路径写成 `a/b.png`。 */
  list(): Promise<{ path: string; size: number; modifiedAt: Date }[]>;
  /** 不存在时为 null。 */
  read(path: string): Promise<File | null>;
  /** 自动创建子文件夹。已有同名文件时改名保存，返回实际的路径。`overwrite` 只能覆盖自己存入的文件。 */
  write(path: string, data: Blob | string, options?: { overwrite?: boolean }): Promise<{ path: string }>;
  /** 在访达或资源管理器里显示。 */
  reveal(path?: string): Promise<void>;
}

/** 每一项的类型由清单里的 `type` 决定，所以这里不限定。 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Settings = Readonly<Record<string, any>>;

// ═════════════ 错误 ═════════════

export interface SnippaiError extends Error {
  readonly code:
    /** 清单里没有声明这个权限或地址。 */
    | "not_declared"
    /** 用户拒绝了权限。不会再次弹窗，可以提示用户去设置里打开。 */
    | "denied"
    /** 需要用户先点击。 */
    | "needs_click"
    /** 当前做不到：没有配置模型、模型不支持图片、系统不支持等。 */
    | "unavailable"
    /** 超出大小、时间、次数或用户设定的 AI 用量。 */
    | "limit"
    /** 网络或服务商出错。 */
    | "network"
    /** 参数不对，包括不允许设置的请求头。 */
    | "invalid";
}
