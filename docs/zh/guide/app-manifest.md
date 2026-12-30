# 清单参考

`manifest.json` 用来描述一个[应用](/zh/guide/develop-apps)。带完整注释的 TypeScript 版本：[`manifest.d.ts`](/zh/types/manifest.d.ts){target="_self"}。

向用户显示的文字可以是一个字符串，也可以按语言分别填写：`{ "en": "Upload", "zh": "上传" }`。

## 应用

| 字段 | | |
|---|---|---|
| `id` | 必填 | `作者.名称`，只能用小写字母、数字和连字符。之后不能更改。`app`、`snippai` 和 Windows 保留的设备名（例如 `con`）不能用作作者 |
| `name`、`summary` | 必填 | 名称，以及一句话说明 |
| `version` | 必填 | `1.0.0`，不能有前导零 |
| `sdk` | 必填 | `1` |
| `icon` | 必填 | [图标](#图标)之一，或安装包中的 `.svg`、`.png` 文件 |
| `color` | | 图标的底色：`blue`、`teal`、`green`、`indigo`、`purple`、`rose`、`red`、`orange` 或 `ink` |
| `main` | | 页面，例如 `index.html`。不写代码时省略 |
| `actions` | | 应用能做的事，最多 20 个[动作](#动作) |
| `home` | | `{ "title" }`，在侧边栏中显示独立页面。需要 `main` |
| `settings` | | 最多 30 项[设置](#设置) |
| `permissions` | | 参见[权限](#权限) |
| `homepage` | | 以 `https://` 开头的地址 |

`actions` 和 `home` 至少要有一个。

## 动作

| 字段 | |
|---|---|
| `id`、`title` | 必填。id 只能用小写字母、数字和连字符，不能是 `home` |
| `input` | 必填。`screenshot`、`text`、`recording`、`files` 中的任意几种，每次运行收到其中一种 |
| `multiple` | 设为 `true` 时一次接收多张截图。否则逐张运行，再合并结果 |
| `accept` | `files` 接受的类型，例如 `[".pdf"]` |
| `output` | `text`、`link`、`image`、`files` 中的任意几种，决定[流程](/zh/guide/recognition-modes#流程)中后面可以接哪些应用 |

**何时出现**

| 字段 | |
|---|---|
| `when` | 供 AI 判断：什么内容适合使用此动作。最多 300 字 |
| `match` | `{ "text": "^\\s*\\{" }` 按正则匹配文字，`{ "app": ["com.apple.Terminal"] }` 按来源程序匹配，也可以两项都写 |
| `appearsIn` | `capture`、`selection`、`result`、`recording`、`history` 中的任意几种 |
| `auto` | 支持在每次截图或录屏后自动运行 |
| `agent` | 支持由其他 AI 工具运行 |

**如何处理**

| 字段 | |
|---|---|
| `schema` | JSON Schema，运行前由 AI 根据输入填写。代码从 `launch.args` 读取 |
| `run` | `ai` 直接显示 AI 填写的内容，`code` 运行 `main`。有 `main` 时默认为 `code` |

**如何显示**

| 字段 | |
|---|---|
| `display` | `result`（默认）、`card` 或 `window`。后两种显示[你自己的页面](/zh/guide/develop-apps#自己画界面) |
| `view` | 用来显示数据的[组件](#组件) |
| `defaults` | `view` 用到、但数据中没有的值 |
| `computed` | 计算得到的值，每个都是一个[算式](#取值与算式)：`{ "monthly": "rate / 1200" }` |
| `buttons` | 最多 8 个[按钮](#按钮) |
| `ask` | 结果下方的输入框：`{ "kind": "change" }` 用来修改结果，`{ "kind": "answer" }` 用来追加回答。`suggestions` 是一并显示的建议 |
| `after` | 完成后的操作：`show`（默认）、`copy`、`paste` 或 `save`。用户可以更改 |

`auto`、`agent`、`view` 和 `after` 只能与 `"display": "result"` 一起使用。

## 取值与算式

组件和按钮的文字中可以引用数据。

| 写法 | 含义 |
|---|---|
| `{total}`、`{seller.name}` | 一个值，或对象中的值 |
| `{= price * count}` | 算式 |
| `{$text}`、`{$link}` | 结果的文字和链接 |
| `{name}`、`{$data.total}`、`{$index}` | 在表格、列表和图表的一行中：这一行的值、整个数据的值、从 1 开始的行号 |
| <code v-pre>{{</code> | 大括号本身 |

算式只做计算：

- `+ - * / % **`、`== != < <= > >=`、`&& || !`、`a ? b : c`
- `round(x, 位数)`、`floor`、`ceil`、`abs`、`sqrt`、`log`、`exp`、`min`、`max`
- `count(列表)`、`sum(列表, "键名")`

下文写有“键名”的字段，直接填写数据中的键，不加大括号：`"rows": "items"`。

`format` 可以是 `money`、`date`、`number`、`percent`（0.05 显示为 5%）或 `bytes`（1536 显示为 1.5 KB）。

## 组件

没有内容的组件会自动省略。

| 内容 | 字段 |
|---|---|
| `stat` | `value`、`label`、`format`：一个大号数字 |
| `fields` | `items`：由 `{ "label", "value", "format" }` 组成的列表，或指向这种列表的键名 |
| `table` | `rows`（键名）、`columns`：由 `{ "title", "value", "format" }` 组成的列表 |
| `prose` | `text`：Markdown，支持公式 |
| `list` | `items`（键名）、`text`、`checkable` |
| `code` | `code`、`language` |
| `formula` | `latex` |
| `swatches` | `colors`（键名，指向由 `{ "hex", "name" }` 组成的列表） |
| `event` | `events`（键名，指向由 `{ "title", "start", "end", "location", "notes" }` 组成的列表），时间写成 `2026-05-01T09:00` |

| 操作 | 字段 |
|---|---|
| `slider` | `label`、`bind`（键名）、`min`、`max`、`step`、`format` |
| `input` | `label`、`bind`（键名）、`kind`：`text`、`number` 或 `date` |
| `choice` | `bind`（键名）、`options`：由 `{ "value", "title" }` 组成的列表、`label` |
| `switch` | `label`、`bind`（键名） |

用户改动后，用到该值的地方会一起更新。

| 图表和排列 | 字段 |
|---|---|
| `chart` | `kind`：`bar`、`line` 或 `pie`、`rows`、`label`、`values`：由 `{ "title", "value" }` 组成的列表、`format`。`rows` 可以是键名，也可以用 `{ "from": "1", "to": "years" }` 表示一段连续的数字，每行的值为 `{$value}` |
| `row`、`section` | `blocks`，左右并排，或放在一个 `title` 下方 |
| `tabs` | `tabs`：由 `{ "title", "blocks" }` 组成的列表 |
| `if` | `test`（算式）、`blocks` |

## 按钮

复制和保存结果的按钮由 Snippai 自动添加。其他按钮需要 `id`、`title` 和以下其中一项：

| 字段 | |
|---|---|
| `copy` | 复制这段文字 |
| `open` | 在浏览器中打开这个地址 |
| `save` | 将结果保存为 `txt`、`md`、`csv`、`xlsx`、`ics` 或 `svg` |
| 都不写 | 调用 [`snippai.onButton(id)`](/zh/guide/app-api#入口) |

`primary` 表示主按钮。`if` 是一个算式，成立时才显示该按钮。

## 设置

设置界面由 Snippai 显示，设置值由 Snippai 保存，在代码中通过 [`snippai.settings`](/zh/guide/app-api#设置与密钥) 读取。每一项都有 `key`、`title` 和 `type`，还可以有 `description`。设置 `"required": true` 后，Snippai 会在首次运行前引导用户填写。

| 类型 | 其他字段 | 应用得到 |
|---|---|---|
| `boolean` | `default` | `true` 或 `false` |
| `number` | `default`、`min`、`max` | 数字 |
| `text` | `default`、`placeholder` | 字符串 |
| `select` | `default`、`options`：由 `{ "value", "title" }` 组成的列表 | 选中的 `value` |
| `secret` | | 字符串。在磁盘上加密保存，界面上不再显示 |
| `address` | `suggested` | 网址，可以在 `permissions.network` 中写成 `{key}` |
| `folder` | `access`：`write`（默认）或 `read` | [文件夹](/zh/guide/app-api#文件与文件夹)，或 `null` |

## 权限

每一项都要用 `why` 向用户说明用途。

```json
"permissions": {
  "network": { "hosts": ["https://api.example.com/*"], "why": "把文字发送给 Example" },
  "ai": { "why": "用来撰写回复" }
}
```

其余权限为 `history`、`history.write` 和 `capture`，参见[各项权限的作用](/zh/guide/develop-apps#权限)。`hosts` 最多 20 条，每条不超过 200 个字符：

| 地址 | 允许 |
|---|---|
| `https://api.example.com/v1/*` | 该路径下的所有地址 |
| `https://*.example.com/*` | 该域名及其子域名。不能用于多人共用的域名，例如 `*.github.io` |
| `{endpoint}` | 用户在对应 `address` 设置中填写的地址，可以是本机或局域网 |
| `*` | 任意地址，每个新网站都会询问用户 |

请尽量缩小地址范围，用户在安装前会看到它们。

## 图标

`message`, `text`, `languages`, `table`, `sigma`, `code`, `pipette`, `calendar`, `pen`, `receipt`, `feather`, `book`, `arrows`, `list`, `check`, `bookmark`, `tag`, `star`, `heart`, `wallet`, `cart`, `chart`, `folder`, `file`, `globe`, `link`, `mail`, `phone`, `user`, `users`, `home`, `map`, `plane`, `clock`, `history`, `bell`, `image`, `camera`, `music`, `video`, `search`, `sparkles`, `lightbulb`, `graduation`, `flask`, `calculator`, `hash`, `quote`, `terminal`, `bug`, `database`, `key`, `shield`, `ruler`, `scale`, `food`, `pill`, `activity`, `qr`, `film`, `reply`, `send`, `share`, `upload`, `download`, `cloud`, `server`, `lock`, `eye`, `eraser`, `palette`, `brush`, `crop`, `scissors`, `frame`, `layers`, `grid`, `play`, `mic`, `volume`, `monitor`, `window`, `printer`, `clipboard`, `note`, `archive`, `box`, `briefcase`, `building`, `gift`, `game`, `sun`, `flag`, `target`, `filter`, `puzzle`, `robot`, `zap`, `plug`, `settings`, `git`, `braces`, `percent`, `coins`, `dumbbell`, `car`, `smile`
