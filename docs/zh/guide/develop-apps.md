# 开发应用

一个应用就是一个文件夹：必须有 `manifest.json`（以下称“清单”），需要写代码时再加一个网页。网页在沙盒中运行，通过一个全局对象 `window.snippai` 使用 Snippai 的功能，不用安装任何依赖，也不用构建。

如果只想描述需求、不想写代码，请参见[新建自己的应用](/zh/guide/make-apps)。

| | 谁来处理 | 谁来显示 | 例如 |
|---|---|---|---|
| [只有清单](#不写代码的应用) | AI 按你描述的字段填写 | Snippai，按 `view` 中的组件 | 小票、贷款计算 |
| [加上代码](#写代码的应用) | 你的代码 | Snippai，按你设置的结果 | 图床、加边框、格式转换 |
| [自己画界面](#自己画界面) | 你的代码 | 你的页面 | 编辑器、对话、表单 |

三种写法使用同一套格式，可以从第一种开始，逐步扩展。

## 不写代码的应用

下面的应用用于识别小票：AI 填写 `schema`，由 `view` 显示。拖动滑块会立即重新计算，不会再次调用 AI。

```json
{
  "id": "ann.receipt",
  "name": { "en": "Receipt", "zh": "小票" },
  "version": "1.0.0",
  "sdk": 1,
  "summary": "小票的商家、总额和每人应付",
  "icon": "receipt",
  "actions": [
    {
      "id": "read",
      "title": "识别小票",
      "input": ["screenshot"],
      "when": "图片里有小票、发票或账单。",
      "schema": {
        "type": "object",
        "properties": {
          "seller": { "type": "string" },
          "currency": { "type": "string", "description": "货币符号，例如 ¥" },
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
        { "type": "stat", "label": "总额", "value": "{currency}{total}", "format": "money" },
        { "type": "fields", "items": [{ "label": "商家", "value": "{seller}" }] },
        { "type": "table", "rows": "items", "columns": [
          { "title": "项目", "value": "{name}" },
          { "title": "价格", "value": "{$data.currency}{price}", "format": "money" }
        ] },
        { "type": "slider", "label": "人数", "bind": "people", "min": 1, "max": 10 },
        { "type": "if", "test": "people > 1", "blocks": [
          { "type": "stat", "label": "每人", "value": "{currency}{share}", "format": "money" }
        ] }
      ],
      "buttons": [{ "id": "copy-total", "title": "复制总额", "copy": "{total}" }]
    }
  ]
}
```

清单中的全部字段参见[清单参考](/zh/guide/app-manifest)。

## 写代码的应用

下面的应用把截图上传到图床，然后复制链接。它一共有三个文件。

```json
{
  "id": "ann.image-host",
  "name": "图床",
  "version": "1.0.0",
  "sdk": 1,
  "summary": "上传截图，得到链接",
  "icon": "upload",
  "main": "index.html",
  "actions": [
    {
      "id": "upload",
      "title": "上传",
      "input": ["screenshot"],
      "output": ["link"],
      "appearsIn": ["capture", "result", "history"],
      "auto": true,
      "after": "copy"
    }
  ],
  "settings": [
    { "key": "endpoint", "type": "address", "title": "上传地址", "required": true },
    { "key": "token", "type": "secret", "title": "密钥", "required": true }
  ],
  "permissions": {
    "network": { "hosts": ["{endpoint}"], "why": "把图片上传到你填写的图床" }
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
  if (!reply.ok) throw new Error(`上传失败：${reply.status}`)
  await snippai.result.set({ link: (await reply.json()).url })
})
```

设置界面、首次运行前引导填写、上传进度，以及把链接复制成链接、Markdown 或 HTML，都由 Snippai 完成。出错时，Snippai 会显示你给出的提示和“重试”按钮。

页面中能调用的全部接口参见 [`window.snippai` 参考](/zh/guide/app-api)。

## 应用何时出现

每个动作自行声明在哪里出现，可以同时使用多项。

| 字段 | 动作出现的时机 |
|---|---|
| `when` | AI 判断内容符合你的描述时 |
| `match` | 文字或来源程序符合规则时。不使用 AI，立即显示一个标签，点击后运行 |
| `appearsIn` | 始终显示一个按钮：截图工具栏、截图或选中文字的结果卡片、录屏完成后、记录 |
| `auto` | 每次截图后或每次录屏后，由用户分别开启 |
| `agent` | 通过 [MCP](/zh/guide/capture#向-mcp-客户端分享选区) 供其他 AI 工具使用，由用户开启 |
| `home` | 主窗口侧边栏中的独立页面 |

所有动作都会出现在**全部应用**中，可以设置快捷键，也可以用在[流程](/zh/guide/recognition-modes#流程)中。还没有可处理的内容时，Snippai 会先让用户截图、选择文件或挑选记录，因此动作启动时一定有内容。

AI 排在第一位的应用会自动打开，但有两个例外：联网的应用要等用户点击；其他开发者编写的带代码的应用，要等用户打开过一次。

## 自己画界面

设置 `"display": "card"` 后，页面显示在截图旁边，高度跟随内容；设置为 `"window"` 则显示在独立的大窗口中。页面会一直保留到用户关闭。

- 普通的按钮、输入框和表格默认就是 Snippai 的样式。需要更多样式时，请使用以下 CSS 变量，它们会跟随主题变化：`--snippai-surface`、`--snippai-sunken`、`--snippai-line`、`--snippai-ink`、`--snippai-ink-2`、`--snippai-ink-3`、`--snippai-primary`、`--snippai-on-primary`、`--snippai-accent`、`--snippai-danger`、`--snippai-radius` 和 `--snippai-font-mono`。
- `snippai.result.set()` 不会改变你的页面，只负责把结果保存到记录，并交给流程的下一步。
- 如需从记录中重新打开，请用 `result.set({ data })` 保存所需的内容。重新打开时，页面会从 `launch.saved` 得到它。直接显示即可，不要重新执行。

```js
snippai.onLaunch(async (launch) => {
  if (launch.saved) return show(launch.saved)
  const data = await analyze(launch.screenshot)
  show(data)
  await snippai.result.set({ text: data.summary, data })
})
```

## 运行方式

- 每次运行都是新的页面，只有侧边栏中的页面（`home`）始终是同一个。
- `"display": "result"` 时，`onLaunch` 处理函数的 Promise 完成，本次运行就结束。可以不设置结果，例如只负责发送的应用。
- 运行结束后，结果下方的按钮和输入框仍然可用。`onButton` 和 `onAsk` 会重新收到输入、参数和当前结果，因此不要依赖上一次运行中的变量。
- 关闭卡片后，应用会在后台继续运行，最长 10 分钟。
- 用户重试时 `launch.id` 不变，可以用它避免重复创建。
- 用户取消时，方法返回 `null` 或 `false`。其他失败都会抛出错误，原因见 [`error.code`](/zh/guide/app-api#错误)。

## 权限

用户自己选择的内容不需要权限，例如本次的输入、挑选的记录、框选的区域、选择的文件夹。应用自行获取的才需要。

| 权限 | 允许 |
|---|---|
| `network` | 使用 `snippai.fetch` 和网页登录，仅限 `hosts` 中的地址 |
| `ai` | 通过 `snippai.ai` 使用用户的 AI 模型。填写 `schema` 不需要此权限 |
| `history` | 读取全部记录 |
| `history.write` | 修改和删除记录。应用删除的记录，用户可以在 30 天内恢复 |
| `capture` | 不经用户框选直接截屏 |

安装前会列出全部权限。首次用到某项权限时，Snippai 会询问用户，并把 `why` 作为“开发者说明”显示。用户拒绝后，你会收到 `denied` 错误，之后不会再次询问。用户在 `address` 设置中亲自填写的地址视为已允许。

`auto` 和 `agent` 运行时可能没有人在看，因此不会询问。用户开启它们时，Snippai 会一次问完所有权限。

## 需点击

有些方法只在用户操作过之后可用。“操作”包括在你的页面中点击或按键、启动应用、点击应用的按钮，以及在输入框中提出要求。由 AI 启动、自动运行和其他 AI 工具调用不算。

每次操作后，以下每个方法可以使用一次：

- **1 分钟内有效**：`clipboard.write`、`paste`、`ui.openURL`、`openSettings`、`history.open`、`auth.launchWebAuthFlow`
- **不限时间**（用户还需要在对话框中确认）：`capture.region`、`capture.recording`、`history.pick`、`files.save`、`files.pickFolder`、`share`

如需在运行结束后自动复制、粘贴或保存，请使用清单中的 `after`。

## 沙盒的限制

- 页面不能直接访问网络，只能使用 `snippai.fetch`，并且只能访问清单中的地址。其他网站的图片和脚本不会加载。
- 只运行安装包中的脚本。`eval` 和 `onclick` 等属性不起作用，WebAssembly 和 Worker 可以使用。
- 不能按路径读取文件，只能由用户选择文件、拖入文件或选择文件夹。在文件夹中，应用默认只能看到自己保存的文件，除非声明 `"access": "read"`。如果新版本才开始这样声明，用户需要重新选择文件夹。
- `localStorage`、IndexedDB 和 `snippai.secrets` 只属于你的应用，卸载时清除。
- 用户启用**发送前自动打码**后，联网的应用收到的截图、文字、标题和记录都已遮住隐私信息。录屏和其他文件无法遮住。
- 目标是终端时，只复制文字，不粘贴。

| 上限 | |
|---|---|
| 安装包 | 500 个文件，50 MB |
| `snippai.fetch` | 上传、下载各 500 MB；5 分钟没有收发数据时停止 |
| 结果的 `data` | 1 MB |
| 后台运行 | 10 分钟 |
| 自动运行 | 同时 3 个，其余排队 |

## 边写边试

1. 打开**设置 → 高级 → 开发者模式**。
2. 前往**应用 → 新建应用 → 从文件安装**，点击**加载文件夹……**，选择 `manifest.json` 所在的文件夹。如果应用由工具构建，请选择构建输出的文件夹。

文件夹中的文件每次改动后，Snippai 都会重新加载应用。已打开的应用页面会重新开始；要用新版本处理同一张截图，再运行一次应用即可。

**应用**页面的**开发**部分会显示：

- 改动无法加载的原因，例如清单中的错误。修正之前，仍使用上一个版本。
- 日志：应用写入控制台的内容、出现的错误，以及传给 `snippai` 方法但并不存在的选项，并注明文件和行号。从文件安装的应用也有日志。

应用中不能使用浏览器的开发者工具。要查看某个值，请将它写入控制台，对象会展开为文本，过长时会截断。

## 打包和安装

按上面的方法加载文件夹，然后在应用的页面中点击**导出……**，Snippai 会保存一个 `.snapp` 文件。

`.snapp` 文件是一个 ZIP 压缩包，`manifest.json` 放在最外层，或放在唯一的一个文件夹中，所以也可以用脚本生成。在 macOS 或 Linux 上，进入应用的文件夹后运行：

```bash
zip -r ../image-host.snapp . -x '.*'
```

在 Windows 上，使用 PowerShell：

```powershell
Compress-Archive -Path .\* -DestinationPath ..\image-host.zip
Rename-Item ..\image-host.zip image-host.snapp
```

安装时打开该文件，或前往**应用 → 新建应用 → 从文件安装**。清单有错误时，Snippai 会指出位置。安装新版本会替换旧版本，并保留设置和数据。名称以点开头的文件和文件夹，以及 `node_modules`，不会被安装。

从文件安装的应用有单独的标识，不会与其他来源的同名 `id` 应用共用设置、数据或权限。

## 发布到应用市场

应用市场的应用都在 GitHub 仓库 [snippai/apps](https://github.com/snippai/apps) 中，每个应用一个文件夹。发布方法：

1. 把应用放入 `apps/<GitHub 用户名>/<应用名>/`。`manifest.json` 中的 `id` 必须与之对应，例如 `apps/ann/rates/` 对应 `ann.rates`。
2. 发起 Pull Request，检查结果会显示在评论中。
3. 有人阅读并合并后，应用会在几分钟内出现在市场中。

更新时把 `version` 提高到所有已发布的版本之上，再发起一次 Pull Request。具体要求和重点审核的内容见[仓库说明](https://github.com/snippai/apps/blob/main/README.zh-CN.md)。

要链接到市场中的应用，请使用 `snippai://market/<id>`。

市场中的应用以 `id` 识别，归属于你的 GitHub 账号。从文件夹加载或从文件安装的副本与它相互独立，所以开发下一个版本时不会影响已发布版本的数据。

## 类型定义与 AI 助手

两个文件描述了全部接口，并带有注释：

- [`snippai.d.ts`](/zh/types/snippai.d.ts){target="_self"}：`window.snippai` 的全部内容
- [`manifest.d.ts`](/zh/types/manifest.d.ts){target="_self"}：`manifest.json` 的格式

把它们放进项目，编辑器就能提示和检查代码。使用 TypeScript 时，请写明动作的输入：`snippai.onLaunch<"screenshot">(…)`。

让 AI 助手编写应用时，把这两个文件和本页一起提供给它即可。遇到问题时，可以复制日志一并提供。

## 兼容性

- 接口只增不改。只有标为“预览”的部分（例如 `ai.streamUI`）仍可能调整。
- 使用较新的功能前，请先判断是否存在：`if (snippai.ai.streamUI)`。
- `sdk` 是应用所需的最低版本。Snippai 版本过低时，会提示用户更新，或安装市场中它能运行的最后一个版本。如果清单用到的功能需要更高的 `sdk`，开发者模式和市场都会提示你。
- `trigger`、`error.code` 和 `kind` 以后可能增加新的取值，请处理未知的值。

## 相关页面

- [清单参考](/zh/guide/app-manifest)
- [`window.snippai` 参考](/zh/guide/app-api)
- [新建自己的应用](/zh/guide/make-apps)
