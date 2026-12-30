/** Snippai 应用的 `manifest.json`。说明见 https://snip.js.org/zh/guide/app-manifest */

/** 一个字符串，或每种语言一个：`{ "en": "Upload", "zh": "上传" }`。 */
export type Localized = string | { [language: string]: string };

export interface Manifest {
  /**
   * `作者.名称`，例如 `xytom.image-host`。两部分都只能用小写字母、数字和连字符。
   * 上架时绑定你的 GitHub 账号，以后改了用户名也不受影响。发布后不能改。
   * `app` 和 `snippai` 不能用作作者，Windows 保留的设备名（例如 `con`、`com1`）也不能。
   */
  id: string;
  name: Localized;
  /** `主.次.修订`，例如 `1.2.0`，不能有前导零。 */
  version: string;
  /** 最低要求的接口版本。用了更新版本才有、又不是必需的字段时，不用提高它。 */
  sdk: 1;
  /** 一句话说明，显示在市场和列表里。 */
  summary: Localized;
  /** Snippai 图标库里的名字，或应用里的一个 SVG、PNG 文件。 */
  icon: string;
  /** 图标的底色。不写时按 id 自动选一个，每次都相同。用自己的图标文件时没有作用。 */
  color?: "blue" | "teal" | "green" | "indigo" | "purple" | "rose" | "red" | "orange" | "ink";
  homepage?: string;
  /** 应用页面，例如 `index.html`。不写代码的应用没有这一项。 */
  main?: string;
  /** 应用能做的事。`actions` 和 `home` 至少要有一个。 */
  actions?: Action[];
  /** 在主窗口侧栏里有自己的页面。需要 `main`。 */
  home?: { title: Localized };
  settings?: Setting[];
  permissions?: Permissions;
}

export interface Action {
  /** 小写字母、数字和连字符；不能用 `home`。 */
  id: string;
  title: Localized;
  /**
   * 能处理什么。写了多种时，每次只会收到其中一种；同时有几种时，取写在前面的。
   * 用户手上没有时，Snippai 会先让用户截图、选文件或挑选记录，应用不用处理。
   */
  input: ("screenshot" | "text" | "recording" | "files")[];
  /** 一次处理多张截图，例如拼图。不写时，选了多张会逐张运行：文字和链接按行合并，图片和文件放在一起。 */
  multiple?: boolean;
  /** `files` 接受的类型，写法与 `<input accept>` 相同，例如 `[".pdf"]`。 */
  accept?: string[];
  /** 产出什么，用来判断能和哪些应用串成流程。 */
  output?: ("text" | "link" | "image" | "files")[];

  // ── 什么时候出现（可以同时写多个，满足任意一个就出现）──

  /** 让 AI 判断：写清楚什么内容适合用它，例如“图片里有小票或发票”。最多 300 字。 */
  when?: string;
  /** 不用 AI，直接按规则匹配，马上显示一个标签，用户点了才运行。两项都写时要同时满足。 */
  match?: {
    /** 选中的文字或图片里识别出的文字符合这个正则。 */
    text?: string;
    /** 来自这些程序，写 `source.id`，例如 `["com.apple.Terminal", "WindowsTerminal.exe"]`。 */
    app?: string[];
  };
  /** 固定显示一个按钮：截图工具栏、选中文字的卡片、截图结果卡片、录屏完成后、记录里。 */
  appearsIn?: ("capture" | "selection" | "result" | "recording" | "history")[];
  /** 支持在截图或录屏完成后自动运行（看 `input`）。默认关闭，由用户打开。只能用于 `display: "result"`。 */
  auto?: boolean;
  /** 支持外部 AI（如 Claude Code）通过 MCP 调用。默认关闭，由用户打开。只能用于 `display: "result"`。 */
  agent?: boolean;

  // ── 怎么处理 ──

  /**
   * - `ai`   AI 按 `schema` 填写，直接用 `view` 显示，不运行代码。没有 `main` 时的默认值。
   * - `code` 运行 `main` 里的代码。有 `main` 时的默认值。
   */
  run?: "ai" | "code";
  /**
   * AI 要填写的内容，JSON Schema。写了就会在运行前先让 AI 填好；`code` 时放在 `launch.args` 里。
   * 由 Snippai 填写，所以不需要 `ai` 权限。
   */
  schema?: { [key: string]: unknown };

  // ── 怎么显示 ──

  /**
   * - `result` Snippai 显示结果，应用在后台运行。默认值。
   * - `card`   在截图旁的卡片里显示应用自己的界面，高度跟随内容。
   * - `window` 在独立的大窗口里显示应用自己的界面。
   */
  display?: "result" | "card" | "window";
  /** Snippai 用这些组件显示数据。数据来自 AI 填写的内容，或 `result.set({ data })`。 */
  view?: Block[];
  /** `view` 用到、但数据里没有的初始值，例如滑块的起始位置。 */
  defaults?: { [key: string]: unknown };
  /** 算出来的值，写算式，不加大括号，例如 `{ "monthly": "rate / 1200" }`。可以引用写在前面的，用法和数据里的值相同。 */
  computed?: { [key: string]: string };
  /** 结果下方的按钮。复制和保存按钮由结果自动得到，不用写。三种显示方式都可以用。 */
  buttons?: Button[];
  /**
   * 结果下方的输入框，让用户继续提要求。三种显示方式都可以用。
   * `change` 修改结果，`answer` 在下面追加回答。`run: "ai"` 时由 Snippai 处理，`code` 时交给 `onAsk`。
   */
  ask?: { kind: "change" | "answer"; suggestions?: Localized[] };
  /**
   * `onLaunch` 完成后接着做什么。用户可以改。只用于 `display: "result"`，默认 `show`。
   * - `copy`  按 link、text、image、files 的顺序，复制第一个有的；有好几个文件时不复制
   * - `paste` 填回原来的窗口
   * - `save`  让用户选择保存位置
   *
   * 自动运行时不弹出卡片，只提示一句：`copy` 只在用户没有复制过别的内容时执行，
   * `save` 存到用户打开自动运行时选定的文件夹，`paste` 不执行。
   * 在流程里只有最后一步执行。外部 AI 调用时不执行。
   */
  after?: "show" | "copy" | "paste" | "save";
}

/**
 * `copy`、`open`、`save` 由 Snippai 直接完成；都不写时交给代码里的 `onButton(id)`。
 * 文字里可以用和 `view` 一样的占位符。
 */
export interface Button {
  id: string;
  title: Localized;
  primary?: boolean;
  /** 算式，成立时才显示，例如 `!url` 表示数据里还没有 `url`。 */
  if?: string;
  copy?: string;
  open?: string;
  save?: "txt" | "md" | "csv" | "xlsx" | "ics" | "svg";
}

/** 每一项的 `why` 说明用来做什么，会以“开发者说明”显示给用户。 */
export interface Permissions {
  /**
   * `hosts` 的写法，最多 20 条，每条不超过 200 个字符：
   * - `https://api.example.com/v1/*`  固定地址
   * - `https://*.example.com/*`       包括子域名；多人共用的域名（如 `*.github.io`）不允许这样写
   * - `{endpoint}`                    用户在 `address` 类型的设置项里填写的地址，包括它下面的所有路径，
   *                                   可以是本机或局域网；没有填写时等于没有这一项
   * - `*`                             任意地址，每个新网站都会询问；本机和局域网的地址总是单独询问
   */
  network?: { hosts: string[]; why: Localized };
  /** 使用用户的 AI 模型。 */
  ai?: { why: Localized };
  /** 读取全部记录。 */
  history?: { why: Localized };
  /** 修改和删除记录。 */
  "history.write"?: { why: Localized };
  /** 不经用户框选直接截屏。 */
  capture?: { why: Localized };
}

export type Setting = {
  key: string;
  title: Localized;
  description?: Localized;
  /** 没有填写时，Snippai 先引导用户填写再运行。 */
  required?: boolean;
} & (
  | { type: "boolean"; default: boolean }
  | { type: "number"; default: number; min?: number; max?: number }
  | { type: "text"; default?: string; placeholder?: string }
  | { type: "select"; options: { value: string; title: Localized }[]; default: string }
  /** 加密保存，界面上不显示明文。 */
  | { type: "secret" }
  /** 一个网址，用于 `permissions.network`。`suggested` 只作为建议显示，用户确认后才生效。 */
  | { type: "address"; suggested?: string }
  /** 用户选择的文件夹。 */
  | { type: "folder"; access?: import("./snippai").FolderAccess }
);

/**
 * 结果的组件。
 *
 * 文字里可以写：
 *   {total}              数据里的值；{seller.name} 取更深的值
 *   {= price * count}    算式，只做计算，不执行代码
 *   {$text} {$link}      结果的文字和链接
 *   {{                   大括号本身
 *
 * 表格、列表和图表的每一行里，{name} 只取这一行的值，外层的值写成 {$data.total}，
 * {$index} 是行号，从 1 开始。
 *
 * 算式：+ - * / % ** 、== != < <= > >= 、&& || ! 、条件 a ? b : c，函数
 * round(x, 位数) floor ceil abs sqrt log exp min max count(列表) sum(列表, "键名")。
 *
 * 写着“键名”的字段直接写数据里的键，不加大括号，例如 `rows: "items"`。
 */
export type Block =
  | { type: "stat"; label?: Localized; value: string; format?: Format }
  /** 名称和内容一一对应。写键名时，指向一组 `{ label, value }`，用于名称事先不确定的情况。 */
  | { type: "fields"; items: string | { label: Localized; value: string; format?: Format }[] }
  /** `rows` 是键名。 */
  | { type: "table"; rows: string; columns: { title: Localized; value: string; format?: Format }[] }
  /** Markdown。 */
  | { type: "prose"; text: string }
  /** `items` 是键名。 */
  | { type: "list"; items: string; text?: string; checkable?: boolean }
  | { type: "code"; code: string; language?: string }
  /** `colors` 是键名。 */
  | { type: "swatches"; colors: string }
  /** `events` 是键名。 */
  | { type: "event"; events: string }
  | { type: "formula"; latex: string }

  // ── 操作：`bind` 是键名，用户改动后，用到它的地方一起更新 ──
  /** 数据超出 `min` 到 `max` 时，范围自动放宽。 */
  | { type: "slider"; label: Localized; bind: string; min: number; max: number; step?: number; format?: Format }
  | { type: "input"; label: Localized; bind: string; kind?: "text" | "number" | "date" }
  | { type: "choice"; label?: Localized; bind: string; options: { value: string; title: Localized }[] }
  | { type: "switch"; label: Localized; bind: string }

  // ── 图表和排列 ──
  /** `rows` 是键名，或一段连续的整数（`from`、`to` 是算式，最多 1000 行，每行的值是 `{$value}`）。 */
  | {
      type: "chart"; kind: "bar" | "line" | "pie"; rows: string | { from: string; to: string };
      label: string; values: { title?: Localized; value: string }[]; format?: Format;
    }
  | { type: "row"; blocks: Block[] }
  | { type: "section"; title?: Localized; blocks: Block[] }
  | { type: "tabs"; tabs: { title: Localized; blocks: Block[] }[] }
  /** `test` 是算式，不加大括号，例如 `total > 100`。成立时才显示。 */
  | { type: "if"; test: string; blocks: Block[] };

/**
 * `money` 保留前面的货币符号，例如 `"{currency}{total}"`；`percent` 把 0.05 显示成 5%；
 * `bytes` 把 1536 显示成 1.5 KB。
 */
export type Format = "money" | "date" | "number" | "percent" | "bytes";
