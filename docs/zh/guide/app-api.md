# window.snippai 参考

[应用](/zh/guide/develop-apps)的页面可以使用的接口。带完整注释的 TypeScript 版本：[`snippai.d.ts`](/zh/types/snippai.d.ts){target="_self"}。

浏览器已有的能力不再重复提供，按普通网页的写法使用即可：`localStorage`、IndexedDB、canvas、WebCodecs、WebCrypto、WebAssembly、Worker、`<input type="file">` 和拖入文件。

下文有两种标记：**权限**表示必须在[清单](/zh/guide/app-manifest#权限)中声明；**需点击**表示只在[用户操作过之后](/zh/guide/develop-apps#需点击)可用。

## 入口

请在脚本最外层注册，不要等异步操作完成后再注册。

| | |
|---|---|
| `onLaunch(handler)`、`onLaunch(action, handler)` | 应用被启动。有多个动作时写明动作，侧边栏页面的动作名是 `home` |
| `onAsk(handler)`、`onAsk(action, handler)` | 用户在结果下方的输入框中提出了要求（清单中的 `ask`） |
| `onButton(id, handler)` | 用户点击了清单 `buttons` 中的按钮 |

三个处理函数收到的内容相同：

| | |
|---|---|
| `screenshot`、`text`、`recording`、`files` | 输入，只有其中一种 |
| `screenshots` | 声明 `multiple` 时，本次的全部截图 |
| `args` | AI 按 `schema` 填写的内容，没有模型时为 `null` |
| `source` | 来源程序：`{ app, id, title }`，或 `null` |
| `trigger` | 由谁启动：`user`、`pick`（AI）、`auto` 或 `agent` |
| `action`、`id` | 动作名，以及本次运行的编号 |
| `saved` | 从记录中重新打开时，你保存的 `data` |
| `signal` | 用户关闭或停止时触发。传给 `fetch` 和 AI 方法即可一起停止 |

`onAsk` 还会收到 `question`、`earlier` 和 `current`，`onButton` 还会收到 `current`。`current` 是当前显示的结果，包括用户在其中改动过的值。

## 结果

```js
await snippai.result.set({ text: '**完成**', format: 'markdown' })
```

| | |
|---|---|
| `result.set(result)` | 设置结果，后一次替换前一次 |
| `result.progress(value, message)` | 0 到 1，或 `null` 加一句说明。`fetch` 上传时会自动显示进度 |

结果可以包含以下任意几项：

| | |
|---|---|
| `text`、`format` | 文字；`"format": "markdown"` 时为 Markdown。传入 `ai.streamText` 的 `textStream` 可以边生成边显示 |
| `link` | 网址，用户可以复制成链接、Markdown 或 HTML |
| `image` | `Blob`。之后的复制、保存和分享都使用这一张，记录中保留原图 |
| `files` | 由 `File` 组成的列表 |
| `data` | 供 `view`、`buttons` 和 `launch.saved` 使用的对象，最大 1 MB |

清单中有 `view` 时，只显示 `view`，`text` 用于复制和传给下一步。

## 截图与图片

一条截图有 `kind`（`image`、`text` 或 `recording`）、`id`、`createdAt`、`title`、`tags`、`source`、`text`、`thumbnail` 和 `results`。图片和录屏有以像素为单位的 `width`、`height`，图片另有 `scale`，录屏另有以秒为单位的 `duration`。`await capture.file()` 以 `File` 返回原文件。

| | |
|---|---|
| `capture.region()` | 需点击。让用户框选区域，取消时为 `null` |
| `capture.recording()` | 需点击。让用户录屏，取消时为 `null` |
| `capture.screen()` | 权限 `capture`。截取指针所在的屏幕，每次都会提示用户 |
| `image.readText(image)` | 在本机识别文字：`{ text, lines: [{ text, box }] }` |
| `image.findPrivate(image)` | 在本机查找隐私信息：`{ areas: [{ kind, box }] }` |

凡是需要图片的地方，都可以传入 `Blob` 或一条截图。

## AI

权限 `ai`。使用用户已连接的模型，应用拿不到密钥。

```js
const { output } = await snippai.ai.generateText({
  prompt: '列出聊天中的待办事项',
  images: [screenshot],
  schema: { type: 'object', properties: { tasks: { type: 'array', items: { type: 'string' } } } }
})
```

| | |
|---|---|
| `ai.model()` | 模型的能力：`{ name, images, tools }`，没有模型时为 `null`。不需要权限 |
| `ai.generateText(options)` | `{ text, output }` |
| `ai.streamText(options)` | `{ textStream, text, output }` |
| `ai.streamUI(options)` | 预览。让 AI 用[组件](/zh/guide/app-manifest#组件)生成界面，传给 `result.set` 即可显示 |

可用的选项有 `prompt` 或 `messages`，以及 `instructions`、`images`、`schema`、`tools`、`maxSteps` 和 `signal`。每个工具由 `description`、`inputSchema` 和 `execute(input)` 组成；`execute` 在你的应用中运行，可以返回图片。

## 记录

| | |
|---|---|
| `history.pick({ kind, multiple })` | 需点击。让用户挑选记录，应用只能看到选中的。取消时为 `null` |
| `history.search({ query, kind, app, tag, from, to, limit, cursor })` | 权限 `history`。返回 `{ items, next }`，最新的在前 |
| `history.get(id)` | 权限 `history`。一条记录，或 `null` |
| `history.changes({ since, limit })` | 权限 `history`。某个位置之后新增、修改和删除的记录，用来维护自己的索引 |
| `history.onChange(listener)` | 权限 `history`。有变化时通知，再调用 `changes` |
| `history.open(id)` | 需点击。在主窗口中打开记录 |
| `history.update(id, { title, tags })` | 权限 `history.write` |
| `history.remove(ids)` | 权限 `history.write`。用户可以在 30 天内恢复 |

录屏不会保存到记录。

## 联网

| | |
|---|---|
| `fetch(url, init)` | 权限 `network`。用法与浏览器的 `fetch` 相同，返回标准的 `Response`，支持流式读取 |
| `auth.launchWebAuthFlow(url)` | 权限 `network`，需点击。在用户的浏览器中打开登录页，返回跳转回来的地址，或 `null` |
| `auth.redirectUrl` | 填给服务商的回调地址 |

请求由 Snippai 发出，因此没有跨域限制。请求不带 Cookie；遇到重定向时原样返回，不自动跟随。可以设置 `Authorization` 等请求头，但不能设置 `Host`、`Cookie`、`Origin` 和 `Content-Length`。

## 设置与密钥

| | |
|---|---|
| `settings` | 用户填写的[设置](/zh/guide/app-manifest#设置)，按 `key` 读取，不能修改 |
| `onSettingsChange(listener)` | 用户修改了设置 |
| `openSettings()` | 需点击。打开应用的设置 |
| `secrets.get(key)`、`secrets.set(key, value)`、`secrets.delete(key)` | 加密保存运行中得到的内容，例如登录令牌 |

## 剪贴板、文件与分享

| | |
|---|---|
| `clipboard.write({ text, html, image })` | 需点击 |
| `paste({ text, image })` | 需点击。粘贴到用户原来所在的窗口，只能复制时返回 `{ pasted: false }` |
| `files.save(file)` | 需点击。由用户选择位置，返回 `{ saved }` |
| `files.pickFolder({ access })` | 需点击。返回本次运行可用的文件夹，或 `null` |
| `share({ text, image, files })` | 需点击。弹出菜单，把内容交给另一个应用，返回 `{ shared }` |

### 文件与文件夹

文件夹来自 `files.pickFolder`，或 `folder` 类型的设置。

| | |
|---|---|
| `name` | 名称 |
| `list()` | `[{ path, size, modifiedAt }]`，子文件夹中的文件写成 `a/b.png`，最多 1 万个 |
| `read(path)` | 不超过 200 MB 的 `File`，或 `null` |
| `write(path, data, { overwrite })` | 不会覆盖已有的文件，返回实际的 `path`。`overwrite` 只对应用自己保存的文件有效 |
| `reveal(path)` | 在访达或文件资源管理器中显示 |

不能写入隐藏文件和可执行文件。

## 界面

| | |
|---|---|
| `ui.theme`、`ui.locale` | `light` 或 `dark`，以及界面语言，例如 `zh-CN` |
| `ui.onChange(listener)` | 主题或语言发生变化。普通网页元素和 CSS 变量会自动跟随 |
| `ui.toast(message)` | 一句短提示，后台运行时也会显示 |
| `ui.notify({ title, body })` | 系统通知，每分钟最多 5 条，用户可以关闭 |
| `ui.openURL(url)` | 需点击。先向用户显示完整地址，用户已允许应用连接的地址除外。返回 `{ opened }` |
| `ui.renderMarkdown(element, markdown)` | 显示 Markdown，支持公式和代码高亮。内容会被清理，可以直接传入 AI 的回答 |
| `ui.close()` | 关闭当前卡片或窗口 |
| `version` | Snippai 的版本 |

除三个入口外，所有 `on…` 方法都返回一个用来取消监听的函数。

## 错误

用户取消不算错误。其他情况请查看 `error.code`：

| | |
|---|---|
| `not_declared` | 清单中没有声明此权限或地址 |
| `denied` | 用户拒绝了权限，不会再次询问 |
| `needs_click` | 需要用户先点击 |
| `unavailable` | 目前无法完成，例如没有连接模型 |
| `limit` | 过大、过长、过于频繁，或超出用户设定的 AI 用量 |
| `network` | 网络或服务商出错 |
| `invalid` | 参数不正确 |

被 `signal` 停止时，方法会抛出标准的 `AbortError`。没有捕获的错误会显示给用户，并附上“重试”按钮。
