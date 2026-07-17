---
name: workbuddy-theme
version: 1.0.0
author: Lucky培丽
description: 为 macOS 和 Windows 上的 WorkBuddy Electron 桌面应用创建、检查、验证、预览、应用和恢复可逆 CSS 皮肤。当用户要求换肤 WorkBuddy、将视觉参考或 Figma CSS 适配为 WorkBuddy 主题、在 WorkBuddy 更新后诊断主题兼容性、预览主题，或在不修改 app.asar 及签名应用包的前提下安全注入和移除运行时主题时，使用此 Skill。
---

# 安全地为 WorkBuddy 换肤

为 WorkBuddy 创建纯运行时的主题。**绝不**修改 WorkBuddy 应用程序包、`app.asar`、其完整性元数据、代码签名、认证数据或用户对话记录。

## 阅读操作合约

在检查应用、编写 CSS、应用主题或验证新版本 WorkBuddy 之前，请先阅读 [references/workbuddy-contract.md](references/workbuddy-contract.md)。该文件包含已验证的应用结构、设计合约、选择器、安全边界和 QA 矩阵。

## 选择工作流

- **新建视觉参考**：检查参考素材，编写设计合约，然后从 `assets/` 下的已有主题文件夹入手或创建一个同级主题文件夹。
- **兼容性排查**：运行 `node scripts/workbuddy-theme.mjs inspect`，再在已授权换肤的会话中运行 `node scripts/workbuddy-theme.mjs probe`，将报告的版本号、渲染器 URL、稳定根节点、设计令牌、几何参数和溢出情况与参考合约进行对比。
- **验证**：运行 `node scripts/validate-theme.mjs /absolute/theme-directory`。
- **预览**：打开主题目录下的 `preview.html`；注意这仅是设计预览，并非经过验证的 WorkBuddy 截图。
- **应用或恢复**：遵循下方的显式授权门槛流程。

## 先写设计合约，再写 CSS

请记录以下内容：

- 浅色或深色模式及其原因
- 语义化调色板：画布、表面、浮层、输入、文本、辅助文字、强调色、边框、聚焦、成功、警告、危险、差异对比、代码和终端
- 视觉主题元素及其非交互式放置位置
- 允许变更的表面区域
- 必须保持不变的原生几何尺寸、控件、状态和数据
- 桌面端和窄视口的目标尺寸

默认保留 WorkBuddy 的原有布局。通过设计令牌、表面材质、边框、阴影、字体排版和非交互式装饰来翻译参考素材。不要将海报坐标直接当成应用的绝对布局来使用。

## 构建一个主题

使用以下主题文件夹结构：

```text
<theme-id>/
├── theme.json
├── theme.css
├── optional-artwork.png
└── preview.html
```

`theme.json` 必填字段：`schemaVersion`（1）、`id`（kebab-case 格式）、`displayName`、`version`（语义化版本）、`mode`（light 或 dark）、`css`（相对路径）、`design`（对象，含 layoutMode、allowedChanges、preserve、verificationViewports 字段）、`palette`（对象，含 canvas、surface、raised、input、text、muted、accent、border、focus、success、warning、danger、terminalBackground、terminalForeground 字段）。可选字段：`art`（素材相对路径）、`testedWorkBuddy`、`description`。

如果使用位图素材，请在 `theme.json` 中声明一个相对路径 `art`，并在 CSS URL 中放置 `__WORKBUDDY_THEME_ART__` 占位符。运行时会校验该路径，并将占位符替换为内嵌的 data URL，这样注入后的主题就没有任何绝对路径的素材依赖或远程依赖。

CSS 规则必须包裹在 `body[data-workbuddy-theme="<theme-id>"]` 之下。先写语义化变量，然后依次是外壳表面、原生组件根节点、交互状态、装饰、响应式规则和减少动效规则。

优先使用 WorkBuddy 的 `--vscode-*` 变量，因为 5.2.6 版本暴露了一套与 VS Code 兼容的主题令牌接口。仅在已验证的稳定根节点上添加窄作用域规则，例如 `.conversation-sidebar`、`.teams-container`、`.teams-main-content`、`.detail-panel-container`、`.cbChat`、`.claw-agent-chat-pane`、`.codebuddy-menu-container` 和 `.codebuddy-menubar`。

**绝不**在 `*`、`aside *`、`main *`、宽泛的后代选择器组或通用 SVG 元素上设置会改变状态的属性。装饰必须使用 `pointer-events: none`。不要隐藏、移动或缩放原生控件。

每次可见变更后，递增 `theme.json` 中的 `version` 字段。

## WorkBuddy 5.2.6 实施经验

以下为已验证的约束条件，不可忽略：

- 深色主题不能仅依赖 `--vscode-*` 令牌。WorkBuddy 可能在侧边栏标签页、可折叠项目标题、任务标题/时间区域、首页建议按钮和编辑器控件上保留 `light` 类名和硬编码的浅色或黑色。注入后应探测它们的计算前景色和背景色，然后仅在最小的稳定组件根节点上修复。切勿使用笼统的后代颜色或透明度重置。
- 让每个可见轮廓只有一个负责者。`.wb-home-composer` 是一个外层容器，包含建议控件、圆角输入区域及其底部栏；不要在这个包装器上绘制输入框轮廓。保留其材质和阴影，然后将聚焦或强调色轮廓放在 `[class*="_mainArea_"]` 上，其原生圆角几何形状才是文本输入的边界。当添加边框会改变几何尺寸时，优先使用内阴影（`inset box-shadow`）。
- 不要用通用系统字体去模仿可识别的游戏或品牌标识文字。如果确实需要逼真的标题艺术字，请生成或提供位图素材；否则省略它，让整体视觉氛围来承载主题。
- 在 WorkBuddy 5.2.6 上使用大尺寸嵌入素材时，直接在已验证的背景规则上使用 `url("__WORKBUDDY_THEME_ART__")` 并赋予该规则所需的优先级。存放在 CSS 自定义属性中的数 MB data URL 可能会在此渲染器中静默地使解析后的背景失效。仅引用占位符一次，以避免注入的样式表体积翻倍。
- 预期生成的任务标题类名上会有高特异性原生选择器。在 `probe` 中确认选择器匹配和计算输出；如果窄作用域规则仍然不生效，添加稳定的 `#root` 锚定，而不是将规则扩大到所有侧边栏后代。

## 应用前验证

运行：

```bash
node scripts/validate-theme.mjs /absolute/theme-directory
node scripts/workbuddy-theme.mjs dry-run /absolute/theme-directory
```

修复所有错误。将警告视为待处理的 QA 事项。静态验证并不能证明在真实应用中的兼容性。

## 应用授权门槛

向没有已有调试端点的 WorkBuddy 实例应用主题，需要退出并重新启动 WorkBuddy，同时带一个仅限本地回环的 Chrome DevTools Protocol 端口。**在操作前必须征得用户明确许可。** 向用户说明当前 WorkBuddy 任务可能会中断，且该本地调试端口仅在该次应用会话期间可用。

获得许可后：

```bash
node scripts/workbuddy-theme.mjs apply /absolute/theme-directory --launch
```

如果 WorkBuddy 已经暴露了配置的本地端口，则省略 `--launch`。运行时会注入一个自己拥有的 `<style>` 元素，用主题 ID 标记 body，并启动一个小型本地守护进程以便在渲染器重载后重新注入。它不会修改签名应用包。

检查状态：

```bash
node scripts/workbuddy-theme.mjs status
node scripts/workbuddy-theme.mjs verify-guard
```

随时恢复原生界面：

```bash
node scripts/workbuddy-theme.mjs restore
```

恢复操作会移除注入的样式并停止守护进程。调试端口本身仅在 WorkBuddy 退出并正常重新启动后才会关闭。

## 切换已安装的主题

当用户想选择已有主题而非创作新主题时，使用内置的跨主题启动器：

```bash
node scripts/switch-theme.mjs --list
node scripts/switch-theme.mjs <theme-id>
node scripts/switch-theme.mjs --status
node scripts/switch-theme.mjs --restore
```

不加参数运行会打开一个交互式编号菜单。在 macOS 上，双击项目根目录下的 `switch-theme.command`；在 Windows 上，双击 `switch-theme.bat`。如果调试端点不可用，切换器会在用户授权应用重启后，通过相同的仅限本地回环的运行时重新启动 WorkBuddy。主题源文件和验证逻辑在 macOS 和 Windows 之间完全可移植。

## 真机验收

应用主题后，在宽屏和窄屏两种宽度下验证参考文件中的完整矩阵。尽可能截取真实截图并检查计算样式。将证据按以下步骤分别报告：

1. 已设计
2. 静态验证通过
3. 已应用
4. 视觉验证通过
5. 已成功恢复

切勿仅凭静态预览或注入标记就声称已完成视觉验证。
