# 新建自己的应用

除内置应用外，你还可以创建自己的应用。打开主窗口的**应用**页，点击**新建应用**，然后选择以下方式之一：

- **AI 创建**：描述应用的功能，由 AI 创建应用，并在右侧使用截图预览效果。你可以继续描述修改要求。
- **自定义指令**：填写名称和指令，直接指定模型的处理方式。
- **从文件安装**：安装 `.snapp` 应用文件。

也可以从截图开始创建：点击结果上方的**全部应用**，输入所需的功能，然后选择创建。

## AI 创建

描述要从截图中提取的内容和用途，例如：

> 识别发票，列出销售方、日期和金额，并支持复制为 CSV

输入框下方显示所使用的模型，可以选择与识别时不同的模型。创建应用需要编写代码，建议使用能力更强的模型。

保存之前，页面会列出应用的**所需权限**和**未申请的权限**，例如写入剪贴板、保存文件、访问网络。点击**保存应用**后才会安装。

## 自定义指令

指令会与截图或选中的文字一起发送给模型。你可以设置应用的适用内容和输出格式：文本、表格、公式、代码、颜色或日程。结果的显示方式与对应的内置应用相同。

填写**适用场景**后，Snippai 可以自动选择此应用。

指令支持以下两个变量，发送前会替换为实际内容：<code v-pre>{{answerLanguage}}</code>（回答语言）和 <code v-pre>{{targetLanguage}}</code>（翻译的目标语言）。

## .snapp 格式

`.snapp` 文件是一个 ZIP 压缩包，里面有一个 `manifest.json`。外框、标签、按钮和内容均由 Snippai 绘制，因此大多数应用无需编写代码。

```json
{
  "format": 1,
  "id": "receipt",
  "name": { "en": "Receipt", "zh": "小票" },
  "version": "1.0.0",
  "sdk": 1,
  "icon": "receipt",
  "color": "indigo",
  "summary": "小票的商家、日期和总额",
  "when": "内容为小票或发票。",
  "does": "提取商家、日期和总额。",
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
    { "type": "stat", "label": "总额", "value": "{total}", "format": "money" },
    { "type": "fields", "items": [
      { "label": "商家", "value": "{seller}" },
      { "label": "日期", "value": "{date}", "format": "date" }
    ] }
  ],
  "commands": [
    { "id": "copy", "title": "复制", "primary": true },
    { "id": "copy-total", "title": "仅复制总额", "copy": "{total}" }
  ]
}
```

- `tools` 是模型可以调用的工具，模型按 `inputSchema` 的说明填写参数。
- `inputs` 指定工具适用于截图（`image`）、选中的文字（`text`）或[录屏](#录屏完成后)（`video`），可以同时指定多项。
- 向用户显示的文字可以是一个字符串，也可以是按语言分别填写的对象。
- 工具也可以[不使用模型](#不使用模型)，自行完成工作。

### 内容

`view` 从上到下列出内容块。`{占位符}` 会替换为工具的参数，`{a.b}` 可读取对象中的值。没有内容的块会自动省略。

| 内容块 | 字段 | 显示 |
|--------|------|------|
| `stat` | `label`、`value`，或最多三个 `items` | 大号数字 |
| `fields` | `items`，每项有 `label` 和 `value` | 名称和值 |
| `table` | `rows`，以及带 `title` 和 `value` 的 `columns` | 表格 |
| `prose` | `text`、`plain` | 带公式的 Markdown，或纯文本 |
| `list` | `items`、`text`、`checkable` | 列表，可包含复选框 |
| `code` | `code`、`language` | 高亮代码 |
| `swatches` | `colors` | 可复制的色块 |
| `event` | `title`、`start`、`end`、`location`、`notes`，或 `events` | 带日期的日程 |
| `formula` | `latex` | 排好版的公式 |

`format` 可以是 `money`、`date` 或 `number`。

### 命令

`commands` 是内容下方的按钮，标记为 `primary` 的命令可以按 **Enter** 执行。Snippai 支持以下 id：`copy`、`copy-csv`、`copy-markdown`、`copy-css`、`copy-ics`、`save-txt`、`save-md`、`save-csv`、`save-xlsx`、`save-ics`、`save-code` 和 `save-svg`。如需复制自行组合的文字，请使用自定义 id 并设置 `copy`。如需在浏览器中打开网页，请使用自定义 id 并设置 `link`，例如 `"link": "{url}"`。`copy` 或 `link` 没有内容时，按钮会自动省略。

`followUp` 提供一键修改，例如 `[{ "title": "缩短", "instruction": "Make it shorter." }]`。

### 自定义页面

对于内容块无法显示的内容（例如图表），可以为工具添加 `"ui": "index.html"`，并将页面放入压缩包。页面在沙盒中运行，通过 `window.snippai` 与 Snippai 通信：

```js
const render = (input) => {
  document.body.textContent = input.seller
  snippai.setOutput({ text: input.seller })
}
snippai.ready().then((context) => render(context.toolInput))
snippai.onToolInput(render)
```

- `snippai.setOutput({ text })` 指定 Snippai 复制和保存的内容。
- `snippai.onCommand((id) => …)` 接收你自定义的命令。
- 请使用 `--snippai-ink`、`--snippai-surface`、`--snippai-line`、`--snippai-accent` 等 CSS 变量，它们会跟随浅色、深色主题和强调色。

### 不使用模型

工具可以不调用模型，直接在你的电脑上完成工作。在 `run` 中指定一个页面，并在页面中提供一个函数；函数的返回值代替模型填写的参数，仍由 `view` 或 `ui` 显示：

```json
"tools": [{
  "name": "size", "description": "Reads the size of the image.", "inputs": ["image"],
  "inputSchema": { "type": "object", "properties": { "size": { "type": "string" } } },
  "run": "run.html"
}],
"view": [{ "type": "stat", "label": "尺寸", "value": "{size}" }],
"captureButton": { "title": "读取尺寸", "tool": "size" },
"permissions": { "input": true }
```

```js
snippai.onRun(async ({ image }) => {
  const { width, height } = await createImageBitmap(image)
  return { size: `${width} × ${height}` }
})
```

- 函数会收到 `{ image }`（PNG 格式的 `Blob`）或 `{ text }`。没有找到内容时返回 `null`。抛出错误时，错误信息会显示给用户。
- 页面在工作时不可见，完成后关闭，最长运行 3 分钟。使用 `snippai.progress(0…1)` 报告进度后，时限重新计算。
- 页面可以加载压缩包中的脚本、WebAssembly 和其他文件，也可以使用 `window.fetch` 读取。
- 这类工具不需要模型，因此尚未连接模型时也能使用。“自动”不会选择它们。

内置的**二维码**应用就是这样实现的。

### 截图工具条

设置 `captureButton` 后，应用会在截图工具条上显示一个按钮。按钮由 Snippai 绘制，使用应用的图标。点击后完成截图并运行指定的工具，该工具必须支持截图。前两个按钮显示在工具条上，其余的在**更多**菜单中。

### 录屏完成后

设置 `recordingButton` 后，应用会在[录制完成的录屏](/zh/guide/capture#录屏)上显示一个按钮，点击后运行指定的工具。该工具的 `inputs` 必须包含 `video`，并使用 `run`：

```json
"tools": [{
  "name": "convert", "description": "Turns a recording into a GIF.", "inputs": ["video"],
  "inputSchema": { "type": "object", "properties": {} },
  "run": "run.html"
}],
"recordingButton": { "title": "转为 GIF", "tool": "convert" },
"permissions": { "input": true, "saveFile": true }
```

```js
snippai.onRun(async ({ video }) => {
  const gif = await convert(video, (done) => snippai.progress(done))
  await snippai.saveFile({ name: 'recording.gif', data: gif })
  return {}
})
```

- 函数会收到 `{ video }`，即 MP4 格式的 `File`。应用只能读取用户点击按钮时的这段录屏。
- 使用 `snippai.progress(0…1)` 报告进度，按钮上会显示百分比。每次报告后，3 分钟的时限重新计算。
- 保存图片、音频或视频时，文件会直接保存在录屏旁边，不会覆盖已有文件；保存其他类型的文件时，会询问保存位置。
- 返回值不会显示。仅支持 `video` 的工具无需提供 `view`。

内置的 **GIF** 应用就是这样实现的。

### 设置

带页面的应用可以声明自己的设置。控件由 Snippai 显示在应用的页面上，设置值由 Snippai 保存；使用 `snippai.settings` 读取，使用 `snippai.onSettingsChange(listener)` 接收更改：

```json
"settings": [
  { "key": "showNotes", "type": "boolean", "title": "显示备注", "default": true },
  { "key": "rows", "type": "number", "title": "行数", "min": 1, "max": 50, "integer": true, "default": 10 },
  { "key": "prefix", "type": "text", "title": "前缀", "maxLength": 20, "default": "" },
  {
    "key": "unit", "type": "select", "title": "单位",
    "options": [{ "value": "cm", "title": "厘米" }, { "value": "in", "title": "英寸" }],
    "default": "cm"
  }
]
```

设置值以未加密的形式保存在你的设备上，请勿用于保存密码或 API 密钥。

### 权限

应用接收工具的参数，无法主动发起截图。页面需要的其他权限都必须在 `permissions` 中声明：

| 权限 | 允许 |
|------|------|
| `input` | 读取应用所处理的截图、文字或录屏；页面可以使用 `snippai.input()` 读取截图和文字。使用 `run` 时必须声明 |
| `clipboard` | `snippai.clipboard.writeText(text)` |
| `saveFile` | `snippai.saveFile({ name, data })`，会询问保存位置；处理录屏时参见[录屏完成后](#录屏完成后) |
| `model` | `snippai.session.send` 和 `snippai.session.revise` |
| `history` | 读取你的记录：包括结果和缩略图，不包括原图和原文。启用**发送前自动打码**后，联网的应用不会收到缩略图 |
| `network` | 使用 `snippai.fetch(url)` 访问列出的 HTTPS 地址 |
| `networkAny` | 请求访问其他地址，每个地址需单独授权 |

应用首次访问网络时，Snippai 会征求你的同意；如果应用还能读取你的截图，也会一并说明。`window.fetch` 和 `XMLHttpRequest` 只能读取压缩包中的文件。请求被拒绝或失败时，请在页面上说明，不要将数据发送到其他位置。

## 相关页面

- [应用](/zh/guide/recognition-modes)
- [设置](/zh/guide/settings)
