# WorkBuddy 主题 Skill 使用指引

## 概述

`workbuddy-theme` 是一个 WorkBuddy Skill，用于在 WorkBuddy 桌面应用中创建、预览、应用和切换运行时 CSS 主题。主题通过 Chrome DevTools Protocol (CDP) 注入，不修改 WorkBuddy 安装包或 `app.asar`，不会影响应用的签名完整性。

**支持系统**：macOS / Windows

---

## 环境要求

- WorkBuddy 桌面应用 v5.2.6 或更新版本
- Node.js 18+
- 应用关闭时需授权一次调试端口重启

---

## 首次使用

### 终端方式（推荐）

1. 打开终端，进入项目目录：

```bash
cd workbuddy-theme
```

2. 查看可用主题：

```bash
node scripts/switch-theme.mjs --list
```

3. 选择一个主题应用（以"极简黑"为例）：

```bash
node scripts/switch-theme.mjs template-minimal-dark
```

### 双击方式

- **macOS**：在 Finder 中双击 `switch-theme.command`
- **Windows**：在资源管理器中双击 `switch-theme.bat`

弹出编号菜单后输入数字选择主题即可。

### 关于首次授权的说明

第一次应用主题时，WorkBuddy 需要退出并重启一次，以开启本地的 Chrome DevTools Protocol 调试端口。终端会提示确认，恢复后调试端口的存在**不会影响**后续正常使用。重启后主题自动生效，之后切换主题不再需要重启。

---

## 快速开始

### 1. 查看可用主题

```bash
node scripts/switch-theme.mjs --list
```

输出示例：
```
template-minimal-light  极简白          v1.0.0
honor-of-kings          王者荣耀        v0.1.5
frozen                  冰雪奇缘        v0.1.0
zootopia                疯狂动物城      v0.1.0
wizard-of-oz            绿野仙踪        v0.1.0
tom-and-jerry           猫和老鼠        v0.1.0
kungfu-panda            功夫熊猫        v0.1.0
sherlock-holmes         福尔摩斯        v0.1.0
```

### 2. 交互式切换主题

```bash
node scripts/switch-theme.mjs
```

会弹出编号菜单，输入数字选择主题即可。

也可以在文件管理器中双击：
- macOS：`switch-theme.command`
- Windows：`switch-theme.bat`

### 3. 直接切换指定主题

```bash
node scripts/switch-theme.mjs template-minimal-light
```

### 4. 恢复原生主题

```bash
node scripts/switch-theme.mjs --restore
```

---

## 内置主题

Skill 内置了 8 套主题皮肤：

| ID | 名称 | 模式 | 主色调 | 说明 |
|---|---|---|---|---|
| `template-minimal-light` | 极简白 | 浅色 | 灰蓝 | 干净极简，专注编码 |
| `honor-of-kings` | 王者荣耀 | 深色 | 暗蓝+皇家金 | 五英雄全景背景（需位图素材） |
| `frozen` | 冰雪奇缘 | 浅色 | 冰晶蓝白 | 艾莎安娜，冰雪宫殿 |
| `zootopia` | 疯狂动物城 | 浅色 | 暖橙+草原绿 | 动物城活力都市 |
| `wizard-of-oz` | 绿野仙踪 | 浅色 | 翡翠绿+金黄 | 黄砖路通往翡翠城（含位图素材） |
| `tom-and-jerry` | 猫和老鼠 | 浅色 | 金黄+番茄红 | 经典卡通欢乐配色 |
| `kungfu-panda` | 功夫熊猫 | 深色 | 翡翠绿+竹金 | 神龙大侠禅意竹林 |
| `sherlock-holmes` | 福尔摩斯 | 深色 | 复古棕+琥珀金 | 贝克街 221B 维多利亚风 |

---

## 1 分钟自定义（只改配色）

大多数用户只需要换一组颜色，不需要写一行 CSS。最快路径：

### 第 1 步：复制一个模板

在 `assets/` 下，选择风格最接近的主题复制一份。比如你想做一个暖色调主题，以"疯狂动物城"为起点：

```bash
cp -r assets/zootopia assets/my-warm-theme
```

### 第 2 步：改 theme.json

打开 `assets/my-warm-theme/theme.json`，修改以下字段：

```json
{
  "id": "my-warm-theme",
  "displayName": "暖阳主题",
  "description": "我自己的暖色调主题",
  "palette": {
    "canvas": "#FFF5EE",
    "accent": "#FF6B35",
    "text": "#2A1A10",
    "muted": "#8C6B55",
    "border": "#F0DDD0"
  }
}
```

- `id`：唯一标识，kebab-case 格式，不能和已有的重复
- `displayName`：显示在菜单里的中文名
- `palette`：改你想换的颜色，不改的字段保持模板原值

### 第 3 步：验证并应用

```bash
# 验证
node scripts/validate-theme.mjs assets/my-warm-theme

# 查看是否出现在列表中
node scripts/switch-theme.mjs --list

# 应用
node scripts/switch-theme.mjs my-warm-theme
```

搞定。如果想进一步调整（换字体、改圆角、加背景图等），再看下面的完整创建流程。

---

## 创建自定义主题（从零开始）

### 第一步：确定设计方向

在动手写 CSS 之前，先回答以下问题：

1. **浅色还是深色？**为什么？
2. **主色调**是什么？辅助色是什么？
3. **装饰密度**：极简 / 平衡 / 丰富？
4. **哪些区域可以改？**哪些必须保持原样？

### 第二步：创建主题文件夹

在 `assets/` 下新建一个目录（推荐复制最近的模板作为起点）：

```text
assets/my-theme/
├── theme.json      -- 主题元数据
├── theme.css       -- 样式规则
├── preview.html    -- 设计预览（可选）
└── my-art.png      -- 背景素材（可选）
```

### 第三步：编写 theme.json

```json
{
  "schemaVersion": 1,
  "id": "my-theme",
  "displayName": "我的主题",
  "description": "一段简短描述",
  "version": "0.1.0",
  "mode": "dark",
  "css": "theme.css",
  "art": "my-art.png",
  "testedWorkBuddy": ["5.2.6"],
  "design": {
    "layoutMode": "native-immersive",
    "decorDensity": "balanced",
    "backgroundScope": "workspace",
    "modeReason": "为什么选这个模式",
    "allowedChanges": ["semantic colors", "surface materials", "borders", "shadows", "interaction states"],
    "preserve": ["native geometry", "native controls", "native visibility", "native hit targets", "native routes", "user data"],
    "verificationViewports": ["1440x900", "980x760"]
  },
  "palette": {
    "canvas": "#1A1C24",
    "surface": "#222530",
    "raised": "#2A2D38",
    "input": "#252833",
    "text": "#E4E6F0",
    "muted": "#8A8FA8",
    "accent": "#6C8EFF",
    "border": "#383B48",
    "focus": "#6C8EFF",
    "success": "#4ECB9A",
    "warning": "#F0B848",
    "danger": "#F0677A",
    "terminalBackground": "#1A1C24",
    "terminalForeground": "#E4E6F0"
  }
}
```

### 第四步：编写 theme.css

**关键规则：**

1. **所有选择器必须包裹在** `body[data-workbuddy-theme="<theme-id>"]` 下
2. 优先使用 `--vscode-*` CSS 变量（WorkBuddy 5.2.6 原生支持）
3. 仅在以下稳定根节点上添加窄作用域规则：
   - `.conversation-sidebar` -- 左侧边栏
   - `.teams-container` / `.teams-main-content` -- 主内容区
   - `.detail-panel-container` -- 右侧面板
   - `.cbChat` / `.claw-agent-chat-pane` -- 对话区
   - `.codebuddy-menu-container` -- 菜单
4. 装饰元素必须加 `pointer-events: none`
5. 不要隐藏、移动或缩放原生控件

**最小化模板**（基于 `--vscode-*` 变量）：

```css
body[data-workbuddy-theme="my-theme"] {
  color-scheme: dark;

  /* Step 1: 自定义变量 */
  --wb-canvas: #1A1C24;
  --wb-surface: #222530;
  --wb-raised: #2A2D38;
  --wb-input: #252833;
  --wb-text: #E4E6F0;
  --wb-muted: #8A8FA8;
  --wb-accent: #6C8EFF;
  --wb-border: #383B48;
  --wb-focus: #6C8EFF;

  /* Step 2: 映射到 VS Code 令牌 */
  --vscode-foreground: var(--wb-text);
  --vscode-editor-background: var(--wb-surface);
  --vscode-sideBar-background: var(--wb-raised);
  --vscode-input-background: var(--wb-input);
  --vscode-focusBorder: var(--wb-focus);
  --vscode-button-background: var(--wb-accent);
  /* ... 完整映射见模板 CSS 文件 */

  /* Step 3: 全局样式 */
  color: var(--wb-text);
  background: var(--wb-canvas);
}

/* Step 4: 表面层精确覆写 */
body[data-workbuddy-theme="my-theme"] .conversation-list {
  background: var(--wb-raised);
  border-right: 1px solid var(--wb-border);
}

body[data-workbuddy-theme="my-theme"] ::selection {
  color: var(--wb-text);
  background: rgba(255,255,255,0.16);
}

/* Step 5: 减少动效 */
@media (prefers-reduced-motion: reduce) {
  body[data-workbuddy-theme="my-theme"] * {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
```

**如果使用背景素材图**：

在 CSS 中用 `__WORKBUDDY_THEME_ART__` 占位符，运行时会自动替换为内嵌的 data URL：

```css
background-image: url("__WORKBUDDY_THEME_ART__");
```

**禁止事项**：

- `@import` 远程样式
- `url(https://...)` 外部资源
- `aside *` 或 `main *` 宽泛选择器
- `display: none !important` 隐藏原生控件

### 第五步：编写 preview.html

preview.html 是静态设计预览，不连接 WorkBuddy。提供一个模拟的界面布局能帮助你在注入前直观感受效果。参考 `assets/template-*/preview.html` 的结构。

### 第六步：运行预览

在浏览器中打开 `preview.html` 即可预览效果。注意这只是静态预览，实际效果以注入后的真机为准。

---

## 验证主题

### 静态验证

```bash
node scripts/validate-theme.mjs assets/my-theme
```

会检查：
- theme.json 字段完整性
- CSS 作用域范围是否正确
- 是否有禁止的选择器或 URL
- 大括号是否匹配
- 是否包含响应式和减少动效规则

修复所有错误后再继续。

### 预演检查

```bash
node scripts/workbuddy-theme.mjs dry-run assets/my-theme
```

输出主题 ID、版本、CSS 体积、素材是否内嵌等信息。

---

## 应用主题

**1. 如果 WorkBuddy 已经在调试模式运行**（端口 9339 可访问）：

```bash
node scripts/workbuddy-theme.mjs apply assets/my-theme
```

**2. 首次应用或调试端口不可用**，需要重启 WorkBuddy：

> WorkBuddy 需要退出重启以开启调试端口。**当前正在进行的任务可能会中断。**

```bash
node scripts/workbuddy-theme.mjs apply assets/my-theme --launch
```

**3. 检查状态**：

```bash
node scripts/workbuddy-theme.mjs status
```

**4. 验证守护进程**（测试渲染器重载后主题是否正确恢复）：

```bash
node scripts/workbuddy-theme.mjs verify-guard
```

**5. 恢复原生主题**：

```bash
node scripts/workbuddy-theme.mjs restore
```

---

## 诊断和调试

### 检查 WorkBuddy 运行状态

```bash
node scripts/workbuddy-theme.mjs inspect
```

输出：平台、应用路径、版本号、调试端口状态、当前运行时状态。

### 探测渲染器

主题注入后，运行以下命令采集真实的计算样式：

```bash
node scripts/workbuddy-theme.mjs probe
```

输出包括：body 属性、`--vscode-*` 变量值、稳定根节点数量、viewport 尺寸、overflow、composer 组件树、侧边栏文字颜色等。

### 常见问题

| 问题 | 原因 | 解决方案 |
|---|---|---|
| 调试端口连接失败 | WorkBuddy 未以调试模式启动 | 使用 `--launch` 参数重启 |
| 深色主题侧边栏文字不可见 | WorkBuddy 保留了 `light` 类名 | 在 `probe` 输出中检查，用窄选择器修复 |
| 主题注入后渲染器重载丢失 | 守护进程未启动 | 运行 `status` 检查 guardPid |
| CSS 选择器不生效 | 原生选择器特异性更高 | 加 `#root` 锚定或提高特异性 |
| 大尺寸背景图不显示 | data URL 超出 CSS 变量限制 | 直接在 `background-image` 规则中使用 `__WORKBUDDY_THEME_ART__` |

---

## 生命周期

```text
[编写] -> [验证 validate] -> [预演 dry-run]
   -> [预览 preview.html]
   -> [申请用户许可]
   -> [应用 apply --launch]
   -> [检查 status / verify-guard]
   -> [真机验收 probe]
   -> [恢复 restore]
```

---

## 安全边界

- 主题注入不会修改磁盘上的任何 WorkBuddy 文件
- 调试端口仅绑定 `127.0.0.1`，外网不可访问
- 每个主题只拥有一个 `<style>` 元素 (`workbuddy-theme-runtime`)
- 守护进程在渲染器重载后自动重新注入
- 恢复操作会完全移除注入的样式
- 调试端口在 WorkBuddy 正常重启后自动关闭

---

## 文件结构总览

```text
workbuddy-theme/
├── SKILL.md                    -- Skill 定义（英文）
├── SKILL.zh-CN.md              -- Skill 定义（中文）
├── SKILL-GUIDE.md              -- 本使用指引
├── switch-theme.command        -- macOS 双击启动器
├── switch-theme.bat            -- Windows 双击启动器
├── agents/                     -- Agent 配置
├── assets/                     -- 主题资源
│   ├── BINARY-ASSETS.md        -- 二进制素材说明
│   ├── template-minimal-light/  -- 极简白
│   ├── honor-of-kings/          -- 王者荣耀（含位图素材）
│   ├── frozen/                  -- 冰雪奇缘
│   ├── zootopia/                -- 疯狂动物城
│   ├── wizard-of-oz/            -- 绿野仙踪
│   ├── tom-and-jerry/           -- 猫和老鼠
│   ├── kungfu-panda/            -- 功夫熊猫
│   └── sherlock-holmes/         -- 福尔摩斯
├── references/
│   └── workbuddy-contract.md   -- 应用合约与 QA 矩阵
└── scripts/
    ├── workbuddy-theme.mjs     -- 核心注入引擎
    ├── switch-theme.mjs        -- 交互式主题切换器
    ├── validate-theme.mjs      -- 静态验证工具
    └── compress-artwork.mjs    -- PNG 压缩工具（用 sharp 重新编码）
```

## 关于位图素材

`honor-of-kings` 主题使用了位图背景（PNG），通过 `theme.json` 的 `art` 字段声明。运行时引擎会自动读取并内嵌为 `data:` URL。其余 7 套主题完全不依赖位图。
