# 00 · Ubuntu 迁移路线图与代码地图

> **🔒 封板（2026-12-09）**：底座文档 `00`、`01` 已完成并封板，迁移暂停。**在用户明确宣布"启动项目"之前，不编写任何 Round 1–11 文档，也不开始原生开发。** 启动时先按本文开头的"行号基准"重新核对 `dock.html` 行号（封板期间原型可能还会改动），再从 Round 1 开始。

> **行号基准**：`dock.html`，共 **29,618 行**，内容与 `main@c2866d8`（任务栏第一版）逐字节一致。本文所有行号都以这一版为准。
> **源码一旦改动，行号可能漂移。** 每轮开工前先用本文给出的锚点（函数名、选择器、`id`）做一次 grep 核对；发现漂移就先修正本文，再动笔。
> **配套文件**：`01-global-design-tokens.md`（全局 Token）。新会话开工只需加载 `00`、`01` 和当轮的 `round-0N-*.md`。
> **行号约定**：DOM 节点的起始行指**元素标签所在行**，不含它上方的 HTML 注释；结束行指闭合标签所在行。CSS 区间不含 `</style>` 行。
> **轮次编号**：共 12 轮，编号 Round 0 – Round 11，没有 Round 12。

---

## 1. 文档体系与使用方法

### 1.1 文件清单

| 文件 | 内容 | 状态 |
|---|---|---|
| `00-roadmap-and-codemap.md` | 路线图、代码地图、跨模块契约、平台底座映射 | ✅ |
| `01-global-design-tokens.md` | 材质 / 色彩 / 字体 / 尺寸 / 圆角 / 阴影 / 弹簧 / 层级 / 性能约定 | ✅ |
| `round-01-taskbar.md` … `round-11-desktop-stage.md` | 每个模块一份详细规格 | 见 §2 |

命名规则：`round-0N-<英文短名>.md`，英文短名取 §2 表格里的"短名"列。Round 10、11 写作 `round-10-…`、`round-11-…`。

### 1.2 每轮文档的固定结构（6 章）

1. **模块范围与依赖**：本轮边界；用到的全局 Token（直接写 `01` 里的变量名）；与 Round 1 任务栏及其他轮的接口、避让、互斥关系。
2. **DOM 结构与布局规格**：组件层级树、定位锚点、默认尺寸与展开 / 收起 / 拖拽态尺寸、防溢出与避让计算。
3. **视觉与微交互动效细节**：常态 / Hover / Active / Focus / 展开 / 收起 / 拖拽 / 禁用等全部状态的数值变化、触发条件、时序、关键帧或弹簧参数、防闪烁 / 防残影处理。
4. **完整状态机与事件逻辑**：内部状态变量清单、鼠标 / 滚轮 / 快捷键 / 失焦收起的处理流程、边界情况（空数据、超长文本、快速连点、异常态）。
5. **Ubuntu 落地映射与数据源**：逐项指出原型里的 Mock 数据或浏览器 API，在 Ubuntu 上对应的真实数据源、系统服务、IPC、窗口管理能力。原型里没有、迁移必须补齐的内容统一标 `[迁移补充建议]`。
6. **验收清单（DoD）与未来落地启动指令**：可勾选的验收条目，以及一段给全新会话的精简启动提示词（写明只需加载 `00`、`01` 和本文件）。

**质量红线**：所有样式、尺寸、动效参数、状态流转必须来自源码真实逻辑，逐项注明行号。禁止"同理 / 略 / 以此类推 / 参考源码"这类写法。

### 1.3 读取策略（省额度）

- 先读 `00` 的 §3.4 找到本轮行号区间，再**只按区间分段读取**，外加它直接调用的局部辅助函数。
- 横跨全文件的东西（`z-index`、快捷键、`window.*` 句柄、原生命令）已经在 `00` §4 和 `01` 里汇总好了，不要再全文扫描。
- 标为"混合区"的区间要按函数名 grep 取用，不要整段通读。

### 1.4 目标平台约定（已确认：Ubuntu + Niri）

| 层 | 约定 | 来源 |
|---|---|---|
| 系统 | Ubuntu 26.04，Wayland 会话，合成器 **Niri** | 已确认的原生方案 |
| 渲染 | Rust + **iced 0.14**（锁定版本）+ **iced_exwlshell 0.21.x**，不使用 HTML / WebView | 同上 |
| 窗口模型 | 每个输出一块**固定尺寸的透明 layer surface**，所有岛在其中用弹簧绘制；**输入区域跟随各岛外框**（对应原型的 HitRect，见 §4.9） | 同上 |
| 异步与系统总线 | tokio + zbus（D-Bus） | 同上 |
| 全局快捷键 | Niri `binds` → `islandctl` 命令行 → Unix socket → 岛进程；完整动作清单见 §4.9.4 | 同上 |
| 代理 | sing-box / mihomo 的 Clash API；v2rayN 只负责订阅管理 | 同上 |
| 许可风险 | `niri-ipc` crate 为 **GPL-3.0**。`[迁移补充建议]` 不引入它：Niri 的 `$NIRI_SOCKET` 是逐行 JSON 协议，用 serde 自写一个小客户端即可覆盖任务栏需要的窗口列表、聚焦、关闭和事件流 | 同上 |
| 验证环境 | WSL2（Ubuntu 26.04，Rust 1.97）做编译与单测；用户在 Niri 实机验收 | 同上 |

原型里已经有一层"原生桥"（`services/bridge.js`，原本面向 Tauri），它的命令名和事件名就是迁移时的**现成 IPC 清单**，见 §4.9。照搬原型会撞上的 Wayland 协议限制（键盘焦点、点击外部收起、输入区缺口、独占区、剪贴板监听、拖出文件），以及需要用户拍板的事项，集中写在 §4.11。

---

## 2. 路线图

| Round | 模块 | 短名 | 一句话范围 | 文档编写状态 |
|---|---|---|---|---|
| 0 | 底座：路线图 + 全局 Token | `foundation` | 本文件与 `01` | - [x] 已完成 |
| 1 | 应用任务栏 | `taskbar` | 固定 + 运行中应用；左侧竖排（默认）/ 左上角横排 / 底部 Dock 三种位置；悬停提示、右键菜单、运行点 | - [ ] 未开始 |
| 2 | 中置左岛 | `center-left` | 时间、音乐（黑胶、歌词、进度）、月历 + 当天待办；胶囊模式滚轮切换 | - [ ] 未开始 |
| 3 | 代理岛 + 左岛↔代理融合岛 | `center-proxy` | 节点 / 路由 / 系统代理 / TUN、本地出口、流量图、剪贴板导入确认；左岛与代理岛融合后的主焦点单栏 | - [ ] 未开始 |
| 4 | 终端岛 + 桌面终端窗口 | `terminal` | 40px 命令胶囊、指令库、顶栏槽位；桌面终端窗口改为真实终端（kitty，由 Niri 管理，见 §4.11.4），本轮写启动方式、窗口计数和开窗动效换算 | - [ ] 未开始 |
| 5 | 右侧 Dock | `right-dock` | 顶条托盘、控制中心（网络 / 蓝牙 / 音频 / 亮度 / 电源）、输入法面板、托盘面板、竖排模式；**共享控件**（开关、滑杆、分段、列表行）的规格归本轮 | - [ ] 未开始 |
| 6 | 岛间融合 / 撕开 | `fusion` | 拖拽合岛与撕开的阈值和物理、液态颈部连接、拓扑存储；代理+终端、终端+左岛、终端+右 Dock 三种融合岛 | - [ ] 未开始 |
| 7 | 任务岛（实时活动） | `live-activity` | 任务进度环、+N、列表行、与宿主岛融合成胶囊 | - [ ] 未开始 |
| 8 | 通知与系统反馈 | `notify` | 通知卡片栈、底部 Toast、系统反馈胶囊（OSD / 事件）、统一 Tooltip、层叠顺序管理 ZStack | - [ ] 未开始 |
| 9 | 右缘侧抽屉 | `side-drawer` | 邮件 / 粘贴板 / 工作栏 / 待办四个页签 + 活力图卡片；右缘热区与 Alt+D；宽度比例 | - [ ] 未开始 |
| 10 | Everything 搜索 + 文件预览 | `search` | 顶部下落的搜索面板、筛选、键盘导航、右侧预览栏（与通知列协同） | - [ ] 未开始 |
| 11 | 桌面舞台与演示台 | `desktop-stage` | 壁纸、材质切换、清透玻璃折射与试镜胶囊、亮度 / 夜灯遮罩、电源模拟、演示控制台、边缘隐藏（peek）、光晕开关 | - [ ] 未开始 |

**分组说明**

- 待办页签放在 Round 9（它是侧抽屉的一页）。待办数据 `window.DockTodos` 同时被 Round 2 的月历卡读写，两轮都要写清共享契约。
- 邮件的渲染与事件代码在 `right-dock.js` 里，但界面显示在侧抽屉，所以归 Round 9。`Alt+N` 和原生动作 `notifications` 都经 `setActivePanel('mail')` 转到 `toggleMailInDrawer()`（20482、23460），同样归 Round 9。Round 5 只写托盘图标上的未读角标联动。
- 粘贴板、工作栏的代码散在 `center-island.js` 闭包里（页签、弹层、渲染、键盘导航、拖入判定），Round 9 的必读区间已在 §3.6 逐条列出，含与 Round 2 / 3 共用的混合区。
- 共享控件（开关、滑杆、分段、列表行）的样式集中在 `right-dock.css`，由 Round 5 写一次完整规格，其他轮引用 Round 5 的章节，不再重复描述。

---

## 3. 代码地图

### 3.1 文件总体分区

| 区段 | 行号 | 内容 |
|---|---|---|
| `<head>` | 3–7142 | |
| `style#twStyles` | 8–10 | Tailwind 预编译结果（第 9 行，单行压缩） |
| `style#dockStyles` | 11–7141 | 全部手写样式，分五个"文件"，见 §3.2 |
| `<body>` DOM | 7143–8746 | 见 §3.3 |
| 主脚本（模块化） | 8747–26563 | 18 个内部模块，见 §3.4 |
| 独立脚本 / 样式块 | 26564–29616 | 11 个 `<script>` 标签（共 12 段 IIFE，搜索与待办共用 27635–28369 这一个标签）+ 2 段 `<style>`，见 §3.5 |

### 3.2 样式分段（`style#dockStyles`）

| 行号 | 段落 | 说明 |
|---|---|---|
| 12–176 | `styles/tokens.css` | `:root` Token（黑曜石默认值）、oklab 分支、焦点环、`body`、Tauri 降级规则、`.mono`、`.sr-only` |
| 177–327 | `base.css` · 桌面画布与壁纸 | 默认 / bright / cyber 壁纸、亮度与夜灯遮罩 |
| 328–368 | `base.css` · 顶部锚点 | `.right-dock-anchor`、`#rightPeekStrip`、`idle-dim` |
| 369–523 | `base.css` · 岛基座 | `.morph-island`、`::before` 高光、`::after` 光晕（已停用）、`.grain-overlay`、环境光、告警脉冲 |
| 524–687 | `base.css` · Skiper 动效组件 | Tooltip、导入确认、平滑光标、数字滚动、播放键、粒子消散画布 |
| 688–966 | `base.css` · 清透玻璃演示 | 自定义壁纸层、anime 壁纸、`glass-clear` 材质、折射、试镜胶囊 |
| 967–2177 | `styles/right-dock.css` | 右 Dock 顶条、面板舞台、**共享控件**、邮件卡、托盘格、电源抽屉、HUD 胶囊、电源模拟、旧版底部任务栏 |
| 2178–3699 | `styles/center-island.css` | 中置锚点、歌词、页签、活力图、剪贴板、黑胶、环境光、光晕开关、融合超级岛外壳、轮播、子页签、点击反馈、专辑代理、四点指示器 |
| 3700–3850 | `styles/terminal-island.css` · 共存与挤压 | 中置让位、右 Dock 竖排、胶囊横竖变形 |
| 3851–4342 | `terminal-island.css` · 终端岛 | 命令胶囊、指令库、桌面终端窗口、共享融合超级岛 |
| 4343–7141 | `terminal-island.css` · Polish 与 Round 补丁 | 按 `Round NN` 注释分块，逐块归属见 §3.6 |

### 3.3 DOM 顶层节点（`<body>` 7143–8746）

| 行号 | 节点 | 归属轮 |
|---|---|---|
| 7144 | `div#desktopRoot.win-desktop.glass-cream.wp-cream`（根，默认奶白材质 + 奶白壁纸） | 11 |
| 7145–7147 | `#customWallpaperLayer`、`#brightnessVeil`、`#nightlightVeil` | 11 |
| 7150–7161 | `svg#liquidGlassSvgDefs`（`#lgRefractPill`、`#lgRefractLens` 折射滤镜） | 11 |
| 7164–7672 | `div#islandAnchor`（中置锚点） | 2 / 3 / 7 |
| 7165 | ↳ `#dragTearHint` | 6 |
| 7167–7194 | ↳ `#taskIsland`（7167）、`#taskFusedIsland`（7180） | 7 |
| 7195–7338 | ↳ `#leftIsland` | 2 |
| 7339–7537 | ↳ `#fusedIsland`（左岛 + 代理融合） | 3 |
| 7538–7659 | ↳ `#proxyIsland` | 3 |
| 7660–7671 | ↳ `#importConfirm` | 3 |
| 7677–7745 | `#terminalIsland` | 4 |
| 7748 | `#terminalWindowsLayer` | 4 |
| 7751–7829 | `#midFusedIsland`（代理 + 终端） | 6 |
| 7832–7965 | `#termLeftFusedIsland`（终端 + 左岛） | 6 |
| 7967 | `#rightDragTearHint` | 6 |
| 7971–8336 | `div#rightDockAnchor` | 5 / 6 |
| 7973–8087 | ↳ `#rightFusedIsland`（终端 + 右 Dock） | 6 |
| 8088–8336 | ↳ `#rightDockShell`（`#dockAmbientMesh` 8090、`#dockPillStrip` 8093、`#dockBodyStage` 8142） | 5 |
| 8342–8519 | `main`（8342）› `#demoCard`（8343–8518，演示控制台） | 11 |
| 8520–8522 | `#demoDockPill` | 11 |
| 8526 | `#leftDrawerHotzone` | 9 |
| 8527–8618 | `aside#leftDrawer`（名为 left，实际贴**右缘**） | 9 |
| 8623 | `#evScrim` | 10 |
| 8624–8652 | `section#evSearch`（`#evChips` 8634、`#evListWrap` 8643） | 10 |
| 8653–8656 | `section#evPreview`（`#evPvStage` 8655） | 10 |
| 8659–8682 | `#clearGlassLens` | 11 |
| 8685–8689 | `#tbRoot[data-mode]`（`#tbShell` 8686、`#tbApron` 8687、`#tbLayer` 8688） | 1 |
| 8690 | `#tbTip` | 1 |
| 8691 | `#tbMenu` | 1 |
| 8694–8710 | `#unifiedHudIsland`（HUD / 系统反馈胶囊） | 8 |
| 8712 | `#ntDeck` | 8 |
| 8713 | `#ntToast` | 8 |
| 8715–8716 | `#centerPeekStrip`、`#rightPeekStrip` | 11 |
| 8718–8725 | `#clipPopover` | 9 |
| 8728–8733 | `#skiperTooltip` | 8 |
| 8735 | `#toast`（旧版通用 Toast） | 8 |
| 8736 | `p#liveRegion`（读屏播报） | 8 |
| 8737–8742 | `#powerSimOverlay` | 11 |

### 3.4 主脚本内部模块（8747–26563）

加载器在 8748–8760（`__mods` / `__req`，CommonJS 风格的单文件打包）。组装根在 `main.js`。

| 模块 | 行号 | 职责 | 归属 |
|---|---|---|---|
| `core/event-bus.js` | 8762–8803 | 带隔离错误日志的事件总线 | 底座 |
| `core/lifecycle.js` | 8804–8881 | 监听器生命周期作用域 | 底座 |
| `core/constants.js` | 8882–9056 | `LAYOUT_TOKENS`、`SPRING_PROFILES`、`FUSION_SPRING_TUNING`、`MERGE_PARTICIPANTS`、`EVENTS` | 底座（`01` §4、§6） |
| `core/topology-store.js` | 9057–9274 | 中置 / 右侧 / 终端几何指标的共享存储 | 6 |
| `core/physics.js` | 9275–10055 | 单 rAF 心跳、归一化弹簧、`hbAnimate` 弹簧补间、交错显现 `createReveal` | 底座（`01` §6） |
| `core/ui-primitives.js` | 10056–11803 | `createHostRuntime`：Toast、复制、轮播切换、Tooltip 升级、平滑光标、橡皮筋滚动、HUD、peek、Dock 注册、点击外部收起、HitRect | 底座 + 8 + 11 |
| `services/bridge.js` | 11804–12356 | 运行时检测、`invoke` / `listen`、窗口焦点与输入区同步、原生事件绑定、性能计数 | 底座（§4.9） |
| `services/media-service.js` | 12357–12767 | 媒体快照与控制 | 2 |
| `services/proxy-service.js` | 12768–12923 | 代理状态与剪贴板节点解析 | 3 |
| `services/system-service.js` | 12924–13066 | 电源动作、打开系统设置 | 5 / 11 |
| `services/terminal-service.js` | 13067–13203 | 终端会话 | 4 |
| `modules/desktop-stage.js` | 13204–13542 | 折射贴图、弹簧预设按钮、壁纸、材质、试镜胶囊、peek 开关 | 11 |
| `core/drag-controller.js` | 13543–13702 | 指针捕获、拖拽死区、点击屏蔽 | 6 |
| `core/fused-shell.js` | 13703–14211 | 液态连接（颈部 / 尖端轮廓、撕开 / 合并相位、材质读取、绘制）；`window.__liquid` 14188 | 6 |
| `modules/center-island.js` | 14212–19522 | 中置全部逻辑，细分见 §3.6 | 2 / 3 / 7 / 9 |
| `modules/right-dock.js` | 19523–23636 | 右 Dock 全部逻辑，细分见 §3.6 | 5 / 9 / 11 |
| `modules/terminal-island.js` | 23637–26498 | 终端岛、桌面窗口、三种融合岛，细分见 §3.6 | 4 / 6 |
| `main.js` | 26499–26559 | 组装根：bridge → bus → lifecycle → topology → host → services → 四个模块 → 挂 `window.*` | 底座（§4.1） |

### 3.5 独立脚本 / 样式块（26564–29616）

| 行号 | 内容 | 对外句柄 | 归属 |
|---|---|---|---|
| 26564–26641 | 演示台折叠 + 岛展开时变暗 | — | 11 |
| 26642–27258 | 通知卡片族（卡片栈、药丸通道、预览列、倒计时环、滑动关闭、底部 Toast） | `window.PillLane` 26817、`window.PreviewColumn` 26968、`window.Notify` 27256 | 8 |
| 27259–27350 | 统一 Tooltip | — | 8 |
| 27351–27467 | 系统反馈胶囊（OSD + 事件） | `window.SysFX` 27465 | 8 |
| 27468–27634 | 共享层叠顺序 ZStack | `window.ZStack` 27632 | 8 |
| 27635–28201 | Everything 搜索 + 预览（与下一行同属 27635–28369 这一个 `<script>` 标签） | `window.EverythingSearch` 28199 | 10 |
| 28202–28368 | 待办抽屉页（第二段 IIFE，28203 起） | `window.DockTodos` 28355 | 9 |
| 28370–28645 | 侧抽屉开合、右缘热区、Alt+D、宽度比例 | `window.LeftDrawerAPI` 28643 | 9 |
| 28646–28662 | 鼠标点击产生的焦点不画焦点环（`data-pfocus`） | — | 底座（`01` §8） |
| 28663–28676 | `style#pillDetailCss`：短胶囊倒计时细线 + 退场收入胶囊边缘 | — | 8 |
| 28677–28775 | `style#taskIslandCss` | — | 7 |
| 28776–29137 | 任务岛数据层 | `window.TaskActivity` 29101、`window.LiveActivity` 29128 | 7 |
| 29138–29165 | 光晕开关（`localStorage` 键 `dock.glowOff`） | — | 11 |
| 29167–29616 | 应用任务栏 | `window.DockTaskbar` 29599 | 1 |

### 3.6 按轮次的行号区间

> "混合区"表示同一段代码服务多个轮次，按函数名 grep 取用即可。

#### 底座（由 `00` / `01` 负责，各轮直接引用）

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 12–176 | `tokens.css` |
| CSS | 369–523 | 岛基座、颗粒、环境光、共享关键帧（`01` §5） |
| CSS | 655–664 | `.digit-roll-char` 数字滚动（`01` §5.3） |
| CSS | 678–686 | `.vanish-canvas` 粒子消散画布（z 96；由 `vanishRects` / `vanishElements` 10553–10629 绘制） |
| CSS | 1133–1157 | 交错显现的通用样式（右 Dock、中置、终端共用） |
| CSS | 4483–4548 | Polish 交错显现增强、Round 54 内容显现 = 岛自身弹簧进度的函数 |
| CSS | 6095–6117 | Round 14：全局圆角阶梯 `--r-xs/sm/md/lg`、`--focus-ring` 覆盖、键盘焦点环（`01` §5.1、§8） |
| CSS | 6240–6244 | Round 14：细滚动条，仅悬停时显示 |
| JS | 8762–11803 | `event-bus`、`lifecycle`、`constants`、`physics`、`ui-primitives`（宿主运行时） |
| JS | 11804–12356 | `services/bridge.js`（§4.9） |
| JS | 26499–26559 | `main.js` |
| JS | 28646–28662 | 鼠标点出的焦点不画焦点环 |

#### Round 1 · 任务栏 `taskbar`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 4613–4715 | `.tb-root`（z 50）、`.tb-tip`（z 60）、`#tbMenu`（z 9001）；奶白覆盖 4689–4707；`#desktopRoot.tb-at-bottom #demoCard` 4709–4710 |
| CSS | 6234–6239 | Round 14：奶白下的任务栏（暖色图标底、灰色状态、陶土色仅用于运行点） |
| DOM | 8685–8691 | `#tbRoot[data-mode="left"]`、`#tbShell`、`#tbApron`、`#tbLayer`、`#tbTip`、`#tbMenu` |
| DOM（演示台） | 8343–8518 内 | `.tbpos-btn[data-tbpos]` 三个位置按钮 |
| JS | 29167–29616 | 持久化键 `dock.taskbar.v1` 29182（保存 `mode`、`order`、`pinned` 等，29203）；三种模式几何常量 `M` 29206–29210（`left` 29207、`topleft` 29208、`bottom` 29209）；布局 29238、分模式点位 29288、`modeVars` 写根变量 29293–29298、`publishBar` 29300–29310、心跳 29347、交互 29392、模式切换 `setMode` 29580、`window.DockTaskbar` 29599–29607 |
| 依赖 | 9674 | `window.hbRegister`（挂到统一心跳） |
| 对外写出 | 29295 | `#desktopRoot.tb-at-bottom`（底部模式） |
| 对外写出 | 29296 | 根变量 `--ld-bar-bottom`：底部模式 `M.bottom.edge + M.bottom.cross + 4` = 12 + 62 + 4 = **78px**，其余模式 `0px`；侧抽屉在 4726 用它算 `--ld-bottom` |
| 对外写出 | 29300–29310 | `UnifiedHost.topology.updateLiveBounds({ barRightX, barRestRightX })`：左上角模式下发布任务栏右缘（实时值 / 静止值）；静止值变化时再发 `dock:layout`（`source: 'taskbar'`）。终端岛在 23890、24597、24777 读取以避让 |
| 对外读取 | 23848–23851 | 终端窗口 `getBottomSafePad()`：浏览器下取 `DockTaskbar.bottomReserve()`（底部模式 12 + 62 + 6 = 80，其余 12），无任务栏时 48；**原生运行时直接返回 12**，不读任务栏。原生端终端改为 Niri 窗口后这条不移植（§4.11.4） |
| 已知缺口 | 11391、11414 | "点击外部收起"的白名单只有 `#demoCard`、`#unifiedHudIsland`、`#trayMenu`、`#leftDrawer`、`#evSearch`、`#evPreview`、`#terminalWindowsLayer`、`#clipPopover`，**不含** `#tbRoot`、`#tbMenu`：点任务栏会让已展开的岛收起 |

#### Round 2 · 中置左岛 `center-left`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 2179–2375 | `.island-anchor` 2182、`#centerPeekStrip` 2210、`idle-dim` 2233、歌词 2326–2375 |
| CSS | 2665–2854 | 黑胶 2.0、`.music-ambient-mesh` 2831 |
| CSS | 666–676 | 播放键微弹 `#btnPlayPause`（与 Round 3 的 `#btnFusionPlay` 共用规则） |
| CSS | 4549–4612 | Round 55 月历卡（交错显现的通用规则 4520–4548 属底座，见 `01` §6.6） |
| CSS | 4904–4979 | 左岛胶囊布局 `.pill-time-layout` / `.pill-time-group` / `.pill-music-ind` / `.pill-music-eq`；Round 43 缩小态 `#leftMiniPill`（代理展开时）；音乐卡角落时钟 `.music-card-clock` 4975–4978 |
| CSS | 5218–5239 | Round 8 空闲播放器 |
| CSS | 5798–5827 | Round 9 音乐过渡、唱片飞行 |
| CSS | 6168–6179 | Round 14：音乐进度与电平条跟随强调色 / 专辑色；奶白下的陶土色播放键 |
| DOM | 7195–7338 | `#leftIsland`（`#musicAmbientMesh` 7197、`#sharedAlbumProxy` 7198、`#leftMiniPill` 7207、`#leftPillBar` 7214、`#leftExpandedInner` 7259） |
| JS | 14212–14340 | `initCenterIsland`、`applyArtworkVisual` |
| JS | 14341–14505 | Round 55 月历：`tcBuildGrid`、`tcSwitchMonth`、`tcRenderTodos`、`calTick` |
| JS | 14645–14736 | `syncLeftHeight`、`triggerElasticBump`、`syncVinylSpin`、`getLeftExpandedHeightTarget` |
| JS | 17009–17187 | 音乐过渡：`xfadeText`、`vinylSwap`、`setPlayIcon`、`animateGroupSwap` |
| JS | 17266–17334 | `toggleOrStartMusic`、`syncMusicModeButtons` |
| JS | 17600–17626 | `getLeftSummarySnapshot`（供 Round 6 终端 + 左岛融合卡读取） |
| JS | 18110–18321 | `stepTrack`、拖动进度、`triggerTrackTransition` |
| JS | 18422–18426 | 1500ms 定时循环里的音乐进度视觉插值：仅在 `musicActive && musicPlaying && !isSeekingMusic` 且媒体有时间轴时，用 `getEstimatedProgressPct()` 写 `#musicProgress` 宽度（不改播放器状态） |
| JS | 18430–18597 | 歌词 `updatePillLyric`、`syncCenterClock`、`switchLeftPillMode`、`cyclePillModeByWheel` |
| 混合区 | 14506–14644、14955–15338 | `stepCenterPhysics`、`renderIslands`（左岛分支由本轮写，代理 / 融合分支归 Round 3） |
| 混合区 | 18405–18427 | 1500ms 定时循环（`H.lifecycle.setInterval(…, 1500, { pauseWhenHidden: true })`）：前半段代理流量归 Round 3，后半段音乐进度归本轮 |
| 混合区 | 19063–19261 | `handleCenterKeyDown`（Esc、`Alt+Space`、`Alt+P` 和左岛内导航归本轮与 Round 3；19137–19216 的粘贴板 / 工作栏导航归 Round 9） |
| 服务 | 12357–12767 | `media-service.js` |

#### Round 3 · 代理岛 + 左↔代理融合 `center-proxy`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 591–613 | 导入确认的三行交错显现（延迟 0.03 / 0.07 / 0.11s）与 2px 倒计时条 `.family-confirm-bar` / `.family-confirm-fill`（0.9s 线性） |
| CSS | 666–676 | 播放键微弹 `#btnFusionPlay`（与 Round 2 共用规则） |
| CSS | 2262–2292 | `.import-confirm`、`.import-confirm.show` 2280、右靠模式 2286–2292 |
| CSS | 6220–6227 | Round 14：奶白下的代理圆点状态（正常鼠尾草绿，出错为安静的陶土色环，无发光） |
| CSS | 2595–2608 | 代理面板交错层级、`.node-row.kbd-active` |
| CSS | 2855–2934 | 代理 / 融合环境光、`#proxyIsland.fault-pulse` |
| CSS | 2935–2952 | 光晕开关覆盖（与 Round 11 共享） |
| CSS | 2953–3513 | 融合超级岛外壳 `#fusedIsland` 2954、主焦点单栏 + 轮播 3135、子窗轮播 3297、伴随条 3339、子页签滑块 3390 |
| CSS | 3580–3699 | 专辑代理 3580、四点指示器 3651 |
| CSS | 5672–5709 | 代理岛奶白配色（陶土色系） |
| CSS | 5828–5850 | 本地出口切换动画 |
| DOM | 7339–7673 | `#fusedIsland`、`#proxyIsland`、`#importConfirm` |
| JS | 14506–14644 | `stepCenterPhysics`、`ensureDragPhysLoop` |
| JS | 14955–15338 | `renderIslands`（中置几何主函数） |
| JS | 15339–15484 | 融合时专辑飞行、HUD 定位、`computeLayoutMetrics`、`syncCenterTopology` |
| JS | 15795–15985 | `setFusionExpanded`、`applyFusionFocus`、`setFusedMode`、`setOpenMode` |
| JS | 15986–16008 | 中置的 `showHud()`：带 `actionLabel` 且存在 `window.Notify` 时，改发通知卡 `Notify.push({ kind: 'proxy', origin: 'center', home: 'center', source: 'v2rayN', duration: max(duration, 5600), actions: [主按钮, '忽略'] })`；否则在靠右模式且右 Dock 已展开时先收起右 Dock（原因 `hud-conflict`），再 `H.showHud('center', { …, showLifeBar: false })`；默认 `duration` 4000 |
| JS | 16408–16845 | 代理：节点列表、引擎切换、路由 / 系统代理 / TUN / 场景、`toggleProxyMaster` |
| JS | 16846–17008 | `renderFusionExpanded` |
| JS | 17188–17265 | 本地出口 `setExitText`、`sweepExitRow` |
| JS | 17335–17599 | `render()` 主渲染 |
| JS | 17627–17680 | `renderChart`（流量图） |
| JS | 18353–18403 | 代理岛按钮绑定：`#btnSysProxy` 18353、`#btnTunMode` 18357、路由分段 `.seg-btn` 18361、全部测速 `#btnPingAll` 18367 |
| JS | 18406–18420 | 1500ms 定时循环的流量采样：非原生代理时用 `services.proxy.sampleTraffic(active, routingMode)` 生成模拟上下行，推入 `downHistory` / `upHistory`；代理面板打开时数字滚动更新 `#panelDown` / `#panelUp`，且两根开合弹簧都静止时才重画流量图 |
| JS | 18598–18683 | 剪贴板导入确认、`syncPeekState` |
| 混合区 | 17681–18109 | `reboundCenterDrag` 起的中置拖拽与点击绑定（含 Round 9 的 `openQuickClip` 17943–17953：`#btnQuickClip` 点击或 Enter / 空格打开抽屉粘贴板页并聚焦搜索框） |
| 混合区 | 18322–18351 | `setDockRight(goingRight)`：中置在"居中 / 右上角"之间切换。切到右上角时拆散代理+终端、终端+右 Dock 融合；切回居中时拆散终端+左岛融合；切换 `#islandAnchor.dock-right`、`#desktopRoot.layout-cornered`、`#centerPeekStrip.dock-right`；调用 `apis.right.setSqueezedVertical()`（Round 5）；发 `dock:layout`，同步 HitRect。注册为 `H.registerDockPositionHandler`（18347），演示台 `#btnToggleDock` 18349 触发。Round 3 / 5 / 6 都要读 |
| 混合区 | 19262–19522 | 投放区判定、`registerHitRectProvider('center')`、对外 API 对象 |
| 服务 | 12768–12923 | `proxy-service.js` |

#### Round 4 · 终端岛 + 桌面终端窗口 `terminal`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 3851–4109 | 终端岛 3851、边缘隐藏 3873、命令胶囊 3891、指令库 4020、桌面终端窗口 4062 |
| CSS | 5169–5193 | 奶白下的终端配色 |
| CSS | 5710–5753 | Linux 标题栏（只读参考：原生端不画标题栏） |
| DOM | 7677–7748 | `#terminalIsland`（7677–7745；`#termPillContent` 7681、`#termDockExpandedBody` 7713）、`#terminalWindowsLayer` 7748 |
| JS | 23637–23873 | `initTerminalIsland`、指令库渲染、回弹、`getBottomSafePad` 23848（读任务栏底部预留，见 Round 1）、`clampFloatingRect` 23853 |
| JS | 23874–23987 | 顶栏槽位 `computeSlotTargets`；23890 读左上角任务栏的 `barRestRightX` |
| JS | 24597–24599、24777–24779 | 右侧组物理把 `getLiveBounds().barRightX` 纳入实时边界签名（变化即重排）；中置靠右时，左边界取 `max(VIEWPORT_PAD, barRightX + ISLAND_GAP)`，避让左上角任务栏 |
| JS | 23988–24591 | 多实例窗口引擎：`spawnTerminalWindow`、聚焦、最小化、关闭、尺寸（只读参考：原生端只取启动命令、窗口计数与窗口列表 23944–23985、开窗弹簧 24298 三项，见 §4.11.4） |
| JS | 25914–26009 | 指令库点击、`switchTermTab`、收藏持久化 |
| JS | 26239–26498 | 跨模块监听、`handleTerminalKeyDown` 26264、`getTerminalHudPosition` |
| 混合区 | 24592–25160 | `stepRightTerminalGroupPhysics`、`renderRightTerminalGroup`（终端几何 + 融合几何） |
| 服务 | 13067–13203 | `terminal-service.js` |

#### Round 5 · 右侧 Dock `right-dock`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 967–1132 | 40px 顶条、面板舞台 |
| CSS | 1133–1692 | **共享控件**：交错显现、玻璃瓷砖、拆分快捷瓷砖、流体滑杆、下钻视口、分段控件、果冻开关、滚动边缘渐隐、列表行 |
| CSS | 1873–1996 | 托盘图标格、电源抽屉两步确认 |
| CSS | 3700–3850 | 共存挤压、右缘竖排 Dock（同轴 `vw - 37px`） |
| CSS | 5851–6094 | Round 8 控制中心 |
| CSS | 6498–6647 | Round 19 托盘弹层（安静的应用列表；竖排时托盘在底部单列） |
| CSS | 6679–6959 | Round 21 控制中心打磨、Round 22 细滑杆、Round 23 快捷设置、Round 24 仅变换动画 |
| DOM | 8088–8336 | `#rightDockShell` |
| JS | 19523–19917 | `initRightDock`、节流发送、原生快照应用（音频 / 电源显示 / 网络 / 输入法） |
| JS | 19918–20060 | 播报、右侧 HUD 定位、SVG 图标 |
| JS | 20061–20439 | 物理与几何：`computeTargetBox`、`stepRightPhysics`、`applyGeometry`、`syncDockGeometry` |
| JS | 20481–21250 | `setActivePanel`（20482：`'mail'` 直接转给 `toggleMailInDrawer()`，归 Round 9）、胶囊条、控制中心与子页、电源动作 |
| CSS | 6197–6219 | Round 14：低电量只在电池上提示（暖色 + 三次轻脉冲，不再整岛描红）；控制中心统一滑杆色、中性图标、奶白电源键配色 |
| 混合区 | 18322–18351 | 中置 `setDockRight` 调用本轮的 `setSqueezedVertical()`（见 Round 3） |
| JS | 21432–21580 | 输入法面板、托盘面板 |
| JS | 21581–21772 | 流体滑杆绑定 |
| JS | 21773–22327 | 顶条触发与滚轮直控、控制中心交互 |
| JS | 22564–22841 | 输入法方案选择、托盘菜单（`window.__trayMenu` 22728） |
| JS | 23203–23636 | 注册、键位表、滚动、启动 |
| CSS | 6180–6196 | Round 14：托盘小圆角应用图标、低饱和着色、名称放进 Tooltip |
| 服务 | 12924–13066 | `system-service.js` |

#### Round 6 · 岛间融合 / 撕开 `fusion`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 2293–2297 | 右靠模式下的 `.drag-tear-hint` 位置 |
| CSS | 3514–3579 | 融合岛内点击反馈、液态水波 |
| CSS | 3677–3699 | `.drag-tear-hint`（z 45）、`.drag-tear-hint.show` 3697 |
| CSS | 4110–4342 | 共享融合超级岛 `.fused-super-island`、`#rightFusedIsland` 4137、`.right-drag-tear-hint` 4144 |
| CSS | 28734–28737 | Round 50 液态皮肤：`#liquidSkin`（z 50）、`#lqProbe`、`.lq-skinned`（写在 `style#taskIslandCss` 块内） |
| DOM | 7165、7751–7829、7832–7965、7967、7973–8087 | `#dragTearHint`、`#midFusedIsland`、`#termLeftFusedIsland`、`#rightDragTearHint`、`#rightFusedIsland` |
| JS | 9057–9274 | `topology-store.js` |
| JS | 9287–9299、10003–10023 | `softRubber`、`computeFusionBoostV`、`stepDragSprings` |
| JS | 13543–14211 | `drag-controller.js`、`fused-shell.js` |
| JS | 25161–25746 | 合岛与下拉控制：`setMidFusedMode`、`setTermLeftFusedMode`、`setRightFusedMode` 及其展开 / 焦点 |
| JS | 25747–25913 | 跨左右邻居的拖拽：`reboundRightDrag`、`startRightGroupDrag` |
| JS | 26010–26238 | 融合岛滚轮切换：`cycleRightFusionModeByWheel`、`cycleMidNodeByWheel`、`cycleTermLeftModeByWheel` |
| 混合区 | 17681–18109、24592–25160 | 中置拖拽、右侧组物理 |
| 混合区 | 18322–18351 | 中置 `setDockRight` 切换时按方向拆散冲突的融合岛（释放冲量 ±180，见 Round 3） |

#### Round 7 · 任务岛 `live-activity`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 28677–28775 | `style#taskIslandCss` |
| DOM | 7166–7194 | `#taskIsland`（`#taskBody` 7169、`#taskPill` 7173）、`#taskFusedIsland` 7180 |
| JS | 15485–15794 | `computeTaskGeometry`、`drawTaskIsland`、`setTaskShown`、`setTaskFused`、`openTaskHost`（`window.__centerTask` 15769） |
| JS | 28776–29137 | 数据层：环形进度 / 数值 / 图标 28845、宿主区镜像 28892、列表行 28913、任务 28975、输入 29083 |

#### Round 8 · 通知与系统反馈 `notify`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 527–590 | `.skiper-tooltip` 初版样式 |
| CSS | 6118–6151 | Round 14：Tooltip 定稿（覆盖 527–590：去模糊、`--r-sm` 圆角、`0 6px 18px` 阴影、上 / 左两种方向、奶白与清透配色） |
| CSS | 1997–2088 | `.hud-island` 统一 HUD 胶囊 |
| CSS | 5508–5671 | Round 13 通知卡片族、状态胶囊奶白配色 |
| CSS | 6291–6390 | Round 14b 系统反馈族（OSD 胶囊 + 事件胶囊 + 告警卡） |
| CSS | 6391–6430 | Round 15 退场曲线、卡片栈在抽屉关闭后滑回（与 Round 9、10 共用） |
| CSS | 6431–6497 | Round 16 胶囊落位、Round 17 胶囊卡片化（悬停暂停倒计时、滑动关闭、可点击高亮） |
| CSS | 6960–6967 | Round 26 胶囊独占顶行 |
| CSS | 7059–7140 | Round 18 丝滑胶囊 |
| CSS | 28663–28676 | `style#pillDetailCss` |
| DOM | 8694–8713、8728–8736 | `#unifiedHudIsland`、`#ntDeck`、`#ntToast`、`#skiperTooltip`、`#toast`、`#liveRegion` |
| JS | 10630–10674 | `upgradeTitleAttr`、`syncHotkeyTips`、`upgradeTooltips` |
| JS | 10944–11273 | HUD：`applyHudPosition`、`showHud`、`hideHud`、生命条（`window.__hud` 11184） |
| JS | 26642–27634 | 卡片族、Tooltip、SysFX、ZStack（见 §3.5） |

#### Round 9 · 右缘侧抽屉 `side-drawer`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 615–653 | 平滑光标输入框：`#clipSearch`（隐藏原生光标、右内边距 26px）、`.smooth-caret-bar`（2 × 14px，`#38bdf8`，聚焦时 `caretPulse`，输入中停止闪烁） |
| CSS | 1693–1872 | 邮件 / 通知卡：悬停、手风琴、勾选弹跳、新邮件光、FLIP |
| CSS | 2238–2261 | `.clip-popover`（z 55，被 `#clipPopover` 5505 覆盖为 60）、`.clip-popover.show` 2257 |
| CSS | 2376–2664 | 页签 `.ltab-*`、活力图 `.gh-*`、剪贴板 `.clip-item`、工作栏拖出、声纳涟漪 |
| CSS | 4716–4903 | 侧抽屉（纯屏幕比例；`--ld-bottom` 在 4726 读任务栏写出的 `--ld-bar-bottom`） |
| CSS | 4980–4994 | 抽屉打开时隐藏演示台胶囊 4980–4986；**原生运行时隐藏抽屉与热区** 4987–4988；减少动态效果 4989–4994 |
| CSS | 5434–5487 | 待办页签 |
| CSS | 5754–5797 | 共享列表行 `.ru-ico` / `.ru-main` / `.ru-title` / `.ru-meta` / `.ru-tag` / `.ru-act`（粘贴板、工作栏，与邮件和搜索行同结构）及奶白覆盖；`#leftDrawer #shelfGrid` 单列；空态虚线框 `.shelf-drop-hint` |
| CSS | 6152–6167 | Round 14：活力图色阶定稿（覆盖 5159–5163，见 `01` §1.2） |
| CSS | 6228–6233 | Round 14：待办到期标签暖色 |
| CSS | 6391–6430 | Round 15 抽屉退场（与 Round 8、10 共用） |
| CSS | 6653–6666 | Round 20：关闭钮 `.ld-close`（6653–6663，与搜索 `.ev-close` 共用）、抽屉页签行布局（6665–6666） |
| DOM | 8526–8618、8718–8725 | `#leftDrawerHotzone`、`#leftDrawer`、`#clipPopover` |
| JS | 14737–14954 | 矩阵尾迹、活力图（波纹、选择、构建） |
| JS | 16013–16397 | 抽屉页签（`window.SideDrawerTabs` 16048；持久化键 `dockDemo.leftDrawerTab` 16044，读取 17917，缺省 `'mail'`）、剪贴板弹层、`renderClips` |
| JS | 16010–16012 | 弹层状态 `previewHoverTimer`、`activePreview = { source, id, pinned }` |
| JS | 16398–16407 | `setLeftTab(tab)`：`clipboard` / `shelf` 改为 `openDrawerTab(tab)`，其余回落到 `heatmap` |
| JS | 18684–19062 | 工作栏：排序、动作、`renderShelf`、投放漩涡、拖入处理 |
| JS | 19137–19216 | `handleCenterKeyDown` 中的粘贴板（19137 起）与工作栏（19196 起）键盘导航，仅在抽屉显示对应页时生效 |
| JS | 19262–19365 | 投放区判定 `isPointInLeftIslandDropZone` 19262；`native:clip-added` 19274；`native:file-drag-over` / `-leave` / `file-drop` 19287–19317（`shelf_add_paths` 19302）；原生运行时启动时拉取 `clipboard_list` 19334、`shelf_list` 19344；`native:hotkey` 的 `clipboard` / `shelf` 动作 19355 起（同一监听里的 `leftIsland` / `proxy` 归 Round 2 / 3；`native:proxy-traffic` 19318 归 Round 3） |
| JS | 20440–20480 | 抽屉内邮件开合与角标；`toggleMailInDrawer` 20476 |
| JS | 21251–21431 | `renderMailPanel` |
| JS | 22328–22563 | 邮件事件（已读动画、FLIP 删除） |
| JS | 23460 | `native:hotkey` 的 `notifications` 动作 → `toggleMailInDrawer()` |
| JS | 28202–28368 | 待办页签（持久化键 `dockDemo.todos.v1` 28212；`window.DockTodos` 28355） |
| JS | 28370–28645 | 抽屉开合、热区、Alt+D、宽度比例（持久化键 `dockDemo.leftDrawerWidth` 28443；`window.LeftDrawerAPI` 28643） |
| 混合区 | 22845–22898 | 演示台"模拟新邮件"`#btnSimMail`：从 `SAMPLE_INCOMING_MAILS`（12973，Mock 数据）取样插入邮件列表（见 Round 11） |

#### Round 10 · Everything 搜索 + 预览 `search`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 5240–5433 | 搜索面板（顶部偏左下落）+ 预览（偏右） |
| CSS | 5488–5507 | Round 11 仅合成层下落 + 共享层叠 |
| CSS | 6391–6430 | Round 15 搜索与预览的退场（与 Round 8、9 共用） |
| CSS | 6648–6678 | Round 20：遮罩不再拦截点击、仅在搜索处于最上层时变暗（6649–6651）；`.ev-close` / `.ld-close` 关闭钮（6653–6663，与 Round 9 共用）；启动反馈 `r20Launch` / `r20Wash`（6668–6676） |
| CSS | 6968–7058 | Round 30 预览加入通知列 |
| DOM | 8620–8656 | `#evScrim`、`#evSearch`、`#evPreview` |
| JS | 27635–28201 | 模拟索引 27659、格式化 27766、搜索 27829、列表（键控行 + FLIP + 交错）27871、预览 27966、动作 28063、筛选 28110、开合 28129 |
| JS | 26818–26976 | 预览列与通知卡片列的协同（位于通知脚本内） |

#### Round 11 · 桌面舞台与演示台 `desktop-stage`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 177–327、688–966 | 壁纸、遮罩、清透玻璃、试镜胶囊 |
| CSS | 2089–2177 | 电源模拟遮罩、旧版底部任务栏 |
| CSS | 4343–4519 | Polish：亮壁纸可读性、演示台折叠、交错显现增强 |
| CSS | 4995–5007 | 奶白壁纸 |
| CSS | 6245–6290 | Round 14：演示台（中性芯片、强调色标出当前项、小节标题、快捷键列表） |
| DOM | 7144–7161、8342–8522、8659–8682、8715–8716、8737–8742 | 根节点、遮罩、折射滤镜、演示台、试镜胶囊、peek 条、电源模拟 |
| JS | 13204–13542 | `desktop-stage.js` |
| JS | 11317–11332 | `setPeekingAll`、`applyPeekHotzone` |
| JS | 22842–23202 | 演示模拟器：新邮件 22845（注入 Round 9 邮件）、新通知 22900、低电量 22953、充电 22985、离线 23000、有线网络 23012、系统事件 23050、Alt+1 / Alt+2 演示键 23180–23193 |
| JS | 26564–26641、29138–29165 | 演示台折叠（持久化键 `dockDemo.demoCardCollapsed` 26567）、光晕开关（`dock.glowOff` 29143） |

---

## 4. 跨模块契约

### 4.1 启动顺序（`main.js` 26499–26559）

`createRuntimeBridge` → `createEventBus` → `createLifecycleScope` → `createTopologyStore(bus)` → `createHostRuntime` → 服务（media / proxy / system / terminal）→ `bridge.applyPlatformMeta()` → `bridge.bindHostEvents(host)` → `initDesktopStage` → `initCenterIsland` → `initRightDock` → `initTerminalIsland` → `host.syncHitRects('boot')` → 挂 `window.*`。

三个功能模块之间通过 `apiRegistry`（`center` / `right` / `terminal`）互相调用，例如终端岛的融合卡读取 `apis.center.getLeftSummary()`、`apis.right.getFusionSummary()`。

### 4.2 统一心跳与动效 API

全部动画跑在**一个** `requestAnimationFrame` 循环上（`stepUnifiedPhysics` 9874）。参数与公式见 `01` §6。

| API | 行号 | 用途 |
|---|---|---|
| `registerPhysicsStepper(id, fn)` / `window.hbRegister(id, fn)` | 9858 / 9674 | 注册每帧步进函数；返回 `true` 表示仍在运动 |
| `kickPhysics(quiet)` / `window.hbKick()` | 9912 / 9675 | 唤醒心跳；`quiet=true` 的微补间不触发运动边沿 |
| `onMotionEdge({ onStart, onSettle })` | 9316 | 运动开始 / 全部静止回调（HitRect 在静止时才同步） |
| `hbAnimate(el, frames, opts)` / `window.hbAnimate` | 9563 / 9670 | WAAPI 同形接口的弹簧补间；同属性新补间从当前位置和速度接续 |
| `window.hbProgress(el, prop)`、`window.hbTimeFor(f, ms, calm)` | 9677、9679 | 查询补间进度；按当前预设换算到达某比例所需毫秒 |
| `createReveal(root, opts)` | 9744 | 内容交错显现，进度来自岛自身的弹簧 |
| `window.springT(ms, calm)`、`window.springD(ms)` | 9404、9403 | 按预设缩放的时长与曲线 |

### 4.3 事件总线（`EVENTS`，9039–9048）

| 常量 | 事件名 |
|---|---|
| `DOCK_LAYOUT` | `dock:layout` |
| `MERGE_CHANGE` | `merge:change` |
| `SYSTEM_AUDIO` | `system:audio` |
| `CENTER_PROXY_STATE` | `center:proxy-state` |
| `CENTER_LEFT_STATE` | `center:left-state` |
| `RIGHT_FUSION_SYNC` | `right:fusion-sync` |
| `SPRING_CHANGE` | `spring:change` |
| `WALLPAPER_CHANGE` | `wallpaper:change` |

### 4.4 合岛组合（`MERGE_PARTICIPANTS`，9032–9037）

| 组合键 | 参与者 | 融合岛节点 |
|---|---|---|
| `left+proxy` | `center-left`、`center-proxy` | `#fusedIsland` |
| `proxy+terminal` | `center-proxy`、`terminal` | `#midFusedIsland` |
| `terminal+right` | `terminal`、`right` | `#rightFusedIsland` |
| `term+left` | `terminal`、`center-left` | `#termLeftFusedIsland` |

### 4.5 全局快捷键总表

| 按键 | 动作 | 处理位置 | 归属 |
|---|---|---|---|
| `Alt+Space` | 未融合：左岛开 / 关；已融合：融合岛展开 / 收起 | 19074–19083 | 2 / 3 |
| `Alt+V` | 抽屉切到粘贴板页（再按关闭） | 19085–19089 | 9 |
| `Alt+W` | 抽屉切到工作栏页 | 19091–19095 | 9 |
| `Alt+P` | 代理岛开 / 关，打开时顺带"全部测速" | 19097–19106 | 3 |
| `Alt+A` / `Alt+I` / `Alt+T` | 右 Dock 打开控制中心 / 输入法 / 托盘 | 23253–23259 | 5 |
| `Alt+N` | 侧抽屉邮件页开 / 关（由 `right-dock.js` 的键盘处理接收，经 `setActivePanel('mail')` 转给 `toggleMailInDrawer()`，20482）；演示台也把它列在"抽屉"组（8506） | 23256 | 9 |
| `` Alt+` `` | 新开一个桌面终端窗口（原生端改为启动终端程序，见 §4.11.4） | 26279–26283 | 4 |
| `Alt+Shift+~` | 按当前融合态展开 / 收起：代理+终端 → 终端+左岛 → 终端+右 Dock → 终端岛本身 | 26271–26277 | 4 / 6 |
| `Alt+S` | Everything 搜索开 / 关 | 28167 | 10 |
| `Alt+D` | 侧抽屉开 / 关 | 28613 | 9 |
| `Alt+1` / `Alt+2` | 演示：依次触发系统胶囊 / 通知卡片（捕获阶段，输入框内也生效，长按只触发一次） | 23180–23193 | 11 |
| `Esc` | 关闭最上层：抽屉和搜索自查 `isTop`，各岛自己处理；中置先收融合展开再收 openMode（19066–19072）；终端按 dock → mid → term-left → right 顺序收起（26265–26270） | 27599 起、19066、26265 | 8 / 各轮 |
| `ContextMenu` / `Shift+F10` | 任务栏项打开右键菜单；`Esc` 关闭菜单 | 29167–29616 内 | 1 |
| `Ctrl+L` | 终端窗口清屏（原生端由终端程序自己处理） | 24557 | 4 |
| `Ctrl+C` / `Ctrl+V`（不含 Alt） | 终端窗口复制 / 粘贴（原生端由终端程序自己处理） | 24456、24464 | 4 |
| `F5`、`Ctrl+R`、`Ctrl+F/P/=/+/-/0` | 原生运行时下拦截浏览器默认行为 | 12054–12060 | 底座 |

**"抬起而不是关闭"规则**（ZStack，27568–27616）：某组件已打开但被压在下面时，再按它的快捷键会把它抬到最上层，不会关掉它（捕获阶段拦截，`preventDefault` + `stopImmediatePropagation`，27609–27613）；只有它已经在最上层时，按键才执行原本的开 / 关。若按键只是切换了已打开组件显示的内容（例如换抽屉页签），下一拍也把它抬起（27615）。

> `[迁移补充建议]` 原型的 `keyTarget` 在 27594–27595 仍按旧逻辑判断 `Alt+N`：查 `#rightDockShell` 是否展开且 `data-mode === 'mail'`。邮件已搬进侧抽屉，这个条件永远不成立，所以 `Alt+N` 的"抬起而不是关闭"实际失效。原生实现应改为查 `drawer` 组是否打开且当前页签为 `mail`（同 `Alt+V` / `Alt+W` 的写法，27590–27591）。Round 8、9 都要写明。

### 4.6 层叠顺序（ZStack，27477–27522）

| 组 | 包含节点 | 默认槽位 z |
|---|---|---|
| `drawer` | `#leftDrawer` | 44 |
| `termwin` | `#terminalWindowsLayer`（原生端不需要：终端是 Niri 窗口，见 §4.11.4） | 48 |
| `terminal` | `#terminalIsland` | 51 |
| `center` | `#islandAnchor`、`#midFusedIsland`、`#termLeftFusedIsland` | 52 |
| `right` | `#rightDockAnchor` | 54 |
| `search` | `#evSearch`、`#evPreview` | 56 |
| `notify` | `#ntDeck`、`#unifiedHudIsland`、`#ntToast` | 57 |
| 演示台 `main` | `#demoCard` 被触碰时 | 58 |

"谁在最上层"的判定 `isTop(g)`（27518–27522）从高到低找第一个**已打开**的组，并**跳过 `notify` 组**：通知卡片浮在最上面时，`Esc` 仍然关闭它下面的活动面板，不会被通知挡住。没有任何组打开时 `isTop` 返回 `true`。

规则：最近一次被打开或被触碰的组移到最高槽位（`raise`，27508）。槽位值固定为 `[44, 48, 51, 52, 54, 56, 57]`，组只在槽位之间换序，不产生新数值；判定"打开"的依据是 `expanded` / `is-open` 类名变化（`MutationObserver`，27532）。`root.dataset.zTop` 记录当前最上层组名。全部静态 `z-index` 见 `01` §7。

### 4.7 屏幕空间占用与避让

| 区域 | 占用者 | 关键数值 / 行号 |
|---|---|---|
| 顶部岛行 | 中置锚点、终端岛、右 Dock | `TOP_Y 14`、`PILL_HEIGHT 40`（8889、8892）；右锚点 `top 14px; right 16px`（331–339） |
| 右缘竖排 | 右 Dock 竖排模式 | `RIGHT_VERTICAL_W 46`、`DOCK_RIGHT_EDGE 17`、同轴 `vw - 37px`（8930–8937） |
| 中置让位 | 中置为右侧预留宽度 | `getRightReserveWidth()` = 竖排 46，否则 `max(262, 实测收起宽度 \|\| 266)`，再 +28（10135–10141） |
| 左缘 / 左上 / 底部 | 任务栏 | `#tbRoot[data-mode]`；`window.DockTaskbar.bottomReserve()` 返回底部模式下 `edge + cross + 6` = 80，其余模式 12（29602） |
| 任务栏左上角模式 → 顶行岛 | 终端岛及右侧组让开任务栏 | 任务栏经 `topology.updateLiveBounds` 发布 `barRightX`（实时）/ `barRestRightX`（静止），静止值变化时发 `dock:layout`（29300–29310）；终端槽位读 `barRestRightX`（23890），右侧组物理读 `barRightX`，靠右时左边界 `max(12, barRightX + 12)`（24597–24599、24777–24779） |
| 任务栏底部模式 → 侧抽屉 | 抽屉底边抬高 | 根变量 `--ld-bar-bottom` = 78px（其余模式 0px，29296）；抽屉 `--ld-bottom: calc(var(--ld-bar-bottom, 46px) + var(--ld-gap))`，`--ld-gap: 0.7vw`（4724–4726） |
| 任务栏底部模式 → 桌面终端窗口 | 窗口底边避让 | `getBottomSafePad()`：浏览器下 `DockTaskbar.bottomReserve() ?? 48`；**原生运行时固定 12**（23848–23851）。原生端桌面终端改为真实终端（§4.11.4），窗口位置由 Niri 管理，任务栏让位走 §4.11.3 的独占区，这一条不移植 |
| 任务栏底部模式 → 演示台 | 演示台上移 | `#desktopRoot.tb-at-bottom #demoCard` 平移 `0 -36px`；同时靠右且抽屉打开时平移 `-66px -36px`（4709–4710） |
| 右缘抽屉 | 侧抽屉 | 通知卡片栈右边距取 `max(16, vw - 抽屉左缘 + ldEdge + 12)`（26677–26682） |
| 右 Dock 展开时 | 通知卡片栈让开 | 面板底边 > 60 时，右边距取 `rEdge + targetW + 12`（26683–26696） |
| 竖排右 Dock | 通知卡片栈让开 | 右边距至少 `14 + 46 + 12`（26699） |
| 胶囊通道 | 系统胶囊 | 无卡片时在右岛下方顶槽；有卡片时紧贴卡片栈下方 8px；遇到岛、面板、终端窗口或屏幕底部就继续下移，仍放不下才左移（26733–26745）。原生端终端是普通 Niri 窗口，位于岛所在的 layer surface 下层，不再参与避让（§4.11.4） |
| 演示台开启 | 浏览器演示专用 | `--demo-reserve: 144px`，`#ntToast` 的 `bottom` 改为 196px（4476–4477） |
| 点击外部收起 | 白名单内的点击不收起已展开的岛 | 11391、11414：`#demoCard`、`#unifiedHudIsland`、`#trayMenu`、`#leftDrawer`、`#evSearch`、`#evPreview`、`#terminalWindowsLayer`、`#clipPopover`。**不含** `#tbRoot`、`#tbMenu`、`#ntDeck`、`#ntToast`，点它们会收起已展开的岛；`[迁移补充建议]` Round 1、8 写明原生端是否加入白名单 |

### 4.8 全局句柄（`window.*`）

| 句柄 | 行号 | 提供方 |
|---|---|---|
| `UnifiedHost` | 26552 | 宿主运行时 |
| `DockBridge` | 26553 | 原生桥 |
| `MediaService` | 26554 | 媒体服务 |
| `CenterIslandAPI` / `RightDockAPI` / `TerminalIslandAPI` | 26555–26557 | 三大模块 |
| `hbAnimate` / `hbCancel` / `hbBusyOn` / `hbFinish` / `hbRegister` / `hbKick` / `hbProgress` / `hbTimeFor` | 9670–9679 | 心跳 |
| `springD` / `springT` / `__motion` | 9403、9404、9399 | 当前弹簧预设 |
| `__hbFallbacks` | 9570 | 回退到 WAAPI 的补间记录（调试用） |
| `__hud` | 11184 | HUD |
| `__obsidianPerf` | 12311 | 性能计数 |
| `__liquid` | 14188 | 液态连接 |
| `__centerTask` | 15769 | 任务岛几何 |
| `SideDrawerTabs` | 16048 | 抽屉页签 |
| `__trayMenu` | 22728 | 托盘菜单 |
| `PillLane` / `PreviewColumn` / `Notify` | 26817、26968、27256 | 通知族 |
| `SysFX` | 27465 | 系统反馈胶囊 |
| `ZStack` | 27632 | 层叠顺序 |
| `EverythingSearch` | 28199 | 搜索 |
| `DockTodos` | 28355 | 待办 |
| `LeftDrawerAPI` | 28643 | 侧抽屉 |
| `TaskActivity` / `LiveActivity` | 29101、29128 | 任务岛 |
| `DockTaskbar` | 29599 | 任务栏 |

### 4.9 原生桥契约（`services/bridge.js` 11804–12356）

运行时检测：`html[data-runtime="tauri"]` 时启用原生分支（`applyPlatformMeta` 11918）。原型里所有原生调用都走 `invoke(cmd, args)`（11868），订阅走 `listen(event, handler)`（11886）。

#### 4.9.0 窗口与输入

| 命令 | 行号 | 触发时机 | Niri 落地 |
|---|---|---|---|
| `window_sync_hit_rects` | 12008 | `syncHitRects` 签名变化时；运动中冻结，静止或紧急浮层（HUD、导入确认、剪贴板弹层、boot、ready）时立即发送（11592–11621） | layer surface 的 `set_input_region`，区域 = 各组件矩形并集；**原型只采集了部分组件**，缺口见 §4.9.1 |
| `window_set_expanded` | 11982 | 任一岛展开，或导入确认 / 剪贴板弹层显示 | 键盘交互按"打开方式"分两类，见 §4.11.1；不能简单地"展开 = `OnDemand`" |
| `window_set_focusable` | 11961、12223、12233、12303 | 点到输入框或终端窗口时取焦；收起时可恢复上一个焦点 | 同上；收起后把键盘交互切回 `None`，焦点由 Niri 还给原窗口 |
| `window_set_dock_right` | 11998 | 中置拓扑的 `dockRight` 变化 | 仅影响岛内布局，surface 不变 |
| `window_set_drag_lock` | 12020 | 拖拽锁定变化 | `[迁移补充建议]` **原生端不需要**：Wayland 按下鼠标键后有隐式指针抓取，松开前指针事件一直发给按下时所在的 surface，即使移出输入区。临时把输入区扩成整块 surface 反而有"松手事件丢失后整屏点不穿"的风险 |
| `window_set_peek` | 12104 | 边缘隐藏状态 | 屏幕边缘热区：保留一条细输入区 `[迁移补充建议]` |
| `window_ready` | 12318 | 前端就绪 | 进程内初始化完成信号 |

#### 4.9.1 HitRect 覆盖缺口

`collectHitRects()`（11546–11578）只汇总已注册的提供者，再加上显示中的 HUD（11568–11576，`id: 'hud'`）。原型只注册了三个提供者：

| 提供者 | 行号 | 上报的矩形 |
|---|---|---|
| `center` | 19375–19410 | 左岛、代理岛、融合岛的实时外框（展开中时按目标尺寸补一个顶行矩形）；显示中的导入确认 `liveTransientRects.importConfirm`（18631）、剪贴板弹层 `liveTransientRects.clipPopover`（16085、16095，高 192） |
| `right` | 23424 起 | 右 Dock 外框合并成一个矩形 `id: 'right-dock'` |
| `terminal` | 26300–26335 | 终端岛、代理+终端、终端+左岛、终端+右 Dock 四个外壳；每个未最小化且未在关闭中的桌面终端窗口 `term-win:<id>`（最大化时用 `getMaxRect()`）；原生端终端窗口是 Niri 窗口，`term-win:<id>` 不需要（§4.11.4） |

下列 6 组可点击的组件**没有任何提供者**。在原生运行时里，它们画得出来，但点不到，点击会穿透到下面的窗口：

| 组件 | 节点 / 行号 | 归属 |
|---|---|---|
| 任务栏 | `#tbRoot`、`#tbMenu`、`#tbTip`（8685–8691） | 1 |
| 任务岛 | `#taskIsland`、`#taskFusedIsland`（7167–7194） | 7 |
| 通知族 | `#ntDeck` 8712、`#ntToast` 8713、系统胶囊通道（`window.PillLane` 26817、`window.SysFX` 27465） | 8 |
| 侧抽屉 | `#leftDrawer`、`#leftDrawerHotzone`（8526–8618）；原生运行时被 4987–4988 直接隐藏 | 9 |
| 搜索与预览 | `#evSearch`、`#evPreview`（8624–8658） | 10 |
| 托盘菜单 | `#trayMenu`（22636 动态创建） | 5 |

`[迁移补充建议]` 原生端每个组件都要上报自己的矩形，统一走一个"输入区收集器"。上表各轮的第 5 章必须写明本组件何时上报、上报哪块矩形。

#### 4.9.2 系统能力（按归属轮分组）

| 轮 | 命令 |
|---|---|
| 2 | `media_get_state`、`media_dispatch` |
| 3 | `proxy_get_state`、`proxy_select_node`、`proxy_set_routing_mode`、`proxy_set_sys_proxy`、`proxy_set_tun_mode`、`proxy_apply_scene`、`proxy_set_engine_mode`、`proxy_probe_exit_info`、`proxy_ping_all`、`proxy_import_node`、`proxy_set_panel_open` |
| 4 | `term_commands_load`、`term_commands_save`（指令库收藏）、`clipboard_write_text`；`term_spawn`、`term_write` 原生端不移植，改为启动真实终端（§4.11.4） |
| 5 | `audio_get_state`、`audio_set_volume`、`audio_set_mute`、`audio_set_app_volume`、`audio_refresh_mixers`、`audio_set_default_output`、`audio_set_mic_mute`、`display_set_brightness`、`display_set_night_light`、`power_display_get_state`、`power_cycle_profile`、`network_get_state`、`wifi_scan`、`wifi_connect`、`wifi_set_enabled`、`airplane_set_enabled`、`bt_refresh`、`bt_set_enabled`、`ime_get_state`、`ime_select_layout`、`ime_toggle_open_status`、`system_open_uri` |
| 9 | `clipboard_list`、`clipboard_copy_item`、`clipboard_delete`、`clipboard_set_pinned`、`clipboard_clear_unpinned`、`shelf_list`、`shelf_add_paths`、`shelf_delete`、`shelf_set_pinned`、`shelf_clear_unpinned`、`shelf_open_item`、`shelf_start_native_drag` |
| 11 | `system_power_action`、`system_open_settings` |
| 底座 | `perf_get_counters`、`perf_report` |

#### 4.9.3 原生推送事件

12109–12190，12707：`native:cursor-left`、`native:outside-pointerdown`、`native:hotkey`、`native:term-exit`、`native:clip-added`、`native:file-drag-over`、`native:file-drag-leave`、`native:file-drop`、`native:proxy-traffic`、`native:audio-changed`、`native:power-display-changed`、`native:network-changed`、`native:ime-changed`、`native:peek-hotzone`、`native:peek-state`、`native:media-changed`、`tray:toggle-dock-right`、`tray:set-spring`。

`native:outside-pointerdown` 依赖 Tauri 的全局鼠标钩子，Wayland 下没有对应物，替代做法见 §4.11.2。

#### 4.9.4 原生快捷键动作（`islandctl <action>`）

原型的链路：原生端发 `native:hotkey`（字符串动作名，12123–12127）→ `H.dispatchHotkeyAction(action)`（11333–11337：先 `wakeIdle()`，再在总线上发 `native:hotkey`）→ 各模块各自监听。Niri 落地时，`binds` 里写 `spawn "islandctl" "<action>"`，`islandctl` 把动作名写进 Unix socket。

| 动作名 | 对应页面按键 | 原型处理 | 行号 | 归属 |
|---|---|---|---|---|
| `leftIsland` | `Alt+Space` | 已融合：`setFusionExpanded(!fusionExpanded)`；未融合：`setOpenMode` 在 `'none'` ↔ `'left'` 间切换 | 19356–19358 | 2 / 3 |
| `clipboard` | `Alt+V` | `toggleDrawerTab('clipboard', true)`（打开并聚焦搜索框） | 19359–19360 | 9 |
| `shelf` | `Alt+W` | `toggleDrawerTab('shelf')` | 19361–19362 | 9 |
| `proxy` | `Alt+P` | 代理已打开则 `setOpenMode('none')`；否则 `setOpenMode('proxy')` 并点一下 `#btnPingAll` | 19363–19370 | 3 |
| `controlCenter` | `Alt+A` | `setActivePanel` 在 `'control'` ↔ `null` 间切换 | 23459 | 5 |
| `notifications` | `Alt+N` | `toggleMailInDrawer()` | 23460 | 9 |
| `ime` | `Alt+I` | `setActivePanel` 在 `'ime'` ↔ `null` 间切换 | 23461 | 5 |
| `tray` | `Alt+T` | `setActivePanel` 在 `'tray'` ↔ `null` 间切换 | 23462 | 5 |
| `terminal` | `` Alt+` `` | `spawnTerminalWindow()`，每按一次新开一个桌面终端窗口；原生端改为启动终端程序（§4.11.4） | 26337–26341 | 4 |

原型**没有**原生动作、只有页面按键的三项，`[迁移补充建议]` 原生端补上：

| 建议动作名 | 对应页面按键 | 页面处理 | 归属 |
|---|---|---|---|
| `search` | `Alt+S` | Everything 搜索开 / 关（28167） | 10 |
| `drawer` | `Alt+D` | 侧抽屉开 / 关（28613） | 9 |
| `terminalDock` | `Alt+Shift+~` | 按当前融合态展开 / 收起终端（26271–26277） | 4 / 6 |

`[迁移补充建议]` 原型里 `clipboard`、`shelf`、`notifications` 三个动作都打开侧抽屉，而原生运行时的 4987–4988 把 `#leftDrawer` 设为 `display: none`。也就是说，原型在原生模式下按这三个键没有可见效果。原生端以"抽屉可用"为准，不继承这条隐藏规则。

`islandctl` 发出的动作同样受 §4.5 的"抬起而不是关闭"规则约束：岛进程收到动作后先查 ZStack，目标组已打开但不在最上层时只抬起，不切换。

### 4.10 Ubuntu + Niri 底座映射（各轮第 5 章以此为基础）

| 原型能力 | Ubuntu + Niri 对应 | 备注 |
|---|---|---|
| 单页 HTML + 单 rAF 心跳 | iced 单进程，`iced::window::frames()` 订阅驱动同一组弹簧 | 弹簧公式见 `01` §6，可逐行移植 |
| `#desktopRoot` 全屏画布 | 每个输出一块透明 layer surface（Top 层），锚定四边，`exclusive_zone = -1`（覆盖整块输出，不被其他面板的独占区挤开） | 壁纸属于 Niri / 背景程序，不在岛进程里绘制（Round 11 详述）；独占区另行处理，见 §4.11.3 |
| HitRect → `window_sync_hit_rects` | `wl_surface.set_input_region` | 静止时同步、运动中冻结的策略保持不变；补齐 §4.9.1 的 6 组缺口 |
| `window_set_expanded` / `window_set_focusable` | `zwlr_layer_surface_v1.set_keyboard_interactivity` | 取值规则见 §4.11.1 |
| 键盘快捷键（页面 `keydown`） | Niri `binds` 调用 `islandctl <action>` → Unix socket | 动作清单见 §4.9.4；面板内的方向键、Esc 等导航仍在岛进程内处理 |
| 点击外部收起（11391、11414 + `native:outside-pointerdown`） | `wl_keyboard.leave` 或临时整块输入区 | 见 §4.11.2 |
| `native:*` 推送 | 各系统服务的 D-Bus 信号（zbus）、PipeWire 事件、Clash API 长连接 | 各轮第 5 章逐项列出 |
| 任务栏窗口列表、聚焦、关闭 | `$NIRI_SOCKET` 逐行 JSON：请求 `Windows`、`Action`，订阅 `EventStream` | 自写 serde 客户端，不引入 GPL-3.0 的 `niri-ipc`（§1.4） |
| `localStorage` | `~/.config/<应用名>/state.toml` `[迁移补充建议]` | 键名与取舍见 §4.12 |
| `prefers-reduced-motion` | GSettings `org.gnome.desktop.interface enable-animations` `[迁移补充建议]` | Niri 会话下也能读到这个键，前提是装了 gsettings-desktop-schemas |
| `backdrop-filter: blur()` | 岛进程自身拿不到背后像素；用不透明或半透明纯色材质代替，或交给合成器做模糊 `[迁移补充建议]` | 奶白材质本来就"基本不透明、极轻模糊"，最容易落地（`01` §1） |

### 4.11 Wayland 协议限制与待拍板事项

原型按"浏览器 / Tauri 窗口"写成，下面几处照搬到 Wayland layer-shell 会失效。各轮第 5 章引用本节，不再各写一遍。

#### 4.11.1 键盘交互（`keyboard_interactivity`）

`OnDemand` 的 layer surface **只有被点击后**才拿到键盘焦点。用 `islandctl` 唤出的面板（例如 `Alt+S` 搜索、`Alt+V` 粘贴板会聚焦搜索框）如果设成 `OnDemand`，打开后键盘输入仍然留在原来的窗口里，用户必须先点一下面板才能打字。

| 状态 | 取值 |
|---|---|
| 全部收起，没有面板打开 | `None`（键盘不经过岛） |
| 由快捷键唤出的面板，或打开后需要立即接收键盘的面板（搜索、带搜索框的抽屉页、带方向键导航的面板） | `Exclusive`，面板关闭时切回 `None` |
| 由鼠标点开的展开态 | `OnDemand` |

同一块 surface 上同时有多个面板时，取其中要求最高的一档（`Exclusive` > `OnDemand` > `None`）。

#### 4.11.2 点击外部收起

原型有两条路：页面内的 `pointerdown` 监听（11382 起，白名单判断在 11391）和 `click` 监听（11405 起，白名单判断在 11414），见 §4.7，以及 Tauri 全局钩子推送的 `native:outside-pointerdown`。Wayland 不给普通客户端全局指针钩子，点到输入区以外的地方，岛进程收不到任何事件。

`[迁移补充建议]` 按 §4.11.1 的两类分别处理：

| 面板类型 | 做法 | 代价 |
|---|---|---|
| `OnDemand`（鼠标点开） | 监听 `wl_keyboard.leave`：用户点到别的窗口时 Niri 把键盘焦点移走，岛收到 `leave` 即收起 | 只对已拿到键盘焦点的 surface 有效 |
| `Exclusive`（快捷键唤出） | 打开期间把输入区临时扩成整块 surface，透明区域就是"点击外部"的捕获层；点到岛外即收起，这一次点击被吞掉、不传给下面的窗口 | 收起面板的那一下点击不会落到下面的窗口；`Exclusive` 期间 Niri 不会把焦点移走，所以 `leave` 这条路走不通 |

#### 4.11.3 独占区（`exclusive_zone`）

按 wlr-layer-shell 协议，锚定四边的 surface 设正的 `exclusive_zone` 会被当作 0 处理，所以不能靠全屏岛画布给窗口留空间。`[迁移补充建议]` 二选一，Round 1 第 5 章定稿：

| 方案 | 做法 | 适用 |
|---|---|---|
| 任务栏独立成一块单边 surface | 左侧模式锚定左边，底部模式锚定下边，各自设 `exclusive_zone`；左上角模式与顶行岛同一行，不设独占区 | 切换任务栏位置时独占区跟着变，不用改 Niri 配置 |
| Niri 配置 `layout { struts { … } }` | 在 Niri 配置里给窗口布局留出边距 | 值是静态的；切换任务栏位置要改配置文件，靠 Niri 的配置热加载生效 |

原型数值：底部模式下任务栏占用 `edge 12 + cross 62 = 74`，桌面终端窗口另加 6 的间隙（`bottomReserve()` = 80，29602；原生端终端是 Niri 窗口，这 6 的间隙不移植，见 §4.11.4）；左侧模式的几何常量见 `M.left`（29207：`T 34`、`g 8`、`pad 10`、`D 12`、`cross 54`、`edge 12`）。顶行岛（`TOP_Y 14` + `PILL_HEIGHT 40`）是否也要求窗口让出顶部，原型没有定义，由 Round 11 决定。

#### 4.11.4 桌面终端窗口的形态（已定：改用真实终端）

原型的桌面终端窗口画在岛画布里（`#terminalWindowsLayer`，z 48），由岛进程自己做拖动、缩放、最大化，并通过 `term_spawn` / `term_write` 连接 PTY。搬到 Niri 时考虑过两条路：

| 方案 | 效果 | 代价 |
|---|---|---|
| A. 保留在岛进程内 | 外观、开合动效与原型完全一致 | 不进 Niri 的平铺布局，不能用 Niri 的窗口快捷键；岛进程要自己实现终端渲染、选区、滚动；长时间打字时 surface 必须持有键盘 |
| **B. 改为真实终端，由 Niri 管理（已选）** | 进平铺布局，原生体验 | 原型的开窗动效、窗口外观、"岛 ↔ 窗口"的联动要重新设计 |

**决定**（2026-12-09，用户确认）：采用 B。终端岛（命令胶囊、指令库、三种融合岛）照常移植；桌面终端窗口本身交给真实终端程序和 Niri。

| 原型行为 | 行号 | 原生落地 |
|---|---|---|
| `` Alt+` `` / 原生动作 `terminal`：新开一个桌面终端窗口 | 26279–26283、26337–26341 | 启动终端程序。`[迁移补充建议]` 默认 kitty（原型任务栏的演示应用里就是 Kitty 终端，29186），在配置里可改为 foot / alacritty |
| 指令库"运行"按钮：带着这条命令新开一个窗口，命令执行完后窗口留在交互 shell | 25997–26002（`spawnTerminalWindow(cmd)`）、24531、24583 | 启动终端程序并执行 `sh -c '<命令>; exec "$SHELL"'`，效果同原型：先跑命令，再停在可交互的 shell 里 |
| 终端岛与三张融合卡上的窗口数：`N 窗`、`可见/总数 活跃`、有可见窗口时的活动圆点、`N 窗 · pts/M` | 23944–23962（`syncTerminalCountersUI`，至 23985 结束） | 从 `$NIRI_SOCKET` 的窗口列表与事件流统计 `app_id` 等于所配终端的窗口。`[迁移补充建议]` Niri 没有"最小化"，"可见"改为"在当前活动工作区上"；`pts/M` 拿不到，胶囊副标题只显示 `N 窗` |
| 终端岛展开后的窗口列表：每个窗口一个小标签（`pts/N (桌面)` 或 `(已最小化)`；聚焦中天蓝、其余翠绿、最小化灰），点标签聚焦、点 `×` 关闭；"全部关闭"按钮仅在有窗口时显示；融合条摘要 `>_ zsh · 可见/总数 活跃窗口` | 23963–23985、25928–25939 | 标签改用 Niri 窗口列表：显示窗口标题（取代 `pts/N`），聚焦中的窗口用天蓝，其余翠绿；点标签发 Niri 的聚焦窗口动作，点 `×` 与"全部关闭"发关闭窗口动作；"全部关闭"后照原型弹提示"已关闭全部桌面终端窗口"（25931）。`[迁移补充建议]` 没有最小化，灰色"已最小化"一档不再出现 |
| 窗口关闭通知 `native:term-exit` | 26343 | Niri 事件流的窗口关闭事件 |
| 窗口的开合弹簧（`w.animSpring`，`speed: 1.08`，24298；最小化后再聚焦时重新弹出，24060） | 24298、24060 | Niri 自己的窗口动画（配置里的 `animations { window-open { … } window-close { … } }`）。`[迁移补充建议]` Round 4 第 5 章把原型开窗弹簧换算成 Niri 的弹簧参数（阻尼比 = 阻尼 / (2√刚度)），在实机对比后定稿 |
| 窗口外观：Linux 标题栏、奶白下的终端配色 | 5710–5753、5169–5193 | 不画标题栏；把终端配色写成 kitty 的配色文件，跟随当前材质 |

原生端**不再需要**的部分：`#terminalWindowsLayer` 与多实例窗口引擎（23988–24591）、ZStack 的 `termwin` 组、HitRect 的 `term-win:<id>`、`term_spawn` / `term_write`、窗口内的 `Ctrl+L` / `Ctrl+C` / `Ctrl+V` 处理、`getBottomSafePad()` 与 `clampFloatingRect()`（窗口位置交给 Niri，任务栏让位走 §4.11.3 的独占区）。

#### 4.11.5 剪贴板、拖入与拖出

| 能力 | 原型 | Wayland 限制 | `[迁移补充建议]` |
|---|---|---|---|
| 剪贴板历史（后台监听） | `native:clip-added`（19274） | 普通客户端只有在拿到键盘焦点时才能读剪贴板 | 用 `ext-data-control-v1` 或 `zwlr_data_control_manager_v1` 在后台监听；Round 9 开写前在 Niri 实机用 `wayland-info` 确认合成器提供哪一个 |
| 文件拖入左岛 / 工作栏 | `native:file-drag-over` / `-leave` / `file-drop`（19287–19317） | 需要 layer surface 作为 `wl_data_device` 的放置目标 | Round 9 第 5 章确认 iced_exwlshell 是否把放置事件交给应用 |
| 从工作栏拖出文件 | `shelf_start_native_drag` | iced 0.14 上游没有发起拖拽源（`wl_data_device.start_drag`）的接口 | 用 smithay-client-toolkit 在同一 surface 上直接发起拖拽；做不到时退回"复制路径 / 在文件管理器中显示" |
| 指针移出后仍跟手 | `window_set_drag_lock` | 隐式指针抓取已经保证 | 不实现，见 §4.9.0 |

### 4.12 持久化键（`localStorage`）

原型共 6 个键。`[迁移补充建议]` 原生端统一写入 `~/.config/<应用名>/state.toml`，按表中"原生取舍"处理。

| 键 | 行号 | 内容 | 缺省 / 校验 | 归属 | 原生取舍 |
|---|---|---|---|---|---|
| `dock.taskbar.v1` | 29182；读 29197；写 29203 | JSON `{ mode, order, pinned }` | `mode` 缺省 `'left'`，不在 `left` / `topleft` / `bottom` 内时回落 `'left'`；`order` 去掉未知应用并补齐新应用；`pinned` 缺省 `firefox, kitty, files, code, obsidian, settings` | 1 | 保留 `mode`；`order`、`pinned` 改存 `.desktop` 文件 ID |
| `dockDemo.leftDrawerTab` | 写 16044；读 17917 | 字符串，抽屉当前页签 | 缺省 `'mail'` | 9 | 保留 |
| `dockDemo.leftDrawerWidth` | 28443；写 28511；读 28514 | JSON `{ ratio, text }`，抽屉宽度占屏宽的比例 | `ratio` 在 1/8 – 1/2 之间且 `text` 为字符串才采用 | 9 | 保留 |
| `dockDemo.todos.v1` | 28212；读 28223；写 28245 | JSON 数组，每项 `{ id, text, due, date, done, at }`；`due` ∈ `none` / `today` / `tomorrow` / `week`，`date` 为 `YYYY-MM-DD` | 不是数组时写入 8 条演示待办（28226–28235）；旧数据没有 `date` 时按 `due` 推算 | 9 | 保留数据结构，去掉演示种子 |
| `dock.glowOff` | 29143；读 29145；写 29160 | JSON 对象，键为光晕开关名（`#demoCard .glow-btn` 的 `data-glow`），值为 `true` 表示关闭；对应根节点类名 `no-glow-<键>` | 缺省 `{}`（全部开启） | 11 | 保留，改由设置项控制（见 `01` §10） |
| `dockDemo.demoCardCollapsed` | 26567；读 26574；写 26575 | `'1'` / `'0'` | 缺省展开 | 11 | 演示台不进原生端，丢弃 |

---

## 5. 变更记录

| 日期 | 变更 |
|---|---|
| 2026-12-09 | 首版：路线图 0–11、代码地图、跨模块契约、原生桥清单、平台底座映射（基准 `main@c2866d8`） |
| 2026-12-09 | 按评审修订：§3.6 补底座表与遗漏区间（`setDockRight`、代理按钮绑定、1500ms 采样循环、中置 `showHud`、Round 9 耦合区、Round 14 各分段、591–686 散件），修正 ±1 行边界；Round 1 补任务栏对外写出 / 读取契约；`Alt+N` 改归 Round 9，补 ZStack `isTop` 跳过 `notify` 与 `keyTarget` 失效说明；新增 §4.9.1 HitRect 缺口、§4.9.4 `islandctl` 动作清单、§4.11 Wayland 限制与待拍板事项、§4.12 持久化键 |
| 2026-12-09 | 用户确认桌面终端窗口改用真实终端（§4.11.4）：同步更新路线图 Round 4、§3.6、§4.5、§4.6、§4.7、§4.9、§4.11.1 |
