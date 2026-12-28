# 00 · Ubuntu 迁移路线图与代码地图

> **✅ 全部写完（2026-12-22）**：11 个模块的落地说明和启动提示词都已写好，见 §2；要用户在实机上看着选的问题汇总在 §2.1。底座 `00`、`01` 已对齐到同一版原型。**这些文档只是施工说明，原生开发还没有开始**，要等 Ubuntu 装好、用户说开工再动手。

> **🔁 路线更新（2026-12-22）**：原生路线由"Rust + iced"改为**先用纯 Quickshell（Qt 6 / QML）**（用户 2026-12-10 决定），见 §1.4。

> **行号基准**：`dock.html`，共 **30,503 行**，内容与 `main@a0054c7`（2026-12-22）逐字节一致。本文所有行号都以这一版为准；原型以后再改，用 `git show a0054c7:dock.html` 仍能取到这一版对照。
> **原型后来修掉的毛病（2026-12-22）**：各模块"原型的缺口"表里有 7 条已在 `dock.html` 里修好：Round 1 第 3 条、Round 7 第 1 条、Round 8 第 1 条、Round 9 第 1、2、9 条、Round 11 第 1 条。表里写的是 `a0054c7` 那一版的样子，原生端的要求不变，可以拿修好的原型对照效果。
> **原型后来换掉的动画（2026-12-22）**：开关音乐时的切换（Round 2 §3.5、Round 7 §3.5）、归档与各处删除（Round 9 §3.4–§3.7）、列表滚动（Round 5 §3.5）、展开邮件的阴影（Round 9 §3.1）。这些条目的行号列写"**新**"：`a0054c7` 里还是旧样子，**以表里写的为准**，不要照旧版做。"新"后面跟的是函数名，在当前的 `dock.html` 里搜得到；想看效果就直接打开当前的 `dock.html`。
> **原型又换掉的（2026-12-23）**：任务岛整套外观、展开时的分出与收回、最后一个任务被吸回（Round 7 第 2–4 章）、侧边液态连接和拖动后的误点（Round 6 §3.6.1、§4.3）、勾选待办（Round 9 §3.6）、各材质统一底色（`01` §1.0，牵动 Round 1、Round 8 的底色）、任务栏空闲时一起变淡（Round 1、Round 11 §4.2）、数字滚动去掉模糊（`01` §5.3）。同样标"新"，读法同上。
> **原型又换掉的（2026-12-27）**：合岛翻面改成两张卡换位（Round 3 §3.5，Round 6 §3.7）；合岛里点按时向外扩的浅蓝光圈去掉，点选输入法、节点时选项不再一起闪，文字在原处换（Round 6 §3.7）；全部图标换成一种实心的画法（`01` §5.4，牵动每一轮）；搜索和预览整套重画（Round 10）；抽屉、通知卡片、搜索、预览互相让开时合成一个动作（Round 10 §3.4）。同样标"新"，读法同上。
> **原型又换掉的（2026-12-28）**：合岛、搜索、任务岛控制台里的按钮，颜色始终不变，按下去整颗缩一点再弹回（Round 6 §3.8）；长条的两半都没有底色，打开的那半边下面一条小线，切换时滑过去（Round 6 §3.9）；合岛里的终端就是终端岛自己那条能打字的输入行，整个搬进来（Round 6 §2.4，Round 4 §5.1）；展开着的合岛先收拢、再拆开（Round 6 §3.5.1）；右上角打开着的图标底下不垫东西（Round 5 §3.1）。同样标"新"，读法同上。对照样子一律用当前的 `dock.html`。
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
| `02-goals.md` | 挂 goal 自己跑的 12 个目标、共用规则、预装清单 | ✅ |
| `round-00-shell.md` | 完整的空壳：11 个空格子、共用的底子、接口层、检查工具 | ✅ 设计已定，代码由 Goal 0 搭 |
| `round-01-taskbar.md` … `round-11-desktop-stage.md` | 每个模块一份详细规格，含启动提示词 | ✅ 共 11 份 |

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

### 1.4 目标平台约定（Ubuntu + Quickshell；合成器首选 Niri）

| 层 | 约定 | 来源 |
|---|---|---|
| 系统 | Ubuntu 26.04，Wayland 会话 | 用户已定 |
| 合成器 | **Niri 为首选，尚未最终确定**。只跟合成器有关的部分（窗口列表、全局快捷键、终端窗口、窗口动画）集中放在接口层里，换合成器时只改这一处 | 用户 2026-12-10 |
| 界面 | **Quickshell（Qt 6 / QML）**，不使用 HTML / WebView。版本锁定，建议从 0.3.2 起（这一版修好了读屏拿不到 Quickshell 窗口信息的问题） | 用户 2026-12-10 |
| 后台功能 | 同样由 Quickshell 完成，直接调用现成的模块、接口和命令行工具，不另写后台程序；逐项对应见 §4.10 | 同上 |
| **接口层** | 界面只跟一层固定接口打交道，不直接调用系统服务。命令和事件的名字沿用原型的原生桥（§4.9）。以后哪一项不够稳或太重（最可能是代理），可以单独换成 Rust 后台服务，界面不用动；换不换由用户决定 | 同上 |
| 窗口模型 | 每个输出一个**固定尺寸的透明 `PanelWindow`**（Wayland layer surface），所有岛在其中用弹簧绘制；**输入区域跟随各岛外框**（对应原型的 HitRect，见 §4.9） | 沿用原方案 |
| 全局快捷键 | Niri `binds` → `qs ipc call …` → Quickshell 的 `IpcHandler`；完整动作清单见 §4.9.4 | 用户 2026-12-10 |
| 代理 | sing-box / mihomo 的 Clash API，由 QML 直接请求；v2rayN 只负责订阅管理 | 同上 |
| Niri 通信 | `$NIRI_SOCKET` 是逐行 JSON，用 Quickshell 的 `Socket` 直接读写，或用 `Process` 运行 `niri msg --json` | 同上 |
| 终端岛另外需要 | `[迁移补充建议]` `tmux`（软件源里有），当命令的后台；理由和试过的结果见 `round-04-terminal.md` §5.2 | 2026-12-25 在 WSL 里试过 |
| 安装来源 | `[迁移补充建议]` Ubuntu 26.04 自己的软件源里没有 Quickshell（26.10 起才有）和 Niri。第三方源 `ppa:duxlabs/dux-repo` 有现成的安装包：niri 26.04、quickshell 0.3.2，不用自己编译；还没有装过。系统自带的 Qt 是 6.10.2，满足本文用到的 Qt 功能 | 2026-12-22 查证，2026-12-26 补 |
| 日常使用 | 日常用的一份和试验用的一份分开放；外壳异常退出后自动重启；待办、指令库等改动即时存盘 | 用户 2026-12-10 |
| 验证环境 | 直接在 Ubuntu 实机上开发，用户在实机验收 | 同上 |

原型里已经有一层"原生桥"（`services/bridge.js`，原本面向 Tauri），它的命令名和事件名就是迁移时**接口层的现成清单**，见 §4.9。照搬原型会撞上的 Wayland 协议限制（键盘焦点、点击外部收起、输入区缺口、独占区、剪贴板监听、拖出文件），以及需要用户拍板的事项，集中写在 §4.11。

---

## 2. 路线图

| Round | 模块 | 短名 | 一句话范围 | 文档编写状态 |
|---|---|---|---|---|
| 0 | 底座：路线图 + 全局 Token + 空壳 | `foundation` | 本文件、`01`、`round-00-shell.md` | - [x] 已完成；空壳的代码由 Goal 0 搭 |
| 1 | 应用任务栏 | `taskbar` | 固定 + 运行中应用；左侧竖排（默认）/ 左上角横排 / 底部 Dock 三种位置；悬停提示、右键菜单、运行点 | - [x] 已完成：[`round-01-taskbar.md`](round-01-taskbar.md)，含启动提示词 |
| 2 | 中置左岛 | `center-left` | 时间、音乐（黑胶、歌词、进度）、月历 + 当天待办（滚轮切换胶囊内容在原型里已停用，18970–18972，不移植） | - [x] 已完成：[`round-02-center-left.md`](round-02-center-left.md)，含启动提示词 |
| 3 | 代理岛 + 左岛↔代理融合岛 | `center-proxy` | 节点 / 路由 / 系统代理 / TUN、本地出口、流量图、剪贴板导入确认；左岛与代理岛融合后的主焦点单栏 | - [x] 已完成：[`round-03-center-proxy.md`](round-03-center-proxy.md)，含启动提示词 |
| 4 | 终端岛 + 终端窗口 | `terminal` | 能直接打字的命令行胶囊：命令在岛里跑、结果留在岛里，拽出来变成窗口；顶栏槽位；窗口用真实终端（kitty，由 Niri 管理，见 §4.11.4）；在岛里运行命令的方法 | - [x] 已完成：[`round-04-terminal.md`](round-04-terminal.md)，含启动提示词（2026-12-25 整套换过） |
| 5 | 右侧 Dock | `right-dock` | 顶条托盘、控制中心（网络 / 蓝牙 / 音频 / 亮度 / 电源）、输入法面板、托盘面板、竖排模式；**共享控件**（开关、滑杆、分段、列表行）的规格归本轮 | - [x] 已完成：[`round-05-right-dock.md`](round-05-right-dock.md)，含启动提示词 |
| 6 | 岛间融合 / 撕开 | `fusion` | 拖拽合岛与撕开的阈值和物理、液态颈部连接、拓扑存储；代理+终端、终端+左岛、终端+右 Dock 三种融合岛 | - [x] 已完成：[`round-06-fusion.md`](round-06-fusion.md)，含启动提示词 |
| 7 | 任务岛（实时活动） | `live-activity` | 任务进度环、数字、类型或项数、列表行、右键原地展开成控制台（每种任务一幅活画面和自己的按键）、与宿主岛融合成胶囊、宿主展开时分出与收回 | - [x] 已完成：[`round-07-live-activity.md`](round-07-live-activity.md)，含启动提示词 |
| 8 | 通知与系统反馈 | `notify` | 通知卡片栈、底部 Toast、系统反馈胶囊（OSD / 事件）、统一 Tooltip、层叠顺序管理 ZStack | - [x] 已完成：[`round-08-notify.md`](round-08-notify.md)，含启动提示词 |
| 9 | 右缘侧抽屉 | `side-drawer` | 邮件 / 粘贴板 / 工作栏 / 待办四个页签 + 活力图卡片；右缘热区与 Alt+D；宽度比例 | - [x] 已完成：[`round-09-side-drawer.md`](round-09-side-drawer.md)，含启动提示词 |
| 10 | Everything 搜索 + 文件预览 | `search` | 顶部下落的搜索面板、筛选、键盘导航、右侧预览栏（与通知列协同） | - [x] 已完成：[`round-10-search.md`](round-10-search.md)，含启动提示词 |
| 11 | 桌面舞台与演示台 | `desktop-stage` | 壁纸、外观设置、居中 / 右上角布局、贴边隐藏、空闲变暗、锁屏、给窗口让位；演示台、清透材质、亮度和夜灯遮罩不移植 | - [x] 已完成：[`round-11-desktop-stage.md`](round-11-desktop-stage.md)，含启动提示词 |

**怎么做**：先搭完整的空壳，再一个模块一个 goal 往里放，见 `02-goals.md`。

**分组说明**

- 待办页签放在 Round 9（它是侧抽屉的一页）。待办数据 `window.DockTodos` 同时被 Round 2 的月历卡读写，两轮都要写清共享契约。
- 邮件的渲染与事件代码在 `right-dock.js` 里，但界面显示在侧抽屉，所以归 Round 9。`Alt+N` 和原生动作 `notifications` 都经 `setActivePanel('mail')` 转到 `toggleMailInDrawer()`（20921、23984），同样归 Round 9。Round 5 只写托盘图标上的未读角标联动。
- 粘贴板、工作栏的代码散在 `center-island.js` 闭包里（页签、弹层、渲染、键盘导航、拖入判定），Round 9 的必读区间已在 §3.6 逐条列出，含与 Round 2 / 3 共用的混合区。
- 共享控件（开关、滑杆、分段、列表行）的样式集中在 `right-dock.css`，由 Round 5 写一次完整规格，其他轮引用 Round 5 的章节，不再重复描述。

### 2.1 要在实机上看着选的问题（汇总）

这些靠文档定不了，要用户在真实屏幕上看过再决定。每条的说明在对应文档第 5 章最后一节。

- **有人在旁边时**：做到对应那一轮再问，不必提前全问一遍。
- **挂 goal 时**：直接按"默认"做，记进 `shell/CHOICES.md`，做完一起看。标"（代选）"的是原型里没有、替用户先定的。

| 轮次 | 问题 | 默认 |
|---|---|---|
| 1 | ~~没有自绘图标的应用：用系统图标原样，还是统一加底色~~ | 已定（2026-12-27）：都放在同样的圆角方块上（`01` §5.4） |
| 1 | 点已经在前面的应用：切到它的下一个窗口，还是不动 | 切到下一个窗口 |
| 1 | 换任务栏位置时，窗口让位和胶囊飞行要不要错开 | 不错开，同时开始（照原型） |
| 2 | 音乐暂停多久后，胶囊回到只显示时间 | 5 分钟 |
| 2 | 没有歌词时，那一行显示专辑名还是留空 | 照原型：写"歌手 · 歌名" |
| 2 | 月历要不要显示农历和节假日 | 不显示（原型没有） |
| 3 | 切换出口时的扫光要不要去掉（合岛翻面的已去掉） | 去掉 |
| 3 | 流量曲线每 1.5 秒跳一格，还是平滑滚动 | 每 1.5 秒跳一格（照原型，也更省） |
| 3 | 出口 IP 和 Gemini / GPT 检测：点击时才查，还是切换节点后自动查 | 只在点击时查，结果存 10 分钟（Round 3 §5.2） |
| 4 | 终端窗口打开的动画：Niri 默认，还是照原型 | Niri 默认（Round 4 §5.7） |
| 4 | 命令超过 10 秒才交给任务岛，这个时间合不合适 | 10 秒 |
| 4 | `sudo` 开头的命令：直接开窗口，还是先在岛里跑 | 直接开窗口 |
| 4 | 默认的六条指令是否合用 | 照 Round 4 §4.4 原样 |
| 5 | ~~托盘图标：系统彩色原图标，还是统一成单色线条加淡底~~ | 已定（2026-12-27）：和别处同样的方块（`01` §5.4、Round 5 §5.6） |
| 5 | 接外接显示器时，亮度滑杆管哪块屏 | 鼠标所在的那块屏（代选） |
| 5 | 重启、关机倒计时 5 秒后自动执行，还是必须再点一次 | 自动执行，倒计时里可以取消（照原型） |
| 5 | 输入法用 Fcitx 5 还是 IBus | Fcitx 5（只有它能照原型做） |
| 6 | 注销再登录后，合岛是否保持 | 保持 |
| 6 | 触屏拖动的距离要不要加大 | 合并 60、撕开 76 |
| 7 | **在窗口里**跑超过 10 秒的命令，要不要也进任务岛（在岛里跑的已定：进） | 要，`vim`、`top` 这类除外 |
| 7 | 别的软件在录屏、共享屏幕时，要不要红点提醒 | 要 |
| 7 | 录屏用哪个程序 | `gpu-screen-recorder`，能暂停；要弹窗才能录或录不成，就用 `wf-recorder`，没有暂停 |
| 7 | 下载要不要交给岛来做（用 `aria2c`）；不交的话，浏览器里的下载只能看进度，不能暂停 | 交给岛，但只管在终端岛里用 `aria2c` 开始的下载；浏览器里的不接管（代选） |
| 8 | 全屏时通知卡片要不要弹 | 只弹严重的和音量、亮度 |
| 9 | 活力图统计什么 | 电脑使用时长 |
| 9 | 接哪个邮箱；标已读、归档要不要同步回邮箱 | 用预先配好的那个，没配就只显示系统通知；先不同步 |
| 9 | 鼠标碰右缘滑出抽屉要不要保留 | 保留，全屏时关闭 |
| 10 | 打开文件后，搜索框留着还是自动收起 | 留着，键盘交给新窗口 |
| 10 | 默认只搜用户目录，还是连系统目录一起 | 连系统目录一起（照原型），跳过 `/proc`、`/sys`、`/run`、`/dev`、`/snap`；索引进程超过 60 MB 就改成只搜用户目录 |
| 11 | 窗口要不要给顶部的岛让出一行 | 让 |
| 11 | 全屏时鼠标碰顶边，要不要唤出岛 | 看视频要，玩游戏不要 |
| 11 | 锁屏自己画，还是用现成的 | 自己画（Round 11 §2.4）；用户亲自试过解锁之前，真正的锁屏仍用 `swaylock` |
| 11 | 接外接显示器时，两块屏都有岛，还是只有一块有 | 岛只在内置屏，外接屏只有壁纸；合上盖子时岛到外接屏（代选） |
| 11 | 设置面板从哪里打开 | 右键任务栏空白处 |

---

## 3. 代码地图

### 3.1 文件总体分区

| 区段 | 行号 | 内容 |
|---|---|---|
| `<head>` | 3–7424 | |
| `style#twStyles` | 8–10 | Tailwind 预编译结果（第 9 行，单行压缩） |
| `style#dockStyles` | 11–7423 | 全部手写样式，分五个"文件"，见 §3.2 |
| `<body>` DOM | 7425–9034 | 见 §3.3 |
| 主脚本（模块化） | 9035–27087 | 18 个内部模块，见 §3.4 |
| 独立脚本 / 样式块 | 27088–30501 | 12 个 `<script>` 标签（共 13 段 IIFE，搜索与待办共用 28139–29191 这一个标签）+ 2 段 `<style>`，见 §3.5 |

### 3.2 样式分段（`style#dockStyles`）

| 行号 | 段落 | 说明 |
|---|---|---|
| 12–176 | `styles/tokens.css` | `:root` Token（黑曜石默认值）、oklab 分支、焦点环、`body`、Tauri 降级规则、`.mono`、`.sr-only` |
| 177–327 | `base.css` · 桌面画布与壁纸 | 默认 / bright / cyber 壁纸、亮度与夜灯遮罩 |
| 328–368 | `base.css` · 顶部锚点 | `.right-dock-anchor`、`#rightPeekStrip`、`idle-dim` |
| 369–523 | `base.css` · 岛基座 | `.morph-island`、`::before` 高光、`::after` 光晕（已停用）、`.grain-overlay`、环境光、告警脉冲 |
| 524–687 | `base.css` · Skiper 动效组件 | Tooltip、导入确认、平滑光标、数字滚动、播放键、粒子消散画布 |
| 688–966 | `base.css` · 清透玻璃演示 | 自定义壁纸层、anime 壁纸、`glass-clear` 材质、折射、试镜胶囊 |
| 967–2160 | `styles/right-dock.css` | 右 Dock 顶条、面板舞台、**共享控件**、邮件卡、托盘格、电源抽屉、HUD 胶囊、电源模拟、旧版底部任务栏 |
| 2161–3667 | `styles/center-island.css` | 中置锚点、歌词、页签、活力图、剪贴板、黑胶、环境光、光晕开关、融合超级岛外壳、轮播、子页签、点击反馈、专辑代理、四点指示器 |
| 3668–3818 | `styles/terminal-island.css` · 共存与挤压 | 中置让位、右 Dock 竖排、胶囊横竖变形 |
| 3819–4310 | `terminal-island.css` · 终端岛 | 命令胶囊、指令库、桌面终端窗口、共享融合超级岛 |
| 4311–7423 | `terminal-island.css` · Polish 与 Round 补丁 | 按 `Round NN` 注释分块，逐块归属见 §3.6 |

### 3.3 DOM 顶层节点（`<body>` 7425–9034）

| 行号 | 节点 | 归属轮 |
|---|---|---|
| 7426 | `div#desktopRoot.win-desktop.glass-cream.wp-cream`（根，默认奶白材质 + 奶白壁纸） | 11 |
| 7427–7429 | `#customWallpaperLayer`、`#brightnessVeil`、`#nightlightVeil` | 11 |
| 7432–7443 | `svg#liquidGlassSvgDefs`（`#lgRefractPill`、`#lgRefractLens` 折射滤镜） | 11 |
| 7446–7954 | `div#islandAnchor`（中置锚点） | 2 / 3 / 7 |
| 7447 | ↳ `#dragTearHint` | 6 |
| 7449–7476 | ↳ `#taskIsland`（7449）、`#taskFusedIsland`（7462） | 7 |
| 7477–7620 | ↳ `#leftIsland` | 2 |
| 7621–7819 | ↳ `#fusedIsland`（左岛 + 代理融合） | 3 |
| 7820–7941 | ↳ `#proxyIsland` | 3 |
| 7942–7953 | ↳ `#importConfirm` | 3 |
| 7959–8027 | `#terminalIsland` | 4 |
| 8030 | `#terminalWindowsLayer` | 4 |
| 8033–8111 | `#midFusedIsland`（代理 + 终端） | 6 |
| 8114–8247 | `#termLeftFusedIsland`（终端 + 左岛） | 6 |
| 8249 | `#rightDragTearHint` | 6 |
| 8253–8620 | `div#rightDockAnchor` | 5 / 6 |
| 8255–8369 | ↳ `#rightFusedIsland`（终端 + 右 Dock） | 6 |
| 8370–8620 | ↳ `#rightDockShell`（`#dockAmbientMesh` 8372、`#dockPillStrip` 8375、`#dockBodyStage` 8426） | 5 |
| 8626–8803 | `main`（8626）› `#demoCard`（8627–8802，演示控制台） | 11 |
| 8804–8806 | `#demoDockPill` | 11 |
| 8810 | `#leftDrawerHotzone` | 9 |
| 8811–8906 | `aside#leftDrawer`（名为 left，实际贴**右缘**） | 9 |
| 8911 | `#evScrim` | 10 |
| 8912–8940 | `section#evSearch`（`#evChips` 8922、`#evListWrap` 8931） | 10 |
| 8941–8944 | `section#evPreview`（`#evPvStage` 8943） | 10 |
| 8947–8970 | `#clearGlassLens` | 11 |
| 8973–8977 | `#tbRoot[data-mode]`（`#tbShell` 8974、`#tbApron` 8975、`#tbLayer` 8976） | 1 |
| 8978 | `#tbTip` | 1 |
| 8979 | `#tbMenu` | 1 |
| 8982–8998 | `#unifiedHudIsland`（HUD / 系统反馈胶囊） | 8 |
| 9000 | `#ntDeck` | 8 |
| 9001 | `#ntToast` | 8 |
| 9003–9004 | `#centerPeekStrip`、`#rightPeekStrip` | 11 |
| 9006–9013 | `#clipPopover` | 9 |
| 9016–9021 | `#skiperTooltip` | 8 |
| 9023 | `#toast`（旧版通用 Toast） | 8 |
| 9024 | `p#liveRegion`（读屏播报） | 8 |
| 9025–9030 | `#powerSimOverlay` | 11 |

### 3.4 主脚本内部模块（9035–27087）

加载器在 9036–9048（`__mods` / `__req`，CommonJS 风格的单文件打包）。组装根在 `main.js`。

| 模块 | 行号 | 职责 | 归属 |
|---|---|---|---|
| `core/event-bus.js` | 9050–9091 | 带隔离错误日志的事件总线 | 底座 |
| `core/lifecycle.js` | 9092–9169 | 监听器生命周期作用域 | 底座 |
| `core/constants.js` | 9170–9344 | `LAYOUT_TOKENS`、`SPRING_PROFILES`、`FUSION_SPRING_TUNING`、`MERGE_PARTICIPANTS`、`EVENTS` | 底座（`01` §4、§6） |
| `core/topology-store.js` | 9345–9562 | 中置 / 右侧 / 终端几何指标的共享存储 | 6 |
| `core/physics.js` | 9563–10348 | 单 rAF 心跳、归一化弹簧、`hbAnimate` 弹簧补间、交错显现 `createReveal` | 底座（`01` §6） |
| `core/ui-primitives.js` | 10349–12096 | `createHostRuntime`：Toast、复制、轮播切换、Tooltip 升级、平滑光标、橡皮筋滚动、HUD、peek、Dock 注册、点击外部收起、HitRect | 底座 + 8 + 11 |
| `services/bridge.js` | 12097–12649 | 运行时检测、`invoke` / `listen`、窗口焦点与输入区同步、原生事件绑定、性能计数 | 底座（§4.9） |
| `services/media-service.js` | 12650–13060 | 媒体快照与控制 | 2 |
| `services/proxy-service.js` | 13061–13216 | 代理状态与剪贴板节点解析 | 3 |
| `services/system-service.js` | 13217–13359 | 电源动作、打开系统设置 | 5 / 11 |
| `services/terminal-service.js` | 13360–13496 | 终端会话 | 4 |
| `modules/desktop-stage.js` | 13497–13835 | 折射贴图、弹簧预设按钮、壁纸、材质、试镜胶囊、peek 开关 | 11 |
| `core/drag-controller.js` | 13836–13995 | 指针捕获、拖拽死区、点击屏蔽 | 6 |
| `core/fused-shell.js` | 13996–14504 | 液态连接（颈部 / 尖端轮廓、撕开 / 合并相位、材质读取、绘制）；`window.__liquid` 14481 | 6 |
| `modules/center-island.js` | 14505–19936 | 中置全部逻辑，细分见 §3.6 | 2 / 3 / 7 / 9 |
| `modules/right-dock.js` | 19937–24160 | 右 Dock 全部逻辑，细分见 §3.6 | 5 / 9 / 11 |
| `modules/terminal-island.js` | 24161–27022 | 终端岛、桌面窗口、三种融合岛，细分见 §3.6 | 4 / 6 |
| `main.js` | 27023–27083 | 组装根：bridge → bus → lifecycle → topology → host → services → 四个模块 → 挂 `window.*` | 底座（§4.1） |

### 3.5 独立脚本 / 样式块（27088–30501）

| 行号 | 内容 | 对外句柄 | 归属 |
|---|---|---|---|
| 27088–27144 | 演示台折叠 + 岛展开时变暗 | — | 11 |
| 27145–27761 | 通知卡片族（卡片栈、药丸通道、预览列、倒计时环、滑动关闭、底部 Toast） | `window.PillLane` 27320、`window.PreviewColumn` 27471、`window.Notify` 27759 | 8 |
| 27762–27853 | 统一 Tooltip | — | 8 |
| 27854–27970 | 系统反馈胶囊（OSD + 事件） | `window.SysFX` 27968 | 8 |
| 27971–28138 | 共享层叠顺序 ZStack | `window.ZStack` 28136 | 8 |
| 28139–28705 | Everything 搜索 + 预览（与下一行同属 28139–29191 这一个 `<script>` 标签） | `window.EverythingSearch` 28703 | 10 |
| 28706–29190 | 待办抽屉页（第二段 IIFE，28707 起） | `window.DockTodos` 29182 | 9 |
| 29192–29479 | 侧抽屉开合、右缘热区、Alt+D、宽度比例 | `window.LeftDrawerAPI` 29477 | 9 |
| 29480–29496 | 鼠标点击产生的焦点不画焦点环（`data-pfocus`） | — | 底座（`01` §8） |
| 29497–29547 | `Tab` / `Shift+Tab` 只走看得见的控件；焦点落在看不见的按钮上时，`Enter` / 空格不触发它（Round 58） | — | 底座（`01` §8） |
| 29548–29561 | `style#pillDetailCss`：短胶囊倒计时细线 + 退场收入胶囊边缘 | — | 8 |
| 29562–29660 | `style#taskIslandCss` | — | 7 |
| 29661–30022 | 任务岛数据层 | `window.TaskActivity` 29986、`window.LiveActivity` 30013 | 7 |
| 30023–30050 | 光晕开关（`localStorage` 键 `dock.glowOff`） | — | 11 |
| 30052–30501 | 应用任务栏 | `window.DockTaskbar` 30484 | 1 |

### 3.6 按轮次的行号区间

> "混合区"表示同一段代码服务多个轮次，按函数名 grep 取用即可。

#### 底座（由 `00` / `01` 负责，各轮直接引用）

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 12–176 | `tokens.css` |
| CSS | 369–523 | 岛基座、颗粒、环境光、共享关键帧（`01` §5） |
| CSS | 655–664 | `.digit-roll-char` 数字滚动（`01` §5.3） |
| CSS | 678–686 | `.vanish-canvas` 粒子消散画布（z 96；由 `vanishRects` / `vanishElements` 10846–10922 绘制）。**后来整个去掉了，不要移植**，改法见 Round 9 §3.5 |
| CSS | 1133–1157 | 交错显现的通用样式（右 Dock、中置、终端共用） |
| CSS | 4451–4516 | Polish 交错显现增强、Round 54 内容显现 = 岛自身弹簧进度的函数 |
| CSS | 6063–6085 | Round 14：全局圆角阶梯 `--r-xs/sm/md/lg`、`--focus-ring` 覆盖、键盘焦点环（`01` §5.1、§8） |
| CSS | 6208–6212 | Round 14：细滚动条，仅悬停时显示 |
| CSS | 7110–7171 | Round 58：奶白下残留的蓝 / 绿 / 靛改为暖色、开关统一陶土色、清透收起胶囊加烟熏底、空闲变暗强度 `--idle-op`（`01` §1.2、§1.3、§4.8） |
| CSS | 7206–7215 | Round 59：看不见的循环动画停播；岛内层不再继承圆角（由岛自己裁角）；宽阴影在开合时只切换一次，不逐帧重算（`01` §5.2） |
| JS | 9050–12096 | `event-bus`、`lifecycle`、`constants`、`physics`、`ui-primitives`（宿主运行时） |
| JS | 12097–12649 | `services/bridge.js`（§4.9） |
| JS | 27023–27083 | `main.js` |
| JS | 29480–29496 | 鼠标点出的焦点不画焦点环 |
| JS | 29497–29547 | `Tab` 跳过看不见的控件 |

#### Round 1 · 任务栏 `taskbar`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 4581–4683 | `.tb-root`（z 50）、`.tb-tip`（z 60）、`#tbMenu`（z 9001）；奶白覆盖 4657–4675；`#desktopRoot.tb-at-bottom #demoCard` 4677–4678 |
| CSS | 6202–6207 | **已失效**：只作用于旧版底栏 `footer.win-taskbar`，该节点已被现在的任务栏取代，不在页面里 |
| DOM | 8973–8979 | `#tbRoot[data-mode="left"]`、`#tbShell`、`#tbApron`、`#tbLayer`、`#tbTip`、`#tbMenu` |
| DOM（演示台） | 8627–8802 内 | `.tbpos-btn[data-tbpos]` 三个位置按钮 |
| JS | 30052–30501 | 持久化键 `dock.taskbar.v1` 30067（保存 `mode`、`order`、`pinned` 等，30088）；三种模式几何常量 `M` 30091–30095（`left` 30092、`topleft` 30093、`bottom` 30094）；布局 30123、分模式点位 30173、`modeVars` 写根变量 30178–30183、`publishBar` 30185–30195、心跳 30232、交互 30277、模式切换 `setMode` 30465、`window.DockTaskbar` 30484–30492 |
| 依赖 | 9962 | `window.hbRegister`（挂到统一心跳） |
| 对外写出 | 30180 | `#desktopRoot.tb-at-bottom`（底部模式） |
| 对外写出 | 30181 | 根变量 `--ld-bar-bottom`：底部模式 `M.bottom.edge + M.bottom.cross + 4` = 12 + 62 + 4 = **78px**，其余模式 `0px`；侧抽屉在 4694 用它算 `--ld-bottom` |
| 对外写出 | 30185–30195 | `UnifiedHost.topology.updateLiveBounds({ barRightX, barRestRightX })`：左上角模式下发布任务栏右缘（实时值 / 静止值）；静止值变化时再发 `dock:layout`（`source: 'taskbar'`）。终端岛在 24414、25121、25301 读取以避让 |
| 对外读取 | 24372–24375 | 终端窗口 `getBottomSafePad()`：浏览器下取 `DockTaskbar.bottomReserve()`（底部模式 12 + 62 + 6 = 80，其余 12），无任务栏时 48；**原生运行时直接返回 12**，不读任务栏。原生端终端改为 Niri 窗口后这条不移植（§4.11.4） |
| 已知缺口 | 11684、11707 | "点击外部收起"的白名单只有 `#demoCard`、`#unifiedHudIsland`、`#trayMenu`、`#leftDrawer`、`#evSearch`、`#evPreview`、`#terminalWindowsLayer`、`#clipPopover`，**不含** `#tbRoot`、`#tbMenu`：点任务栏会让已展开的岛收起 |

#### Round 2 · 中置左岛 `center-left`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 2162–2353 | `.island-anchor` 2165、`#centerPeekStrip` 2193、`idle-dim` 2210、歌词 2304–2353 |
| CSS | 2633–2822 | 黑胶 2.0、`.music-ambient-mesh` 2799 |
| CSS | 666–676 | 播放键微弹 `#btnPlayPause`（与 Round 3 的 `#btnFusionPlay` 共用规则） |
| CSS | 4517–4580 | Round 55 月历卡（交错显现的通用规则 4488–4516 属底座，见 `01` §6.6） |
| CSS | 7201–7205 | Round 59：让位缩小的时间胶囊里，移动的部分各占一层，按小数像素移动 |
| CSS | 7224–7263 | Round 59：月历选中块 `.cal-cursor`；勾选待办的动画（方框下压、颜色从中间填满、细环散开、对勾描出、划线），与 Round 9 的待办页共用 |
| CSS | 7389–7390 | Round 60：当天待办后面跟时间 `.cal-time` |
| CSS | 4872–4947 | 左岛胶囊布局 `.pill-time-layout` / `.pill-time-group` / `.pill-music-ind` / `.pill-music-eq`；Round 43 缩小态 `#leftMiniPill`（代理展开时）；音乐卡角落时钟 `.music-card-clock` 4943–4946 |
| CSS | 5186–5207 | Round 8 空闲播放器 |
| CSS | 5766–5795 | Round 9 音乐过渡、唱片飞行 |
| CSS | 6136–6147 | Round 14：音乐进度与电平条跟随强调色 / 专辑色；奶白下的陶土色播放键 |
| DOM | 7477–7620 | `#leftIsland`（`#musicAmbientMesh` 7479、`#sharedAlbumProxy` 7480、`#leftMiniPill` 7489、`#leftPillBar` 7496、`#leftExpandedInner` 7541） |
| JS | 14505–14633 | `initCenterIsland`、`applyArtworkVisual` |
| JS | 14634–14859 | Round 55 月历：`tcBuildGrid`、`tcSwitchMonth`、`tcRenderTodos`、`calTick`；Round 59 选中块 `tcCursor` 14658（滑到所选日期，途中缩到 0.84；时长 `min(460, 300 + 距离 × 26)`ms）、勾选后归位 `tcSettle` 14748（780ms 后才移动） |
| JS | 14999–15090 | `syncLeftHeight`、`triggerElasticBump`、`syncVinylSpin`、`getLeftExpandedHeightTarget` |
| JS | 17403–17581 | 音乐过渡：`xfadeText`、`vinylSwap`、`setPlayIcon`、`animateGroupSwap` |
| JS | 17660–17728 | `toggleOrStartMusic`、`syncMusicModeButtons` |
| JS | 18000–18026 | `getLeftSummarySnapshot`（供 Round 6 终端 + 左岛融合卡读取） |
| JS | 18509–18720 | `stepTrack`、拖动进度、`triggerTrackTransition` |
| JS | 18836–18840 | 1500ms 定时循环里的音乐进度视觉插值：仅在 `musicActive && musicPlaying && !isSeekingMusic` 且媒体有时间轴时，用 `getEstimatedProgressPct()` 写 `#musicProgress` 宽度（不改播放器状态） |
| JS | 18844–19011 | 歌词 `updatePillLyric`、`syncCenterClock`、`switchLeftPillMode`、`cyclePillModeByWheel` |
| 混合区 | 14860–14998、15302–15702 | `stepCenterPhysics`、`renderIslands`（左岛分支由本轮写，代理 / 融合分支归 Round 3） |
| 混合区 | 18819–18841 | 1500ms 定时循环（`H.lifecycle.setInterval(…, 1500, { pauseWhenHidden: true })`）：前半段代理流量归 Round 3，后半段音乐进度归本轮 |
| 混合区 | 19477–19675 | `handleCenterKeyDown`（Esc、`Alt+Space`、`Alt+P` 和左岛内导航归本轮与 Round 3；19551–19630 的粘贴板 / 工作栏导航归 Round 9） |
| 服务 | 12650–13060 | `media-service.js` |

#### Round 3 · 代理岛 + 左↔代理融合 `center-proxy`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 591–613 | 导入确认的三行交错显现（延迟 0.03 / 0.07 / 0.11s）与 2px 倒计时条 `.family-confirm-bar` / `.family-confirm-fill`（0.9s 线性） |
| CSS | 666–676 | 播放键微弹 `#btnFusionPlay`（与 Round 2 共用规则） |
| CSS | 2240–2270 | `.import-confirm`、`.import-confirm.show` 2258、右靠模式 2264–2270 |
| CSS | 6188–6195 | Round 14：奶白下的代理圆点状态（正常鼠尾草绿，出错为安静的陶土色环，无发光） |
| CSS | 2563–2576 | 代理面板交错层级、`.node-row.kbd-active` |
| CSS | 2823–2902 | 代理 / 融合环境光、`#proxyIsland.fault-pulse` |
| CSS | 2903–2920 | 光晕开关覆盖（与 Round 11 共享） |
| CSS | 2921–3481 | 融合超级岛外壳 `#fusedIsland` 2922、主焦点单栏 + 轮播 3103、子窗轮播 3265、伴随条 3307、子页签滑块 3358 |
| CSS | 3548–3667 | 专辑代理 3548、四点指示器 3619 |
| CSS | 5640–5677 | 代理岛奶白配色（陶土色系） |
| CSS | 5796–5818 | 本地出口切换动画 |
| CSS | 7196–7200、7216–7222 | Round 59：代理岛只有一个状态圆点（收起与展开共用 `#proxyMiniDot`，始终贴住左缘）；面板内容自带图层；标题行保持展开宽度，收起时被盖住而不是被挤短 |
| DOM | 7621–7955 | `#fusedIsland`、`#proxyIsland`、`#importConfirm` |
| JS | 14860–14998 | `stepCenterPhysics`、`ensureDragPhysLoop` |
| JS | 15302–15702 | `renderIslands`（中置几何主函数） |
| JS | 15703–15849 | 融合时专辑飞行、HUD 定位、`computeLayoutMetrics`、`syncCenterTopology` |
| JS | 16160–16378 | `setFusionExpanded`、`applyFusionFocus`、`setFusedMode`、`setOpenMode` |
| JS | 16379–16401 | 中置的 `showHud()`：带 `actionLabel` 且存在 `window.Notify` 时，改发通知卡 `Notify.push({ kind: 'proxy', origin: 'center', home: 'center', source: 'v2rayN', duration: max(duration, 5600), actions: [主按钮, '忽略'] })`；否则在靠右模式且右 Dock 已展开时先收起右 Dock（原因 `hud-conflict`），再 `H.showHud('center', { …, showLifeBar: false })`；默认 `duration` 4000 |
| JS | 16280–16306 | Round 58：靠右模式下侧抽屉打开时，代理 / 左岛 / 融合面板先收起（`tuckOpenMode`），抽屉关闭后恢复（`untuckOpenMode`）；中途用户另开了别的面板就不恢复；延后两帧执行，不和抽屉抢第一帧 |
| JS | 18766–18780 | Round 59：用快捷键打开代理岛后的自动测速（`pingAfterOpen`）：360ms 后开始检查，弹簧停稳才点"全部测速"；岛在动时到达的测速结果等停稳再显示（`pingLanded`，每 80ms 看一次） |
| JS | 16802–17239 | 代理：节点列表、引擎切换、路由 / 系统代理 / TUN / 场景、`toggleProxyMaster` |
| JS | 17240–17402 | `renderFusionExpanded` |
| JS | 17582–17659 | 本地出口 `setExitText`、`sweepExitRow` |
| JS | 17732–17999 | `render()` 主渲染 |
| JS | 18027–18080 | `renderChart`（流量图） |
| JS | 18752–18817 | 代理岛按钮绑定：`#btnSysProxy` 18752、`#btnTunMode` 18756、路由分段 `.seg-btn` 18760、全部测速 `#btnPingAll` 18781 |
| JS | 18820–18834 | 1500ms 定时循环的流量采样：非原生代理时用 `services.proxy.sampleTraffic(active, routingMode)` 生成模拟上下行，推入 `downHistory` / `upHistory`；代理面板打开时数字滚动更新 `#panelDown` / `#panelUp`，且两根开合弹簧都静止时才重画流量图 |
| JS | 19012–19097 | 剪贴板导入确认、`syncPeekState` |
| 混合区 | 18081–18508 | `reboundCenterDrag` 起的中置拖拽与点击绑定（含 Round 9 的 `openQuickClip` 18342–18352：`#btnQuickClip` 点击或 Enter / 空格打开抽屉粘贴板页并聚焦搜索框） |
| 混合区 | 18721–18750 | `setDockRight(goingRight)`：中置在"居中 / 右上角"之间切换。切到右上角时拆散代理+终端、终端+右 Dock 融合；切回居中时拆散终端+左岛融合；切换 `#islandAnchor.dock-right`、`#desktopRoot.layout-cornered`、`#centerPeekStrip.dock-right`；调用 `apis.right.setSqueezedVertical()`（Round 5）；发 `dock:layout`，同步 HitRect。注册为 `H.registerDockPositionHandler`（18746），演示台 `#btnToggleDock` 18748 触发。Round 3 / 5 / 6 都要读 |
| 混合区 | 19676–19936 | 投放区判定、`registerHitRectProvider('center')`、对外 API 对象 |
| 服务 | 13061–13216 | `proxy-service.js` |

#### Round 4 · 终端岛 + 终端窗口 `terminal`

> 2026-12-25 起终端岛整套换过。下表里命令胶囊、指令库、指令库点击、桌面窗口几项是旧样子，只供查旧代码；新的在当前 `dock.html` 里搜 `id="termLineCss"`（样式）、`const line = (() =>`（界面和动效）、`createTerminalService`（演示用的假结果）。位置、宽度分档、让位没有变，行号照旧。

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 3819–4077 | 终端岛 3819、边缘隐藏 3841、命令胶囊 3859、指令库 3988、桌面终端窗口 4030 |
| CSS | 5137–5161 | 奶白下的终端配色 |
| CSS | 5678–5721 | Linux 标题栏（只读参考：原生端不画标题栏） |
| DOM | 7959–8030 | `#terminalIsland`（7959–8027；`#termPillContent` 7963、`#termDockExpandedBody` 7995）、`#terminalWindowsLayer` 8030 |
| JS | 24161–24397 | `initTerminalIsland`、指令库渲染、回弹、`getBottomSafePad` 24372（读任务栏底部预留，见 Round 1）、`clampFloatingRect` 24377 |
| JS | 24398–24511 | 顶栏槽位 `computeSlotTargets`；24414 读左上角任务栏的 `barRestRightX` |
| JS | 25121–25123、25301–25303 | 右侧组物理把 `getLiveBounds().barRightX` 纳入实时边界签名（变化即重排）；中置靠右时，左边界取 `max(VIEWPORT_PAD, barRightX + ISLAND_GAP)`，避让左上角任务栏 |
| JS | 24512–25115 | 多实例窗口引擎：`spawnTerminalWindow`、聚焦、最小化、关闭、尺寸（只读参考：原生端只取启动命令、窗口计数与窗口列表 24468–24509、开窗弹簧 24822 三项，见 §4.11.4） |
| JS | 26438–26533 | 指令库点击、`switchTermTab`、收藏持久化 |
| JS | 26763–27022 | 跨模块监听、`handleTerminalKeyDown` 26788、`getTerminalHudPosition` |
| 混合区 | 25116–25684 | `stepRightTerminalGroupPhysics`、`renderRightTerminalGroup`（终端几何 + 融合几何） |
| 服务 | 13360–13496 | `terminal-service.js` |

#### Round 5 · 右侧 Dock `right-dock`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 967–1132 | 40px 顶条、面板舞台 |
| CSS | 1133–1692 | **共享控件**：交错显现、玻璃瓷砖、拆分快捷瓷砖、流体滑杆、下钻视口、分段控件、果冻开关、滚动边缘渐隐、列表行 |
| CSS | 1858–1981 | 托盘图标格、电源抽屉两步确认 |
| CSS | 3668–3818 | 共存挤压、右缘竖排 Dock（同轴 `vw - 37px`） |
| CSS | 5819–6062 | Round 8 控制中心 |
| CSS | 6466–6615 | Round 19 托盘弹层（安静的应用列表；竖排时托盘在底部单列） |
| CSS | 6647–6927 | Round 21 控制中心打磨、Round 22 细滑杆、Round 23 快捷设置、Round 24 仅变换动画 |
| CSS | 7173–7183 | Round 58 未读提示的入场（`r58MailIn`：0.34s × dur-scale，`scale 0.7 → 1`）、退场（0.14s 淡出）、角标配色 |
| DOM | 8370–8620 | `#rightDockShell` |
| DOM | 8376–8386 | Round 58 未读提示 `#pillMailGroup` + `#pillMailSep`（胶囊最左端；竖排时在电池和托盘之间），默认不显示 |
| JS | 19937–20331 | `initRightDock`、节流发送、原生快照应用（音频 / 电源显示 / 网络 / 输入法） |
| JS | 20332–20474 | 播报、右侧 HUD 定位、SVG 图标 |
| JS | 20475–20854 | 物理与几何：`computeTargetBox`、`stepRightPhysics`、`applyGeometry`、`syncDockGeometry` |
| JS | 20920–21662 | `setActivePanel`（20921：`'mail'` 直接转给 `toggleMailInDrawer()`，归 Round 9）、胶囊条、控制中心与子页、电源动作 |
| JS | 20864–20887 | Round 58：侧抽屉在最前时右面板收成胶囊（`tuckPanel`），抽屉关闭后恢复（`untuckPanel`）；竖排时的托盘面板除外。邮件从胶囊打开时也先走这一步（20888 起） |
| JS | 21684–21713 | `syncPillUnread(n, txt)`：未读数大于 0 时显示信封 + 数字，归零时淡出 160ms 后移除；数字变化时图标轻弹 |
| 说明 | 20575、23903 | 胶囊宽度贴合内容（实测宽 + 2，下限 120px）；`RIGHT_MIN_COLLAPSED_W 262` 只用于预留空间（10432、20544），不再是胶囊的最小宽 |
| CSS | 6165–6187 | Round 14：低电量只在电池上提示（暖色 + 三次轻脉冲，不再整岛描红）；控制中心统一滑杆色、中性图标、奶白电源键配色 |
| 混合区 | 18721–18750 | 中置 `setDockRight` 调用本轮的 `setSqueezedVertical()`（见 Round 3） |
| JS | 21875–22023 | 输入法面板、托盘面板 |
| JS | 22024–22215 | 流体滑杆绑定 |
| JS | 22216–22770 | 顶条触发与滚轮直控、控制中心交互 |
| JS | 23087–23364 | 输入法方案选择、托盘菜单（`window.__trayMenu` 23251） |
| JS | 23726–24160 | 注册、键位表、滚动、启动 |
| CSS | 6148–6164 | Round 14：托盘小圆角应用图标、低饱和着色、名称放进 Tooltip |
| 服务 | 13217–13359 | `system-service.js` |

#### Round 6 · 岛间融合 / 撕开 `fusion`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 2271–2275 | 右靠模式下的 `.drag-tear-hint` 位置 |
| CSS | 3482–3547 | 融合岛内点击反馈（从指针处向外扩的水波已移除） |
| CSS | 3645–3667 | `.drag-tear-hint`（z 45）、`.drag-tear-hint.show` 3665 |
| CSS | 4078–4310 | 共享融合超级岛 `.fused-super-island`、`#rightFusedIsland` 4105、`.right-drag-tear-hint` 4112 |
| CSS | 29619–29622 | Round 50 液态皮肤：`#liquidSkin`（z 50）、`#lqProbe`、`.lq-skinned`（写在 `style#taskIslandCss` 块内） |
| DOM | 7447、8033–8111、8114–8247、8249、8255–8369 | `#dragTearHint`、`#midFusedIsland`、`#termLeftFusedIsland`、`#rightDragTearHint`、`#rightFusedIsland` |
| JS | 9345–9562 | `topology-store.js` |
| JS | 9575–9587、10296–10316 | `softRubber`、`computeFusionBoostV`、`stepDragSprings` |
| JS | 13836–14504 | `drag-controller.js`、`fused-shell.js` |
| JS | 25685–26270 | 合岛与下拉控制：`setMidFusedMode`、`setTermLeftFusedMode`、`setRightFusedMode` 及其展开 / 焦点 |
| JS | 26271–26437 | 跨左右邻居的拖拽：`reboundRightDrag`、`startRightGroupDrag` |
| JS | 26534–26762 | 融合岛滚轮切换：`cycleRightFusionModeByWheel`、`cycleMidNodeByWheel`、`cycleTermLeftModeByWheel`（最后一个已停用，26674–26675） |
| 混合区 | 18081–18508、25116–25684 | 中置拖拽、右侧组物理 |
| 混合区 | 18721–18750 | 中置 `setDockRight` 切换时按方向拆散冲突的融合岛（释放冲量 ±180，见 Round 3） |

#### Round 7 · 任务岛 `live-activity`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 29562–29660 | `style#taskIslandCss` |
| DOM | 7448–7476 | `#taskIsland`（`#taskBody` 7451、`#taskPill` 7455）、`#taskFusedIsland` 7462 |
| JS | 15850–16159 | `computeTaskGeometry`、`drawTaskIsland`、`setTaskShown`、`setTaskFused`、`openTaskHost`（`window.__centerTask` 16134） |
| JS | 29661–30022 | 数据层：环形进度 / 数值 / 图标 29730、宿主区镜像 29777、列表行 29798、任务 29860、输入 29968 |

#### Round 8 · 通知与系统反馈 `notify`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 527–590 | `.skiper-tooltip` 初版样式 |
| CSS | 6086–6119 | Round 14：Tooltip 定稿（覆盖 527–590：去模糊、`--r-sm` 圆角、`0 6px 18px` 阴影、上 / 左两种方向、奶白与清透配色） |
| CSS | 1982–2073 | `.hud-island` 统一 HUD 胶囊 |
| CSS | 5476–5639 | Round 13 通知卡片族、状态胶囊奶白配色 |
| CSS | 6259–6358 | Round 14b 系统反馈族（OSD 胶囊 + 事件胶囊 + 告警卡） |
| CSS | 6359–6398 | Round 15 退场曲线、卡片栈在抽屉关闭后滑回（与 Round 9、10 共用） |
| CSS | 6399–6465 | Round 16 胶囊落位、Round 17 胶囊卡片化（悬停暂停倒计时、滑动关闭、可点击高亮） |
| CSS | 6928–6935 | Round 26 胶囊独占顶行 |
| CSS | 7027–7108 | Round 18 丝滑胶囊 |
| CSS | 29548–29561 | `style#pillDetailCss` |
| DOM | 8982–9001、9016–9024 | `#unifiedHudIsland`、`#ntDeck`、`#ntToast`、`#skiperTooltip`、`#toast`、`#liveRegion` |
| JS | 10923–10967 | `upgradeTitleAttr`、`syncHotkeyTips`、`upgradeTooltips` |
| JS | 11237–11566 | HUD：`applyHudPosition`、`showHud`、`hideHud`、生命条（`window.__hud` 11477） |
| JS | 27145–28138 | 卡片族、Tooltip、SysFX、ZStack（见 §3.5） |

#### Round 9 · 右缘侧抽屉 `side-drawer`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 615–653 | 平滑光标输入框：`#clipSearch`（隐藏原生光标、右内边距 26px）、`.smooth-caret-bar`（2 × 14px，`#38bdf8`，聚焦时 `caretPulse`，输入中停止闪烁） |
| CSS | 1693–1857 | 邮件 / 通知卡：悬停、手风琴、勾选弹跳、新邮件光、FLIP（展开与已读的动画以 7265–7279 为准） |
| CSS | 2216–2239 | `.clip-popover`（z 55，被 `#clipPopover` 5473 覆盖为 60）、`.clip-popover.show` 2235 |
| CSS | 2354–2632 | 页签 `.ltab-*`、活力图 `.gh-*`、剪贴板 `.clip-item`、工作栏拖出、声纳涟漪 |
| CSS | 4684–4871 | 侧抽屉（纯屏幕比例；`--ld-bottom` 在 4694 读任务栏写出的 `--ld-bar-bottom`） |
| CSS | 4948–4962 | 抽屉打开时隐藏演示台胶囊 4948–4954；**原生运行时隐藏抽屉与热区** 4955–4956；减少动态效果 4957–4962 |
| CSS | 5402–5455 | 待办页签初版（最终外观以 7280–7388 为准） |
| CSS | 5722–5765 | 共享列表行 `.ru-ico` / `.ru-main` / `.ru-title` / `.ru-meta` / `.ru-tag` / `.ru-act`（粘贴板、工作栏，与邮件和搜索行同结构）及奶白覆盖；`#leftDrawer #shelfGrid` 单列；空态虚线框 `.shelf-drop-hint` |
| CSS | 6120–6135 | Round 14：活力图色阶定稿（覆盖 5127–5131，见 `01` §1.2） |
| CSS | 6196–6201 | Round 14：待办到期标签暖色 |
| CSS | 6359–6398 | Round 15 抽屉退场（与 Round 8、10 共用） |
| CSS | 6621–6634 | Round 20：关闭钮 `.ld-close`（6621–6631，与搜索 `.ev-close` 共用）、抽屉页签行布局（6633–6634） |
| CSS | 7184–7190 | Round 58：抽屉卡片入场只用位移 + 缩放 + 透明度（`r58RiseA` / `r58RiseB`：`translateY 10px`、`scale 0.97`），空闲时逐页预热 |
| CSS | 7265–7279 | Round 59 邮件：未读圆点缩小消失、展开像掀开一张纸（卡面 `.mail-skin` 单独一层）；已读不再有扫光 |
| CSS | 7280–7388 | Round 60 待办：今天进度条、按日期分组、可展开的卡片（步骤、期限、时间、改文字）、重要标记、撤销 |
| CSS | 7391–7419 | Round 61 抽屉停放：关闭时停在屏幕外且保持已绘制（`opacity 0.004`），打开只是把画好的画面推进来；未显示的页签停放时隐藏、落定 0.95s 后恢复；活力图按列依次浮现（延迟 `0.16s + 列号 × 0.011s`，透明度 0.3s，位移 0.44s，自 `translateY 9px`） |
| DOM | 8810–8906、9006–9013 | `#leftDrawerHotzone`、`#leftDrawer`、`#clipPopover` |
| JS | 15091–15301 | 矩阵尾迹（只在抽屉打开时运行）、活力图（选择、构建；整片波纹已移除，浮现改由 CSS 按列完成） |
| JS | 16406–16791 | 抽屉页签（`window.SideDrawerTabs` 16442；持久化键 `dockDemo.leftDrawerTab` 16438，读取 18317，缺省 `'mail'`）、剪贴板弹层、`renderClips` |
| JS | 16403–16405 | 弹层状态 `previewHoverTimer`、`activePreview = { source, id, pinned }` |
| JS | 16792–16801 | `setLeftTab(tab)`：`clipboard` / `shelf` 改为 `openDrawerTab(tab)`，其余回落到 `heatmap` |
| JS | 19098–19476 | 工作栏：排序、动作、`renderShelf`、投放漩涡、拖入处理 |
| JS | 19551–19630 | `handleCenterKeyDown` 中的粘贴板（19551 起）与工作栏（19610 起）键盘导航，仅在抽屉显示对应页时生效 |
| JS | 19676–19779 | 投放区判定 `isPointInLeftIslandDropZone` 19676；`native:clip-added` 19688；`native:file-drag-over` / `-leave` / `file-drop` 19701–19731（`shelf_add_paths` 19716）；原生运行时启动时拉取 `clipboard_list` 19748、`shelf_list` 19758；`native:hotkey` 的 `clipboard` / `shelf` 动作 19769 起（同一监听里的 `leftIsland` / `proxy` 归 Round 2 / 3；`native:proxy-traffic` 19732 归 Round 3） |
| JS | 20855–20919 | 抽屉内邮件开合与角标；`toggleMailInDrawer` 20915 |
| JS | 21663–21874 | `renderMailPanel` |
| JS | 22771–23086 | 邮件事件：`markMailAsReadAnimated` 22830（只变颜色）、`removeInboxCardWithFlip` 22853（后来换成 `dropInbox` + `removeRows`，见 Round 9 §3.4）、Round 59 展开 / 收起弹簧 `foldMail` 22942 与 `stepMailFolds` 23019（步进器 `mail:fold`，中途再点从当前位置折返） |
| JS | 23984 | `native:hotkey` 的 `notifications` 动作 → `toggleMailInDrawer()` |
| JS | 28706–29190 | 待办页签（Round 60）：分组 `GROUPS` 28717（过期 / 今天 / 明天 / 本周 / 以后 / 无期限，已完成单列）、今天进度 `paintToday` 28799、卡片 `paintCard` / `paintExtra`、每行两根弹簧的列表运动（步进器 `todo:rows`，注册于 28973）、输入时识别日期时间 `parse` 29104、清除后可撤销；持久化键 `dockDemo.todos.v1` 28712；`window.DockTodos` 29182（`forDay`、`dates`、`activeCount`、`toggle`、`parse`） |
| JS | 29192–29479 | 抽屉开合 `setOpen` 29358、逐页预热 29393–29406、热区（停留 260ms 打开、离开 420ms 收起）、Alt+D、宽度比例（持久化键 `dockDemo.leftDrawerWidth` 29265；`window.LeftDrawerAPI` 29477）。关闭时焦点若还在抽屉里则放开 |
| 混合区 | 23368–23421 | 演示台"模拟新邮件"`#btnSimMail`：从 `SAMPLE_INCOMING_MAILS`（13266，Mock 数据）取样插入邮件列表（见 Round 11） |

#### Round 10 · Everything 搜索 + 预览 `search`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 5208–5401 | 搜索面板（顶部偏左下落）+ 预览（偏右） |
| CSS | 5456–5475 | Round 11 仅合成层下落 + 共享层叠 |
| CSS | 6359–6398 | Round 15 搜索与预览的退场（与 Round 8、9 共用） |
| CSS | 6616–6646 | Round 20：遮罩不再拦截点击、仅在搜索处于最上层时变暗（6617–6619）；`.ev-close` / `.ld-close` 关闭钮（6621–6631，与 Round 9 共用）；启动反馈 `r20Launch` / `r20Wash`（6636–6644） |
| CSS | 6936–7026 | Round 30 预览加入通知列 |
| DOM | 8908–8944 | `#evScrim`、`#evSearch`、`#evPreview` |
| JS | 28139–28705 | 模拟索引 28163、格式化 28270、搜索 28333、列表（键控行 + FLIP + 交错）28375、预览 28470、动作 28567、筛选 28614、开合 28633 |
| JS | 27321–27479 | 预览列与通知卡片列的协同（位于通知脚本内） |

#### Round 11 · 桌面舞台与演示台 `desktop-stage`

| 类别 | 行号 | 锚点 |
|---|---|---|
| CSS | 177–327、688–966 | 壁纸、遮罩、清透玻璃、试镜胶囊 |
| CSS | 2074–2160 | 电源模拟遮罩、旧版底部任务栏 |
| CSS | 4311–4487 | Polish：亮壁纸可读性、演示台折叠、交错显现增强 |
| CSS | 4963–4975 | 奶白壁纸 |
| CSS | 6213–6258 | Round 14：演示台（中性芯片、强调色标出当前项、小节标题、快捷键列表） |
| CSS | 7146、7152–7171 | Round 58：奶白下的边缘提示条改陶土色；清透收起胶囊的烟熏底 |
| DOM | 7426–7443、8626–8806、8947–8970、9003–9004、9025–9030 | 根节点、遮罩、折射滤镜、演示台、试镜胶囊、peek 条、电源模拟 |
| JS | 13497–13835 | `desktop-stage.js` |
| JS | 11610–11625 | `setPeekingAll`、`applyPeekHotzone` |
| JS | 23365–23725 | 演示模拟器：新邮件 23368（注入 Round 9 邮件）、新通知 23423、低电量 23476、充电 23508、离线 23523、有线网络 23535、系统事件 23573、Alt+1 / Alt+2 演示键 23703–23716 |
| JS | 27088–27144、30023–30050 | 演示台折叠（持久化键 `dockDemo.demoCardCollapsed` 27091）、光晕开关（`dock.glowOff` 30028） |

---

## 4. 跨模块契约

### 4.1 启动顺序（`main.js` 27023–27083）

`createRuntimeBridge` → `createEventBus` → `createLifecycleScope` → `createTopologyStore(bus)` → `createHostRuntime` → 服务（media / proxy / system / terminal）→ `bridge.applyPlatformMeta()` → `bridge.bindHostEvents(host)` → `initDesktopStage` → `initCenterIsland` → `initRightDock` → `initTerminalIsland` → `host.syncHitRects('boot')` → 挂 `window.*`。

三个功能模块之间通过 `apiRegistry`（`center` / `right` / `terminal`）互相调用，例如终端岛的融合卡读取 `apis.center.getLeftSummary()`、`apis.right.getFusionSummary()`。

### 4.2 统一心跳与动效 API

全部动画跑在**一个** `requestAnimationFrame` 循环上（`stepUnifiedPhysics` 10167）。参数与公式见 `01` §6。

| API | 行号 | 用途 |
|---|---|---|
| `registerPhysicsStepper(id, fn)` / `window.hbRegister(id, fn)` | 10151 / 9962 | 注册每帧步进函数；返回 `true` 表示仍在运动 |
| `kickPhysics(quiet)` / `window.hbKick()` | 10205 / 9963 | 唤醒心跳；`quiet=true` 的微补间不触发运动边沿 |
| `onMotionEdge({ onStart, onSettle })` | 9604 | 运动开始 / 全部静止回调（HitRect 在静止时才同步） |
| `hbAnimate(el, frames, opts)` / `window.hbAnimate` | 9851 / 9958 | WAAPI 同形接口的弹簧补间；同属性新补间从当前位置和速度接续 |
| `window.hbProgress(el, prop)`、`window.hbTimeFor(f, ms, calm)` | 9965、9967 | 查询补间进度；按当前预设换算到达某比例所需毫秒 |
| `createReveal(root, opts)` | 10032 | 内容交错显现，进度来自岛自身的弹簧 |
| `window.springT(ms, calm)`、`window.springD(ms)` | 9692、9691 | 按预设缩放的时长与曲线 |

### 4.3 事件总线（`EVENTS`，9327–9336）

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

另有 5 个挂在 `window` 上的自定义事件，供独立脚本之间联动（不经过事件总线）：

| 事件名 | 派发处 | `detail` | 监听方 |
|---|---|---|---|
| `leftdrawer:change` | 29377 | `{ open, by }` | 中置 16304、右 Dock 20886（抽屉在前时收起、之后恢复） |
| `leftdrawer:edge` | 29231 | `{ edge }` | 通知族 27233（卡片栈跟着抽屉右缘避让量重排） |
| `sidedrawer:tab` | 16439 | `{ tab }` | 无（留给外部使用） |
| `zstack:raise` | 28019 | 组名 | 中置 16305、右 Dock 20887 |
| `docktodos:change` | 28791、29189 | — | 左岛月历（同一份待办数据） |

### 4.4 合岛组合（`MERGE_PARTICIPANTS`，9320–9325）

| 组合键 | 参与者 | 融合岛节点 |
|---|---|---|
| `left+proxy` | `center-left`、`center-proxy` | `#fusedIsland` |
| `proxy+terminal` | `center-proxy`、`terminal` | `#midFusedIsland` |
| `terminal+right` | `terminal`、`right` | `#rightFusedIsland` |
| `term+left` | `terminal`、`center-left` | `#termLeftFusedIsland` |

### 4.5 全局快捷键总表

| 按键 | 动作 | 处理位置 | 归属 |
|---|---|---|---|
| `Alt+Space` | 未融合：左岛开 / 关；已融合：融合岛展开 / 收起 | 19488–19497 | 2 / 3 |
| `Alt+V` | 抽屉切到粘贴板页（再按关闭） | 19499–19503 | 9 |
| `Alt+W` | 抽屉切到工作栏页 | 19505–19509 | 9 |
| `Alt+P` | 代理岛开 / 关，打开并停稳后自动"全部测速"（18772–18780） | 19511–19520 | 3 |
| `Alt+A` / `Alt+I` / `Alt+T` | 右 Dock 打开控制中心 / 输入法 / 托盘 | 23776–23782 | 5 |
| `Alt+N` | 侧抽屉邮件页开 / 关（由 `right-dock.js` 的键盘处理接收，经 `setActivePanel('mail')` 转给 `toggleMailInDrawer()`，20921）；演示台也把它列在"抽屉"组（8790） | 23779 | 9 |
| `` Alt+` `` | 新开一个桌面终端窗口（原生端改为启动终端程序，见 §4.11.4） | 26803–26807 | 4 |
| `Alt+Shift+~` | 按当前融合态展开 / 收起：代理+终端 → 终端+左岛 → 终端+右 Dock → 终端岛本身 | 26795–26801 | 4 / 6 |
| `Alt+S` | Everything 搜索开 / 关 | 28671 | 10 |
| `Alt+D` | 侧抽屉开 / 关 | 29447 | 9 |
| `Alt+1` / `Alt+2` | 演示：依次触发系统胶囊 / 通知卡片（捕获阶段，输入框内也生效，长按只触发一次） | 23703–23716 | 11 |
| `Esc` | 关闭最上层：抽屉和搜索自查 `isTop`，各岛自己处理；中置先收融合展开再收 openMode（19480–19486）；终端按 dock → mid → term-left → right 顺序收起（26789–26794） | 28103 起、19480、26789 | 8 / 各轮 |
| `ContextMenu` / `Shift+F10` | 任务栏项打开右键菜单；`Esc` 关闭菜单 | 30052–30501 内 | 1 |
| `Ctrl+L` | 终端窗口清屏（原生端由终端程序自己处理） | 25081 | 4 |
| `Ctrl+C` / `Ctrl+V`（不含 Alt） | 终端窗口复制 / 粘贴（原生端由终端程序自己处理） | 24980、24988 | 4 |
| `F5`、`Ctrl+R`、`Ctrl+F/P/=/+/-/0` | 原生运行时下拦截浏览器默认行为 | 12347–12353 | 底座 |

**"抬起而不是关闭"规则**（ZStack，28072–28120）：某组件已打开但被压在下面时，再按它的快捷键会把它抬到最上层，不会关掉它（捕获阶段拦截，`preventDefault` + `stopImmediatePropagation`，28113–28117）；只有它已经在最上层时，按键才执行原本的开 / 关。若按键只是切换了已打开组件显示的内容（例如换抽屉页签），下一拍也把它抬起（28119）。

> `[迁移补充建议]` 原型的 `keyTarget` 在 28098–28099 仍按旧逻辑判断 `Alt+N`：查 `#rightDockShell` 是否展开且 `data-mode === 'mail'`。邮件已搬进侧抽屉，这个条件永远不成立，所以 `Alt+N` 的"抬起而不是关闭"实际失效。原生实现应改为查 `drawer` 组是否打开且当前页签为 `mail`（同 `Alt+V` / `Alt+W` 的写法，28094–28095）。Round 8、9 都要写明。

### 4.6 层叠顺序（ZStack，27980–28026）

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

"谁在最上层"的判定 `isTop(g)`（28022–28026）从高到低找第一个**已打开**的组，并**跳过 `notify` 组**：通知卡片浮在最上面时，`Esc` 仍然关闭它下面的活动面板，不会被通知挡住。没有任何组打开时 `isTop` 返回 `true`。

规则：最近一次被打开或被触碰的组移到最高槽位（`raise`，28011）。槽位值固定为 `[44, 48, 51, 52, 54, 56, 57]`，组只在槽位之间换序，不产生新数值；判定"打开"的依据是 `expanded` / `is-open` 类名变化（`MutationObserver`，28036）。`root.dataset.zTop` 记录当前最上层组名。全部静态 `z-index` 见 `01` §7。

### 4.7 屏幕空间占用与避让

| 区域 | 占用者 | 关键数值 / 行号 |
|---|---|---|
| 顶部岛行 | 中置锚点、终端岛、右 Dock | `TOP_Y 14`、`PILL_HEIGHT 40`（9177、9180）；右锚点 `top 14px; right 16px`（331–339） |
| 右缘竖排 | 右 Dock 竖排模式 | `RIGHT_VERTICAL_W 46`、`DOCK_RIGHT_EDGE 17`、同轴 `vw - 37px`（9218–9225） |
| 中置让位 | 中置为右侧预留宽度 | `getRightReserveWidth()` = 竖排 46，否则 `max(262, 实测收起宽度 \|\| 266)`，再 +28（10428–10434） |
| 左缘 / 左上 / 底部 | 任务栏 | `#tbRoot[data-mode]`；`window.DockTaskbar.bottomReserve()` 返回底部模式下 `edge + cross + 6` = 80，其余模式 12（30487） |
| 任务栏左上角模式 → 顶行岛 | 终端岛及右侧组让开任务栏 | 任务栏经 `topology.updateLiveBounds` 发布 `barRightX`（实时）/ `barRestRightX`（静止），静止值变化时发 `dock:layout`（30185–30195）；终端槽位读 `barRestRightX`（24414），右侧组物理读 `barRightX`，靠右时左边界 `max(12, barRightX + 12)`（25121–25123、25301–25303） |
| 任务栏底部模式 → 侧抽屉 | 抽屉底边抬高 | 根变量 `--ld-bar-bottom` = 78px（其余模式 0px，30181）；抽屉 `--ld-bottom: calc(var(--ld-bar-bottom, 46px) + var(--ld-gap))`，`--ld-gap: 0.7vw`（4692–4694） |
| 任务栏底部模式 → 桌面终端窗口 | 窗口底边避让 | `getBottomSafePad()`：浏览器下 `DockTaskbar.bottomReserve() ?? 48`；**原生运行时固定 12**（24372–24375）。原生端桌面终端改为真实终端（§4.11.4），窗口位置由 Niri 管理，任务栏让位走 §4.11.3 的独占区，这一条不移植 |
| 任务栏底部模式 → 演示台 | 演示台上移 | `#desktopRoot.tb-at-bottom #demoCard` 平移 `0 -36px`；同时靠右且抽屉打开（`#demoCard.beside-drawer`）时平移 `-66px -36px`（4677–4678） |
| 右缘抽屉 | 侧抽屉 | 通知卡片栈右边距取 `max(16, vw - 抽屉左缘 + ldEdge + 12)`（27180–27185） |
| 右 Dock 展开时 | 通知卡片栈让开 | 面板底边 > 60 时，右边距取 `rEdge + targetW + 12`（27186–27199） |
| 侧抽屉打开且在最前 | 右 Dock 面板、靠右的中置面板先收起，抽屉关闭后恢复 | `tuckPanel` / `untuckPanel`（20869–20881）、`tuckOpenMode` / `untuckOpenMode`（16284–16299）；期间用户主动打开了别的面板就不恢复 |
| 竖排右 Dock | 通知卡片栈让开 | 右边距至少 `14 + 46 + 12`（27202） |
| 胶囊通道 | 系统胶囊 | 无卡片时在右岛下方顶槽；有卡片时紧贴卡片栈下方 8px；遇到岛、面板、终端窗口或屏幕底部就继续下移，仍放不下才左移（27236–27248）。原生端终端是普通 Niri 窗口，位于岛所在的 layer surface 下层，不再参与避让（§4.11.4） |
| 演示台开启 | 浏览器演示专用 | `--demo-reserve: 144px`，`#ntToast` 的 `bottom` 改为 196px（4444–4445） |
| 点击外部收起 | 白名单内的点击不收起已展开的岛 | 11684、11707：`#demoCard`、`#unifiedHudIsland`、`#trayMenu`、`#leftDrawer`、`#evSearch`、`#evPreview`、`#terminalWindowsLayer`、`#clipPopover`。**不含** `#tbRoot`、`#tbMenu`、`#ntDeck`、`#ntToast`，点它们会收起已展开的岛；`[迁移补充建议]` 任务栏和它的菜单在原生端加入白名单（`round-01-taskbar.md` §4.8 第 3 条）；通知族由 Round 8 写明 |

### 4.8 全局句柄（`window.*`）

| 句柄 | 行号 | 提供方 |
|---|---|---|
| `UnifiedHost` | 27076 | 宿主运行时 |
| `DockBridge` | 27077 | 原生桥 |
| `MediaService` | 27078 | 媒体服务 |
| `CenterIslandAPI` / `RightDockAPI` / `TerminalIslandAPI` | 27079–27081 | 三大模块 |
| `hbAnimate` / `hbCancel` / `hbBusyOn` / `hbFinish` / `hbRegister` / `hbKick` / `hbProgress` / `hbTimeFor` | 9958–9967 | 心跳 |
| `springD` / `springT` / `__motion` | 9691、9692、9687 | 当前弹簧预设 |
| `__hbFallbacks` | 9858 | 回退到 WAAPI 的补间记录（调试用） |
| `__hud` | 11477 | HUD |
| `__obsidianPerf` | 12604 | 性能计数 |
| `__liquid` | 14481 | 液态连接 |
| `__centerTask` | 16134 | 任务岛几何 |
| `SideDrawerTabs` | 16442 | 抽屉页签 |
| `__trayMenu` | 23251 | 托盘菜单 |
| `PillLane` / `PreviewColumn` / `Notify` | 27320、27471、27759 | 通知族 |
| `SysFX` | 27968 | 系统反馈胶囊 |
| `ZStack` | 28136 | 层叠顺序 |
| `EverythingSearch` | 28703 | 搜索 |
| `DockTodos` | 29182 | 待办 |
| `LeftDrawerAPI` | 29477 | 侧抽屉 |
| `TaskActivity` / `LiveActivity` | 29986、30013 | 任务岛 |
| `DockTaskbar` | 30484 | 任务栏 |

### 4.9 原生桥契约（`services/bridge.js` 12097–12649）

运行时检测：`html[data-runtime="tauri"]` 时启用原生分支（`applyPlatformMeta` 12211）。原型里所有原生调用都走 `invoke(cmd, args)`（12161），订阅走 `listen(event, handler)`（12179）。原生端的接口层（§1.4）沿用这份命令和事件清单。

#### 4.9.0 窗口与输入

| 命令 | 行号 | 触发时机 | Niri 落地 |
|---|---|---|---|
| `window_sync_hit_rects` | 12301 | `syncHitRects` 签名变化时；运动中冻结，静止或紧急浮层（HUD、导入确认、剪贴板弹层、boot、ready）时立即发送（11885–11914） | `PanelWindow` 的 `mask`（一个 `Region`，对应协议里的 `set_input_region`），区域 = 各组件矩形并集；**原型只采集了部分组件**，缺口见 §4.9.1 |
| `window_set_expanded` | 12275 | 任一岛展开，或导入确认 / 剪贴板弹层显示 | 键盘交互按"打开方式"分两类，见 §4.11.1；不能简单地"展开 = `OnDemand`" |
| `window_set_focusable` | 12254、12516、12526、12596 | 点到输入框或终端窗口时取焦；收起时可恢复上一个焦点 | 同上；收起后把键盘交互切回 `None`，焦点由 Niri 还给原窗口 |
| `window_set_dock_right` | 12291 | 中置拓扑的 `dockRight` 变化 | 仅影响岛内布局，surface 不变 |
| `window_set_drag_lock` | 12313 | 拖拽锁定变化 | `[迁移补充建议]` **原生端不需要**：Wayland 按下鼠标键后有隐式指针抓取，松开前指针事件一直发给按下时所在的 surface，即使移出输入区。临时把输入区扩成整块 surface 反而有"松手事件丢失后整屏点不穿"的风险 |
| `window_set_peek` | 12397 | 边缘隐藏状态 | 屏幕边缘热区：保留一条细输入区 `[迁移补充建议]` |
| `window_ready` | 12611 | 前端就绪 | 进程内初始化完成信号 |

#### 4.9.1 HitRect 覆盖缺口

`collectHitRects()`（11839–11871）只汇总已注册的提供者，再加上显示中的 HUD（11861–11869，`id: 'hud'`）。原型只注册了三个提供者：

| 提供者 | 行号 | 上报的矩形 |
|---|---|---|
| `center` | 19789–19824 | 左岛、代理岛、融合岛的实时外框（展开中时按目标尺寸补一个顶行矩形）；显示中的导入确认 `liveTransientRects.importConfirm`（19045）、剪贴板弹层 `liveTransientRects.clipPopover`（16479、16489，高 192） |
| `right` | 23948 起 | 右 Dock 外框合并成一个矩形 `id: 'right-dock'` |
| `terminal` | 26824–26859 | 终端岛、代理+终端、终端+左岛、终端+右 Dock 四个外壳；每个未最小化且未在关闭中的桌面终端窗口 `term-win:<id>`（最大化时用 `getMaxRect()`）；原生端终端窗口是 Niri 窗口，`term-win:<id>` 不需要（§4.11.4） |

下列 6 组可点击的组件**没有任何提供者**。在原生运行时里，它们画得出来，但点不到，点击会穿透到下面的窗口：

| 组件 | 节点 / 行号 | 归属 |
|---|---|---|
| 任务栏 | `#tbRoot`、`#tbMenu`、`#tbTip`（8973–8979） | 1 |
| 任务岛 | `#taskIsland`、`#taskFusedIsland`（7449–7476） | 7 |
| 通知族 | `#ntDeck` 9000、`#ntToast` 9001、系统胶囊通道（`window.PillLane` 27320、`window.SysFX` 27968） | 8 |
| 侧抽屉 | `#leftDrawer`、`#leftDrawerHotzone`（8810–8906）；原生运行时被 4955–4956 直接隐藏 | 9 |
| 搜索与预览 | `#evSearch`、`#evPreview`（8912–8946） | 10 |
| 托盘菜单 | `#trayMenu`（23159 动态创建） | 5 |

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

12402–12483，13000：`native:cursor-left`、`native:outside-pointerdown`、`native:hotkey`、`native:term-exit`、`native:clip-added`、`native:file-drag-over`、`native:file-drag-leave`、`native:file-drop`、`native:proxy-traffic`、`native:audio-changed`、`native:power-display-changed`、`native:network-changed`、`native:ime-changed`、`native:peek-hotzone`、`native:peek-state`、`native:media-changed`、`tray:toggle-dock-right`、`tray:set-spring`。

`native:outside-pointerdown` 依赖 Tauri 的全局鼠标钩子，Wayland 下没有对应物，替代做法见 §4.11.2。

#### 4.9.4 原生快捷键动作（`qs ipc call island dispatch <action>`）

原型的链路：原生端发 `native:hotkey`（字符串动作名，12416–12420）→ `H.dispatchHotkeyAction(action)`（11626–11630：先 `wakeIdle()`，再在总线上发 `native:hotkey`）→ 各模块各自监听。Niri 落地时，`binds` 里写 `spawn "qs" "ipc" "call" "island" "dispatch" "<action>"`，由外壳里 `target: "island"` 的 `IpcHandler` 接收，其中的 `dispatch(action: string): void` 再按动作名分发，不需要另写命令行程序。

| 动作名 | 对应页面按键 | 原型处理 | 行号 | 归属 |
|---|---|---|---|---|
| `leftIsland` | `Alt+Space` | 已融合：`setFusionExpanded(!fusionExpanded)`；未融合：`setOpenMode` 在 `'none'` ↔ `'left'` 间切换 | 19770–19772 | 2 / 3 |
| `clipboard` | `Alt+V` | `toggleDrawerTab('clipboard', true)`（打开并聚焦搜索框） | 19773–19774 | 9 |
| `shelf` | `Alt+W` | `toggleDrawerTab('shelf')` | 19775–19776 | 9 |
| `proxy` | `Alt+P` | 代理已打开则 `setOpenMode('none')`；否则 `setOpenMode('proxy')`，面板停稳后再点 `#btnPingAll`（18772–18780） | 19777–19784 | 3 |
| `controlCenter` | `Alt+A` | `setActivePanel` 在 `'control'` ↔ `null` 间切换 | 23983 | 5 |
| `notifications` | `Alt+N` | `toggleMailInDrawer()` | 23984 | 9 |
| `ime` | `Alt+I` | `setActivePanel` 在 `'ime'` ↔ `null` 间切换 | 23985 | 5 |
| `tray` | `Alt+T` | `setActivePanel` 在 `'tray'` ↔ `null` 间切换 | 23986 | 5 |
| `terminal` | `` Alt+` `` | `spawnTerminalWindow()`，每按一次新开一个桌面终端窗口；原生端改为启动终端程序（§4.11.4） | 26861–26865 | 4 |

原型**没有**原生动作、只有页面按键的三项，`[迁移补充建议]` 原生端补上：

| 建议动作名 | 对应页面按键 | 页面处理 | 归属 |
|---|---|---|---|
| `search` | `Alt+S` | Everything 搜索开 / 关（28671） | 10 |
| `drawer` | `Alt+D` | 侧抽屉开 / 关（29447） | 9 |
| `terminalDock` | `Alt+Shift+~` | 按当前融合态展开 / 收起终端（26795–26801）；展开后输入行直接拿到键盘 | 4 / 6 |

原型里完全没有、各轮新增的动作 `[迁移补充建议]`：

| 动作名 | 作用 | 归属 |
|---|---|---|
| `taskbarLeft`、`taskbarTopLeft`、`taskbarBottom` | 换任务栏位置 | 1 |
| `volumeUp`、`volumeDown`、`volumeMute`、`micMute`、`brightnessUp`、`brightnessDown` | 键盘上的音量、亮度键 | 5 |
| `settings` | 设置面板开 / 关 | 11 |

另有两个独立的 `target`：`tasks`（脚本向任务岛报进度，`round-07-live-activity.md` §5.2）、`dev`（开发时模拟事件，`round-11-desktop-stage.md` §5.7）。

`[迁移补充建议]` 原型里 `clipboard`、`shelf`、`notifications` 三个动作都打开侧抽屉，而原生运行时的 4955–4956 把 `#leftDrawer` 设为 `display: none`。也就是说，原型在原生模式下按这三个键没有可见效果。原生端以"抽屉可用"为准，不继承这条隐藏规则。

由 `qs ipc call` 发来的动作同样受 §4.5 的"抬起而不是关闭"规则约束：岛进程收到动作后先查 ZStack，目标组已打开但不在最上层时只抬起，不切换。

### 4.10 Quickshell + Niri 底座映射（各轮第 5 章以此为基础）

文中的"岛进程"指 Quickshell 外壳进程。

| 原型能力 | Quickshell + Niri 对应 | 备注 |
|---|---|---|
| 单页 HTML + 单 rAF 心跳 | 一个 Quickshell 外壳，用 Qt Quick 的 `FrameAnimation` 逐帧推进同一组弹簧，全部静止时停掉 | 弹簧公式见 `01` §6，可逐行移植成 QML 里的 JavaScript |
| `#desktopRoot` 全屏画布 | 每个输出一个透明 `PanelWindow`（用 `Variants` 按 `Quickshell.screens` 生成；`WlrLayershell.layer` 为 Top），锚定四边，`exclusionMode: ExclusionMode.Ignore`（覆盖整块输出，不被其他面板的独占区挤开） | 壁纸属于 Niri / 背景程序，不在岛进程里绘制（Round 11 详述）；独占区另行处理，见 §4.11.3 |
| HitRect → `window_sync_hit_rects` | `PanelWindow` 的 `mask`（`Region`，由各组件的矩形合并） | 静止时同步、运动中冻结的策略保持不变；补齐 §4.9.1 的 6 组缺口 |
| `window_set_expanded` / `window_set_focusable` | `WlrLayershell.keyboardFocus`（`None` / `OnDemand` / `Exclusive`） | 取值规则见 §4.11.1 |
| 键盘快捷键（页面 `keydown`） | Niri `binds` 调用 `qs ipc call island dispatch <action>` → `IpcHandler` | 动作清单见 §4.9.4；面板内的方向键、Esc 等导航仍在岛进程内处理 |
| 点击外部收起（11684、11707 + `native:outside-pointerdown`） | `wl_keyboard.leave` 或临时整块输入区 | 见 §4.11.2 |
| `native:*` 推送 | Quickshell 自带的服务模块：媒体 `Mpris`、音频 `Pipewire`、电池和电源档位 `UPower`、通知 `NotificationServer`、托盘 `SystemTray`、蓝牙 `Bluetooth`、网络 `Networking`（基于 NetworkManager）；代理流量来自 Clash API 的长连接 | 自带模块没有的（亮度、夜灯、输入法等）用 `Process` 调用现成命令行工具；各轮第 5 章逐项列出 |
| 任务栏窗口列表、聚焦、关闭 | `$NIRI_SOCKET` 逐行 JSON：请求 `Windows`、`Action`，订阅 `EventStream` | 用 `Socket` 或 `niri msg --json`（§1.4），事件流一开始就给出完整状态，之后只推变化。Quickshell 的 `ToplevelManager` 也能列窗口，但拿不到 Niri 的工作区信息 `[迁移补充建议]` |
| `localStorage` | `~/.config/<应用名>/state.json`，用 `FileView` + `JsonAdapter` 读写 `[迁移补充建议]` | 键名与取舍见 §4.12 |
| `prefers-reduced-motion` | GSettings `org.gnome.desktop.interface enable-animations` `[迁移补充建议]` | 用 `Process` 运行 `gsettings get` / `gsettings monitor`；Niri 会话下也能读到这个键，前提是装了 gsettings-desktop-schemas |
| `backdrop-filter: blur()` | 岛进程自身拿不到背后像素；用不透明或半透明纯色材质代替，或交给合成器做模糊：Quickshell 的 `BackgroundEffect.blurRegion`，需要合成器支持 `ext-background-effect-v1`（Niri 26.04 起支持）`[迁移补充建议]` | 奶白材质本来就"基本不透明、极轻模糊"，最容易落地（`01` §1） |

### 4.11 Wayland 协议限制与待拍板事项

原型按"浏览器 / Tauri 窗口"写成，下面几处照搬到 Wayland layer-shell 会失效。各轮第 5 章引用本节，不再各写一遍。

#### 4.11.1 键盘交互（`keyboard_interactivity`）

`OnDemand` 的 layer surface **只有被点击后**才拿到键盘焦点。用快捷键（`qs ipc call`）唤出的面板（例如 `Alt+S` 搜索、`Alt+V` 粘贴板会聚焦搜索框）如果设成 `OnDemand`，打开后键盘输入仍然留在原来的窗口里，用户必须先点一下面板才能打字。

| 状态 | 取值 |
|---|---|
| 全部收起，没有面板打开 | `None`（键盘不经过岛） |
| 由快捷键唤出的面板，或打开后需要立即接收键盘的面板（搜索、带搜索框的抽屉页、带方向键导航的面板） | `Exclusive`，面板关闭时切回 `None` |
| 由鼠标点开的展开态 | `OnDemand` |

同一块 surface 上同时有多个面板时，取其中要求最高的一档（`Exclusive` > `OnDemand` > `None`）。

#### 4.11.2 点击外部收起

原型有两条路：页面内的 `pointerdown` 监听（11675 起，白名单判断在 11684）和 `click` 监听（11698 起，白名单判断在 11707），见 §4.7，以及 Tauri 全局钩子推送的 `native:outside-pointerdown`。Wayland 不给普通客户端全局指针钩子，点到输入区以外的地方，岛进程收不到任何事件。

`[迁移补充建议]` 按 §4.11.1 的两类分别处理：

| 面板类型 | 做法 | 代价 |
|---|---|---|
| `OnDemand`（鼠标点开） | 监听 `wl_keyboard.leave`：用户点到别的窗口时 Niri 把键盘焦点移走，岛收到 `leave` 即收起 | 只对已拿到键盘焦点的 surface 有效 |
| `Exclusive`（快捷键唤出） | 打开期间把输入区临时扩成整块 surface，透明区域就是"点击外部"的捕获层；点到岛外即收起，这一次点击被吞掉、不传给下面的窗口 | 收起面板的那一下点击不会落到下面的窗口；`Exclusive` 期间 Niri 不会把焦点移走，所以 `leave` 这条路走不通 |

#### 4.11.3 独占区（`exclusive_zone`）

按 wlr-layer-shell 协议，锚定四边的 surface 设正的 `exclusive_zone` 会被当作 0 处理，所以不能靠全屏岛画布给窗口留空间。`[迁移补充建议]` **已定稿（`round-01-taskbar.md` §5.4）**：采用下表第一种的变体。任务栏仍画在全屏画布里（切换位置时要横穿屏幕），另开一个看不见的单边 `PanelWindow` 只负责占位：左侧 66，底部 74，左上角不占位。当时比较过的两种方案：

| 方案 | 做法 | 适用 |
|---|---|---|
| 任务栏独立成一个单边 `PanelWindow` | 左侧模式锚定左边，底部模式锚定下边，各自设 `exclusiveZone`（Quickshell 要求锚定 1 条或 3 条边才生效）；左上角模式与顶行岛同一行，不设独占区 | 切换任务栏位置时独占区跟着变，不用改 Niri 配置 |
| Niri 配置 `layout { struts { … } }` | 在 Niri 配置里给窗口布局留出边距 | 值是静态的；切换任务栏位置要改配置文件，靠 Niri 的配置热加载生效 |

原型数值：底部模式下任务栏占用 `edge 12 + cross 62 = 74`，桌面终端窗口另加 6 的间隙（`bottomReserve()` = 80，30487；原生端终端是 Niri 窗口，这 6 的间隙不移植，见 §4.11.4）；左侧模式的几何常量见 `M.left`（30092：`T 34`、`g 8`、`pad 10`、`D 12`、`cross 54`、`edge 12`）。顶行岛（`TOP_Y 14` + `PILL_HEIGHT 40`）是否也要求窗口让出顶部，原型没有定义；建议让出 54，见 `round-11-desktop-stage.md` §5.4，由用户在实机上定。

#### 4.11.4 桌面终端窗口的形态（已定：改用真实终端）

原型的桌面终端窗口画在岛画布里（`#terminalWindowsLayer`，z 48），由岛进程自己做拖动、缩放、最大化，并通过 `term_spawn` / `term_write` 连接 PTY。搬到 Niri 时考虑过两条路：

| 方案 | 效果 | 代价 |
|---|---|---|
| A. 保留在岛进程内 | 外观、开合动效与原型完全一致 | 不进 Niri 的平铺布局，不能用 Niri 的窗口快捷键；岛进程要自己实现终端渲染、选区、滚动；长时间打字时 surface 必须持有键盘 |
| **B. 改为真实终端，由 Niri 管理（已选）** | 进平铺布局，原生体验 | 原型的开窗动效、窗口外观、"岛 ↔ 窗口"的联动要重新设计 |

**决定**（2026-12-09，用户确认）：采用 B。终端岛和三种融合岛照常移植；终端窗口本身交给真实终端程序和 Niri。

**2026-12-25 更新**：终端岛改成在岛里直接跑命令，窗口只在三种时候出现：全屏程序、拽出来、`` Alt+` ``。下表里"指令库运行按钮"改为在岛里跑（`round-04-terminal.md` §5.2），"窗口数、活跃数、活动圆点"不再显示，合岛长条改写最近的结果；窗口列表移到终端岛底部一行。其余几行仍然有效。

| 原型行为 | 行号 | 原生落地 |
|---|---|---|
| `` Alt+` `` / 原生动作 `terminal`：新开一个桌面终端窗口 | 26803–26807、26861–26865 | 启动终端程序。`[迁移补充建议]` 默认 kitty（原型任务栏的演示应用里就是 Kitty 终端，30071），在配置里可改为 foot / alacritty |
| 指令库"运行"按钮：带着这条命令新开一个窗口，命令执行完后窗口留在交互 shell | 26521–26526（`spawnTerminalWindow(cmd)`）、25055、25107 | 启动终端程序并执行 `sh -c '<命令>; exec "$SHELL"'`，效果同原型：先跑命令，再停在可交互的 shell 里 |
| 终端岛与三张融合卡上的窗口数：`N 窗`、`可见/总数 活跃`、有可见窗口时的活动圆点、`N 窗 · pts/M` | 24468–24486（`syncTerminalCountersUI`，至 24509 结束） | 从 `$NIRI_SOCKET` 的窗口列表与事件流统计 `app_id` 等于所配终端的窗口。`[迁移补充建议]` Niri 没有"最小化"，"可见"改为"在当前活动工作区上"；`pts/M` 拿不到，胶囊副标题只显示 `N 窗` |
| 终端岛展开后的窗口列表：每个窗口一个小标签（`pts/N (桌面)` 或 `(已最小化)`；聚焦中天蓝、其余翠绿、最小化灰），点标签聚焦、点 `×` 关闭；"全部关闭"按钮仅在有窗口时显示；融合条摘要 `>_ zsh · 可见/总数 活跃窗口` | 24487–24509、26452–26463 | 标签改用 Niri 窗口列表：显示窗口标题（取代 `pts/N`），聚焦中的窗口用天蓝，其余翠绿；点标签发 Niri 的聚焦窗口动作，点 `×` 与"全部关闭"发关闭窗口动作；"全部关闭"后照原型弹提示"已关闭全部桌面终端窗口"（26455）。`[迁移补充建议]` 没有最小化，灰色"已最小化"一档不再出现 |
| 窗口关闭通知 `native:term-exit` | 26867 | Niri 事件流的窗口关闭事件 |
| 窗口的开合弹簧（`w.animSpring`，`speed: 1.08`，24822；最小化后再聚焦时重新弹出，24584） | 24822、24584 | Niri 自己的窗口动画（配置里的 `animations { window-open { … } window-close { … } }`）。`[迁移补充建议]` Round 4 第 5 章把原型开窗弹簧换算成 Niri 的弹簧参数（阻尼比 = 阻尼 / (2√刚度)），在实机对比后定稿 |
| 窗口外观：Linux 标题栏、奶白下的终端配色 | 5678–5721、5137–5161 | 不画标题栏；把终端配色写成 kitty 的配色文件，跟随当前材质 |

原生端**不再需要**的部分：`#terminalWindowsLayer` 与多实例窗口引擎（24512–25115）、ZStack 的 `termwin` 组、HitRect 的 `term-win:<id>`、`term_spawn` / `term_write`、窗口内的 `Ctrl+L` / `Ctrl+C` / `Ctrl+V` 处理、`getBottomSafePad()` 与 `clampFloatingRect()`（窗口位置交给 Niri，任务栏让位走 §4.11.3 的独占区）。

#### 4.11.5 剪贴板、拖入与拖出

| 能力 | 原型 | Wayland 限制 | `[迁移补充建议]` |
|---|---|---|---|
| 剪贴板历史（后台监听） | `native:clip-added`（19688） | 普通客户端只有在拿到键盘焦点时才能读剪贴板，`Quickshell.clipboardText` 同样受此限制 | 交给外部工具在后台监听（`wl-paste --watch` 或 cliphist），岛用 `Process` 读取结果；它们依赖的 `ext-data-control-v1` / `zwlr_data_control_manager_v1` 在 Niri 源码里都有实现，Round 9 开工前在实机确认 |
| 文件拖入左岛 / 工作栏 | `native:file-drag-over` / `-leave` / `file-drop`（19701–19731） | 需要 layer surface 作为 `wl_data_device` 的放置目标 | 用 Qt Quick 的 `DropArea` 接收；Round 9 开工前在实机确认 `PanelWindow` 能收到外部拖入的文件 |
| 从工作栏拖出文件 | `shelf_start_native_drag` | 需要应用自己发起拖拽 | 用 Qt Quick 的 `Drag`（`dragType: Drag.Automatic`，`mimeData` 里放 `text/uri-list`）；从 layer surface 发起是否可行，Round 9 开工前在实机确认，做不到时退回"复制路径 / 在文件管理器中显示" |
| 指针移出后仍跟手 | `window_set_drag_lock` | 隐式指针抓取已经保证 | 不实现，见 §4.9.0 |

### 4.12 持久化键（`localStorage`）

原型共 7 个键。`[迁移补充建议]` 原生端统一写入 `~/.config/<应用名>/state.json`，按表中"原生取舍"处理。

| 键 | 行号 | 内容 | 缺省 / 校验 | 归属 | 原生取舍 |
|---|---|---|---|---|---|
| `dock.taskbar.v1` | 30067；读 30082；写 30088 | JSON `{ mode, order, pinned }` | `mode` 缺省 `'left'`，不在 `left` / `topleft` / `bottom` 内时回落 `'left'`；`order` 去掉未知应用并补齐新应用；`pinned` 缺省 `firefox, kitty, files, code, obsidian, settings` | 1 | 保留 `mode`；`order`、`pinned` 改存 `.desktop` 文件 ID |
| `dockDemo.leftDrawerTab` | 写 16438；读 18317 | 字符串，抽屉当前页签 | 缺省 `'mail'` | 9 | 保留 |
| `dockDemo.leftDrawerWidth` | 29265；写 29333；读 29336 | JSON `{ ratio, text }`，抽屉宽度占屏宽的比例 | `ratio` 在 1/8 – 1/2 之间且 `text` 为字符串才采用 | 9 | 保留 |
| `dockDemo.todos.v1` | 28712；读 28736；写 28767 | JSON 数组，每项 `{ id, text, due, date, time?, flag?, steps?, done, doneAt?, at }`；`due` ∈ `none` / `today` / `tomorrow` / `week`，`date` 为 `YYYY-MM-DD`，`time` 为 `HH:MM`，`steps` 为 `{ id, text, done }` 数组 | 不是数组时写入 10 条演示待办（28747–28756）；旧数据没有 `date` 时按 `due` 推算（28759） | 9 | 保留数据结构，去掉演示种子 |
| `dockDemo.todos.v1.rich` | 读 28760；写 28766 | `'1'`：演示待办已补过步骤 / 时间等新字段 | 缺省时给没改过的演示条目补一次 | 9 | 只服务演示数据，丢弃 |
| `dock.glowOff` | 30028；读 30030；写 30045 | JSON 对象，键为光晕开关名（`#demoCard .glow-btn` 的 `data-glow`），值为 `true` 表示关闭；对应根节点类名 `no-glow-<键>` | 缺省 `{}`（全部开启） | 11 | 保留，改由设置项控制（见 `01` §10） |
| `dockDemo.demoCardCollapsed` | 27091；读 27098；写 27099 | `'1'` / `'0'` | 缺省展开 | 11 | 演示台不进原生端，丢弃 |

---

## 5. 变更记录

| 日期 | 变更 |
|---|---|
| 2026-12-09 | 首版：路线图 0–11、代码地图、跨模块契约、原生桥清单、平台底座映射（基准 `main@c2866d8`） |
| 2026-12-09 | 按评审修订：§3.6 补底座表与遗漏区间（`setDockRight`、代理按钮绑定、1500ms 采样循环、中置 `showHud`、Round 9 耦合区、Round 14 各分段、591–686 散件），修正 ±1 行边界；Round 1 补任务栏对外写出 / 读取契约；`Alt+N` 改归 Round 9，补 ZStack `isTop` 跳过 `notify` 与 `keyTarget` 失效说明；新增 §4.9.1 HitRect 缺口、§4.9.4 `islandctl` 动作清单、§4.11 Wayland 限制与待拍板事项、§4.12 持久化键 |
| 2026-12-09 | 用户确认桌面终端窗口改用真实终端（§4.11.4）：同步更新路线图 Round 4、§3.6、§4.5、§4.6、§4.7、§4.9、§4.11.1 |
| 2026-12-22 | **路线改为先用纯 Quickshell**（用户 2026-12-10 决定），取代 Rust + iced：重写 §1.4，新增接口层约定，同步更新 §4.9、§4.10、§4.11、§4.12；合成器由"已确认 Niri"改为"首选 Niri，未最终确定"。Quickshell 的写法按 0.3.2 官方文档核对，尚未在实机上试过。|
| 2026-12-22 | **解封并对齐到 `main@a0054c7`**（30,503 行）：全部行号由 `c2866d8` 换算到这一版；补入 Round 58–61 的改动（奶白配色收尾、右胶囊未读提示与贴合宽度、抽屉打开时面板先收起再恢复、代理单圆点与停稳后测速、月历选中块、邮件展开、待办分组 / 步骤 / 时间识别、抽屉停放）；§4.3 补 `window` 自定义事件，§4.12 补待办新字段。开始编写各模块落地说明 |
| 2026-12-22 | **Round 1 完成**：新增 `round-01-taskbar.md`（六章，含启动提示词）；§4.11.3 的让位方案定稿；§4.7 定下任务栏在原生端加入"点击外部收起"的白名单；§3.6 更正 6202–6207 为已失效的旧底栏样式 |
| 2026-12-22 | **Round 2–11 全部完成**：新增 `round-02` … `round-11` 十份说明（六章，含启动提示词），行号逐条核对过；新增 §2.1 待选问题汇总、§4.9.4 新增动作表；更正 §2 里 Round 2、Round 11 的范围和 §3.6 里已停用的滚轮切换。全部内容都**没有在 Ubuntu 实机上试过** |
| 2026-12-22 | **原型修掉 7 处毛病**（Round 1 / 7 / 8 / 9 / 11 缺口表里的 7 条），文档行号仍以 `a0054c7` 为准，不随这次改动移动 |
| 2026-12-22 | **补入原型后来换掉的动画**：Round 2 / 5 / 7 / 9 的相关条目改写，行号列标"新"；粒子消散画布不再移植；四份启动提示词各加一句，说明这些条目以表格为准 |
| 2026-12-23 | **补入原型又换掉的样子和动画**：Round 7 的外观、配色、进出、验收清单和启动提示词改写；Round 6 新增 §3.6.1 侧边连接；`01` 新增 §1.0 统一底色；Round 1 / 2 / 8 / 9 / 11 的相关条目改写。行号基准仍是 `a0054c7`，新条目标"新" |
| 2026-12-25 | **Round 4 整套重写**：终端岛改成能直接打字的命令行，结果留在岛里；候选、补全、重复命令、长命令、跑很久的命令的动效写全；新增"怎么在岛里跑一条命令""容易出错的八件事""岛和窗口之间"三节，运行用的小脚本在 Ubuntu 26.04 的 WSL 里跑过。同步更新 Round 6 的终端主舱、Round 7 的"指令"类型、`01` §4.4、本文件 §1.4、§2、§2.1、§3.6、§4.11.4 |
| 2026-12-25 | **任务岛加右键菜单**：Round 7 新增 §4.7（五种任务、失败、完成各自的操作）、§5.6（每个操作在系统上怎么做，暂停、低速、停下在 Ubuntu 26.04 的 WSL 里试过），补入暂停的样子和动效、验收清单、启动提示词；§2.1 加两个待选问题 |
| 2026-12-26 | **右键菜单换成控制台**：不再弹出菜单，岛在自己的位置展开，每种任务一幅活画面加一排按键。Round 7 重写 §4.7，改 §1.1、§2.1、§3.5、§4.3、§5.2、§5.4、验收清单和启动提示词；§5.6 的系统做法不变 |
| 2026-12-26 | **性能与内存**：01 §9 分成五节——通用约定、一直在动的东西（每样每秒画几次、原型前后的实测数字、原生写法）、内存（图片、面板、列表的规矩和目标）、怎么量（附脚本，已在 WSL 里试过）、各模块上限登记表；11 轮的验收清单和启动提示词都加了一条。Round 7 §3.5 改进度的画法，加"画面 ↔ 细进度条"和"录屏静音"的过渡 |
| 2026-12-26 | **空壳和 goal**：新增 `round-00-shell.md`（完整的空壳：11 个空格子、格子的约定、接口层、检查工具、11 条接口试跑）和 `02-goals.md`（12 个能无人值守跑的 goal、共用规则、预装清单）；§2.1 的 34 个待选问题都有了默认做法；新增 `scripts/check-ready.sh`、`scripts/shell-cost.sh`；安装来源补上第三方源 |
| 2026-12-27 | **合岛翻面改成两张卡换位**：按下的底部条升起来打开成主舱，原来的主舱退后、变成底部条从下面出来；唱片一起走。合岛里点按时向外扩的浅蓝光圈也去掉了；点选输入法、节点、Wi-Fi、静音时，选项和文字在原处换，不再消失一下。Round 3 改 §3.5、§5.4、§5.6、验收清单和启动提示词，Round 6 改 §3.7 和验收清单，本文件改 §2.1 |
| 2026-12-27 | **合岛里按钮的手感"跟手"**（同一天又去掉，见下面"去掉跟手"那条）：一块浅底跟着指针在按钮之间跑，按下收紧、松开弹回；字和图始终不动；选中的颜色在原处换，只有分流三段和页签的白底会滑；开关前面是一个小圆点，开着实心、关着空心；没有波纹、光圈和内影。Round 6 新增 §3.8，改 §3.7、§4.5 和验收清单；Round 3 改 §3.5 |
| 2026-12-27 | **图标统一、搜索重画、让位合成一个动作**：`01` 新增 §5.4（方块、93 个图形、13 种颜色、应用表、没有自绘图标的应用怎么办），Round 1–10 的图标条目跟着改；任务完成、断网、静音的提示也是白色图形；Round 10 重写 §2、§3、§4 的外观和动效，新增 §3.3–§3.5；Round 6 §3.8 补上斜着移动和四角同宽。新增 `scripts/export-glyphs.mjs`（导出图形）；`round-00` 新增 §4.7，空壳里就做好 `IconTile`；预装清单加 `qt6-svg-plugins`、`qt6-shader-baker`；§2.1 的两个图标问题已定；`02-goals.md` 里各 goal 的验收条数对齐到现在的清单 |
| 2026-12-27 | **去掉"跟手"**：跟着指针在按钮之间滑动的浅底，用过以后觉得设计过头、反而不好看。合岛、搜索面板、任务岛控制台的按钮改成在原处变亮（奶白下是一张小白卡，和单独的岛一样），按住深一档，松开柔和地回来；搜索列表的选中底块不再滑动、变形，在原处浮出、淡去。Round 6 重写 §3.8，改 §3.7 和验收清单；Round 7 改 §2.1、§3.5、§4.7；Round 10 重写 §3.3，改 §1.2、§2.1、§3.1、§3.2、§4.3 和验收清单 |
| 2026-12-28 | **按钮不再变色，合岛补齐**：上一条里的"变亮、按住深一档"也去掉了，合岛、搜索、任务岛控制台的按钮颜色始终不变，按下去整颗缩一点再弹回；合岛长条两半都不垫底色，打开的那半边下面一条小线，切换时滑过去；合岛里的终端换成终端岛自己那条输入行，能直接打字；展开着的合岛先收拢再拆，大卡片不再一下子消失；右上角打开着的图标底下不垫东西。Round 6 重写 §2.3、§2.4 的终端部分和 §3.8，新增 §3.5.1、§3.9，改 §1.3、§2.1、§3.1、§3.7、§4.4、§4.5、§5.1、§5.5、验收清单（22 → 25 条）和启动提示词；Round 3 改 §3.5、§4.4；Round 4 改 §1.3、§2.1、§4.5、§5.1 和启动提示词；Round 5 改 §3.1；Round 7 改 §2.1、§3.5、§4.7；Round 10 改 §1.2、§3.1–§3.3、§4.3 和验收清单；`02-goals.md` 改 Goal 4、Goal 6 |
