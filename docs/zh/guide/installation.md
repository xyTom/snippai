# 安装

Snippai 为 macOS、Windows、Linux 提供原生安装包，全部可在 [GitHub 发布页](https://github.com/xyTom/snippai/releases/latest)下载。

## macOS

1. 下载对应机型的 ZIP：
   - **Apple 芯片**（M1 及之后）：`Snippai-darwin-arm64.zip`
   - **Intel 芯片**：文件名带 `darwin-x64` 的 ZIP
2. 解压后，把 **Snippai.app** 拖入**应用程序**文件夹。
3. 从应用程序中打开 Snippai。

::: tip macOS 首次启动
Snippai 的发布版本未经 Apple 公证。如果 macOS 提示“无法验证开发者”，请右键点击 **Snippai.app** 选择**打开**并确认。如果仍无法打开，可在终端中移除隔离属性（只需一次）：

```bash
xattr -dr com.apple.quarantine /Applications/Snippai.app
```
:::

首次打开 Snippai 时，新手引导会带你开启截图所需的**录屏**权限。在系统设置中打开 Snippai 旁边的开关后，Snippai 会自动重新打开，并从刚才的步骤继续。**辅助功能**权限仅用于处理选中文字和自动滚动，可以不开启。

::: tip 更新之后
macOS 可能会将新版本的 Snippai 视为另一个应用，即使开关已打开，权限也可能失效。此时 Snippai 会提示你重新打开开关。更新后首次读取已保存的 API 密钥时，macOS 也可能要求输入密码。
:::

## Windows

1. 下载安装程序：`Snippai-…Setup.exe`。
2. 运行即可，Snippai 会自动完成安装并启动。

如需使用免安装版，请下载 Windows ZIP（`Snippai-win.zip` 或 `Snippai-win32-x64.zip`），解压到任意位置，运行 `Snippai.exe`。

::: tip SmartScreen 提示
Windows 可能对新下载的文件弹出 SmartScreen 警告，点击**更多信息 → 仍要运行**即可。
:::

## Linux

提供 **x64** 和 **arm64** 两种架构：

- **Debian/Ubuntu**：下载 `.deb` 后安装：

  ```bash
  sudo apt install ./snippai_<version>_amd64.deb
  ```

- **Fedora/RHEL**：下载 `.rpm` 后安装：

  ```bash
  sudo dnf install ./Snippai-<version>.x86_64.rpm
  ```

- **其他发行版**：下载 Linux ZIP，解压后运行其中的 `Snippai` 可执行文件。

::: warning Wayland 桌面
在 Wayland 会话下（GNOME、KDE Plasma 默认使用 Wayland），系统可能不允许应用注册全局快捷键。如果截图快捷键没有响应，请参考[常见问题：Linux 快捷键](/zh/guide/faq#linux-上截图快捷键没有响应)。
:::

## 更新

Snippai 不会自动更新。更新时下载最新版本覆盖安装即可，设置和记录都会保留。

## 选择下载文件

| 系统 | 文件 |
|------|------|
| macOS（Apple 芯片） | `Snippai-darwin-arm64.zip` |
| macOS（Intel） | 带 `darwin-x64` 的 ZIP |
| Windows 10/11 | `Snippai-…Setup.exe`（安装版）或 `Snippai-win.zip`（免安装版） |
| Debian/Ubuntu | `snippai_<version>_amd64.deb` / `…arm64.deb` |
| Fedora/RHEL | `Snippai-<version>.x86_64.rpm` / `…arm64.rpm` |
| 其他 Linux | `Snippai-linux-x64.zip` / `Snippai-linux-arm64.zip` |

## 下一步

- [快速开始](/zh/guide/getting-started) —— 完成第一次截图识别
- [设置](/zh/guide/settings) —— 配置快捷键和语言
