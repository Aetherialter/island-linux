# 01 · 全局设计 Token

> **行号基准**：`dock.html` 共 30,503 行，与 `main@a0054c7` 一致（同 `00`）。
> 本文只收**全局共享**的取值：材质、色彩、字体、尺寸、圆角、阴影、弹簧、层级、焦点、性能约定。只属于某个模块的数值写在对应轮次文档里，并引用这里的变量名。
> 每个数值都标了源码行号，引用时直接写变量名（例如 `--cr-accent`、`LAYOUT_TOKENS.PILL_HEIGHT`、`SPRING_PROFILES.apple.stiffness`）。

---

## 1. 材质主题

材质由 `#desktopRoot` 上的类名决定，由 `applyGlassMode(mode)`（13677–13713）切换：

| 材质 | 类名 | 默认场景 | 来源 |
|---|---|---|---|
| 黑曜石 Obsidian | 无（`:root` 默认值） | **原生运行时默认**（`data-runtime="tauri"`） | `glassMode = isTauriNative ? 'obsidian' : 'cream'`（13666） |
| 奶白 Cream | `glass-cream` | **浏览器演示默认**（根节点初始类名 `win-desktop glass-cream wp-cream`，7426） | 同上 |
| 清透 Clear | `glass-clear`（可再加 `lg-refract-on`、`lens-visible`） | 仅演示 | 13679–13691 |

> `[迁移补充建议]` 原型里两种运行时的默认材质不一样。原生落地时要定一个默认值，建议放进配置文件并允许切换；从"最容易做出原型观感"的角度看，奶白更合适（理由见 §11）。

### 1.0 一种材质只有一个底色（新，2026-12-23）

原来收起的岛、展开的卡片、任务岛、通知各有一点色差，并排时看得出来。现在统一为：

- **收起、展开、合并、通知卡片用同一个底色**，展开只换阴影，不换颜色。
- **渐变和顶部高光按固定像素铺，不按高度的百分比**：从左上角起算，高卡片只是下面多出一段。否则同一个渐变铺在 40 高的胶囊和 274 高的卡片上，颜色对不上。
- 液态连接用同一组数值画，接上和断开时颜色不变。

下面各表里标"新"的数值就是统一以后的。原生端请写成一组变量，各岛都从这里取，不要各写各的。

### 1.1 黑曜石（`:root`，24–81）

| Token | 值 | 行号 |
|---|---|---|
| `color-scheme` | `dark` | 25 |
| `--glass-bg` | `linear-gradient(168deg, rgba(17,19,25,0.95) 0, rgba(12,13,18,0.97) 260px, rgba(6,7,10,0.99) 620px)` | 新；旧值 27–32 |
| `--glass-card` | `linear-gradient(155deg, rgba(255,255,255,0.052) 0%, rgba(255,255,255,0.016) 56%, rgba(0,0,0,0.24) 100%)` | 33–38 |
| `--glass-card-hover` | `linear-gradient(155deg, rgba(255,255,255,0.098) 0%, rgba(255,255,255,0.032) 58%, rgba(0,0,0,0.14) 100%)` | 39–44 |
| `--glass-border` | `rgba(255,255,255,0.13)` | 45 |
| `--glass-highlight` | `rgba(255,255,255,0.18)` | 46 |
| `--tile-border` | `rgba(255,255,255,0.09)` | 47 |
| `--halo-tint` | `rgba(148,163,184,0.34)` | 48 |
| `--focus-ring` | `rgba(56,189,248,0.90)` | 49 |
| `--taskbar-bg` | `linear-gradient(180deg, rgba(12,14,19,0.92) 0%, rgba(5,6,9,0.98) 100%)` | 50 |
| `--taskbar-border` | `rgba(255,255,255,0.10)` | 51 |
| `--taskbar-text` | `#cbd5e1` | 52 |
| `--spring-ease` | `cubic-bezier(0.32, 1.18, 0.45, 1)`（运行时被预设覆盖，见 §6.4） | 53 |
| `--smooth-ease` | `cubic-bezier(0.22, 1, 0.36, 1)`（同上） | 54 |
| `--spring-dur-scale` | `1`（同上） | 55 |
| `@property --qs-c1` | `<color>`，初值 `rgba(56,189,248,0.30)`，可继承 | 13–17 |
| `@property --qs-c2` | `<color>`，初值 `rgba(37,99,235,0.18)`，可继承 | 18–22 |

**oklab 插值分支**（58–81）：浏览器支持 `linear-gradient(in oklab, …)` 时，`--in-oklab` 取 `in oklab`，上面四个渐变（`--glass-bg`、`--glass-card`、`--glass-card-hover`、`--taskbar-bg`）改为在 oklab 空间插值，色标数值不变。不支持时 `--in-oklab` 为空（26）。

**岛表面**（`.morph-island`，372–388）

| 属性 | 值 |
|---|---|
| `background` | `var(--glass-bg)` |
| `backdrop-filter` | `blur(20px) saturate(135%) brightness(0.92)` |
| `border` | `1px solid var(--glass-border)` |
| `box-shadow` | `0 28px 68px rgba(0,0,0,0.72), 0 8px 22px rgba(0,0,0,0.52), inset 0 1px 0 var(--glass-highlight), inset 0 -1px 0 rgba(255,255,255,0.05)` |
| 过渡 | `border-color 0.35s × dur-scale smooth-ease`，`box-shadow 0.38s × dur-scale smooth-ease` |

**亮壁纸 / 赛博壁纸对黑曜石的加固**（`wp-bright` 250–299，`wp-cyber` 302–326）

| 项 | `wp-bright` | `wp-cyber` |
|---|---|---|
| `--glass-card` 首色标 | `rgba(255,255,255,0.08)`，第二色标 0.024 | `rgba(255,255,255,0.07)`，第二色标 0.022，末色标 `rgba(0,0,0,0.26)` |
| `--glass-card-hover` | `0.14 / 0.048 / rgba(0,0,0,0.14)` | 不改 |
| `--tile-border` | `rgba(255,255,255,0.14)` | `rgba(255,255,255,0.13)` |
| `--taskbar-bg` | `rgba(10,12,17,0.96) → rgba(4,5,8,0.99)` | 同左 |
| `--taskbar-border` | `rgba(255,255,255,0.16)` | `rgba(255,255,255,0.15)` |
| `--taskbar-text` | `#f1f5f9` | 不改 |
| 岛 / HUD / 导入确认 / 剪贴板弹层 / 演示台背景 | `linear-gradient(168deg, rgba(12,14,20,0.96), rgba(5,6,10,0.99))` | `… rgba(12,14,20,0.95), rgba(5,6,10,0.99)` |
| 背景模糊 | `blur(22px) saturate(130%) brightness(0.90)` | `blur(22px) saturate(140%) brightness(0.90)` |
| 边框色 | `rgba(255,255,255,0.18)` | `rgba(255,255,255,0.17)` |
| 阴影 | `0 0 0 1px rgba(2,6,23,0.72), 0 26px 64px rgba(15,23,42,0.48), 0 6px 18px rgba(15,23,42,0.30), inset 0 1px 0 rgba(255,255,255,0.20), inset 0 -1px 0 rgba(255,255,255,0.06)` | `0 0 0 1px rgba(0,0,0,0.72), 0 26px 64px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 0 rgba(255,255,255,0.05)` |
| 次级文字 `.text-slate-400` / `-500` | `#cbd5e1` / `#94a3b8` | `#cbd5e1` / 不改 |

### 1.2 奶白（`#desktopRoot.glass-cream`，4976–5184）

**变量**（4977–4999）

| Token | 值 | 语义 |
|---|---|---|
| `--cr-fill` | `rgba(250,246,238,0.96)` | 岛面，收起、展开都用它（新；原 0.94） |
| `--cr-fill-solid` | `#faf6ee` | 完全不透明面（侧抽屉） |
| `--cr-fill-exp` | `var(--cr-fill)` | 展开态岛面、弹层、Toast（新：与收起同色） |
| `--cr-card` | `#f2ebdf` | 卡片 / 瓷砖 |
| `--cr-card-hover` | `#ece3d4` | 卡片悬停 |
| `--cr-card-light` | `#fffdf9` | 浅卡（列表行、邮件卡、剪贴板条目） |
| `--cr-line` | `rgba(92,70,40,0.13)` | 发丝线 / 边框 |
| `--cr-line-strong` | `rgba(92,70,40,0.22)` | 强分隔 |
| `--cr-text` | `#2e2924` | 主文字 |
| `--cr-text-2` | `#5b5349` | 次文字 |
| `--cr-text-3` | `#6b6256` | 三级文字（Round 58 由 `#81776a` 加深，小字更清楚） |
| `--cr-accent` | `#c9714d` | 陶土强调色 |
| `--glass-bg` | `var(--cr-fill)` | |
| `--glass-border` | `var(--cr-line)` | |
| `--glass-highlight` | `rgba(255,255,255,0.9)` | |
| `--glass-card` | `linear-gradient(180deg, #f4eee3 0%, #efe7da 100%)` | |
| `--glass-card-hover` | `linear-gradient(180deg, #efe7d9 0%, #e9dfcf 100%)` | |
| `--tile-border` | `var(--cr-line)` | |
| `--taskbar-bg` | `rgba(250,246,238,0.92)` | |
| `--taskbar-border` | `var(--cr-line)` | |
| `--taskbar-text` | `#2e2924` | |
| `--halo-tint` | `rgba(201,113,77,0.22)` | |
| `--ld-card-ring` | `#f2ebdf` | 侧抽屉卡片描边 |

**表面**

| 对象 | 背景 | 模糊 | 边框 | 阴影 | 行号 |
|---|---|---|---|---|---|
| 岛 / HUD / 导入确认 / 剪贴板弹层 / 演示台 | `var(--cr-fill)` | `blur(6px) saturate(115%)` | `1px solid var(--cr-line)` | `0 1px 2px rgba(80,60,30,0.06), 0 8px 24px rgba(80,60,30,0.10), 0 22px 48px rgba(80,60,30,0.08), inset 0 1px 0 rgba(255,255,255,0.85)` | 5001–5017 |
| 展开的岛 / 剪贴板弹层 / 导入确认 | `var(--cr-fill-exp)` | 同上 | 同上 | `0 1px 2px rgba(80,60,30,0.06), 0 14px 34px rgba(80,60,30,0.13), 0 34px 70px rgba(80,60,30,0.10), inset 0 1px 0 rgba(255,255,255,0.9)` | 5018–5027 |
| 侧抽屉 | `var(--cr-fill-solid)` | **无**（滑动时没有任何东西需要重新合成） | — | — | 5029–5033 |
| 岛高光 `::before` | `linear-gradient(180deg, rgba(255,255,255,0.55) 0, rgba(255,255,255,0) 15px)`（新：固定 15px，不随高度变），`mix-blend-mode: normal`，`opacity 0.6` | | | | 5034–5038 |
| 颗粒层 | `opacity 0.018`，`mix-blend-mode: multiply` | | | | 5039 |
| 文字 | `color: var(--cr-text)`，`text-shadow: none`；岛内 SVG `filter: none`；环境光 `.dock-ambient-mesh` 隐藏；`idle-dim` 不再降饱和 | | | | 5015–5045 |

**共享控件在奶白下的取值**（5047–5184）

| 控件 | 值 | 行号 |
|---|---|---|
| 顶条触发器 `.dock-trigger` | 常态 `var(--cr-text-2)`；悬停 / 展开 `var(--cr-text)` + 背景 `rgba(92,70,40,0.07)` | 5048–5050 |
| 分段 / 页签 / 子页签槽 | 背景 `#ece4d6`，`inset 0 1px 2px rgba(80,60,30,0.08)` | 5051–5053 |
| 分段指示块 | 背景 `#fffdf9`，边框 `rgba(92,70,40,0.10)`，阴影 `0 1px 3px rgba(80,60,30,0.14), 0 0 0 0.5px rgba(92,70,40,0.08)` | 5054–5060 |
| 分段文字 | 常态 `var(--cr-text-3)`；激活 / 悬停 `var(--cr-text)`；激活子页签背景 `#fffdf9` | 5061–5068 |
| 开关轨道 | 关 `#e3d9c8`；开 `var(--cr-accent)`（三种开关统一，Round 58） | 5069、7118 |
| 小图标钮、快捷键标签 | 背景 `rgba(92,70,40,0.07)`，文字 `var(--cr-text-2)`；悬停背景 `rgba(92,70,40,0.12)`、文字 `var(--cr-text)` | 5070–5082 |
| 滑杆 / 进度 / 生命条轨道 | `rgba(92,70,40,0.12)` | 5084–5087 |
| 玻璃瓷砖 `.glass-tile` | 背景 `var(--cr-card)`，边框 `rgba(92,70,40,0.08)`，`inset 0 1px 0 rgba(255,255,255,0.7)` | 5088–5092 |
| 列表行 / 节点行 / 托盘钮 / 邮件卡 / 剪贴板条目 / 融合窗格 | 背景 `var(--cr-card-light)`，边框 `rgba(92,70,40,0.09)`，阴影 `0 1px 2px rgba(80,60,30,0.05)`；悬停背景 `#fff`、边框 `rgba(92,70,40,0.16)` | 5093–5110 |
| 未读邮件卡 | 背景 `#fffaf3`，边框 `rgba(201,113,77,0.22)` | 5111 |
| 未读角标 | 背景 `var(--cr-accent)`，文字 `#fff` | 5115 |
| 输入框 `#clipSearch` | 背景 `#fffdf9`，边框 `rgba(92,70,40,0.14)`，占位符 `#7a7063`；聚焦背景 `#fff`、边框 `rgba(201,113,77,0.5)` | 5119–5121 |
| 提示文字：错误 / 警告 | `#b4554b` / `#9a6a1c` | 5124–5125 |
| 活力图色阶 `.gh-0…4` | `rgba(92,70,40,0.08)`、`#cfe0c3`、`#a3c48f`、`#6f9e5e`、`#43733a` | 5127–5131 |
| 终端视口（保持深色） | 背景 `#2b2723`，文字 `#ede6da`，圆角 12px；弱文字 `#b3a898`；绿 `#9fd3a8`、蓝 `#9cc7e0`、红 `#f0a49a`、琥珀 `#e8c27c` | 5138–5152 |
| Tooltip / Toast | 背景 `var(--cr-fill-exp)`，阴影 `0 10px 28px rgba(80,60,30,0.16)` | 5176–5179 |
| 深色凹槽 `bg-black/30…45` | 改为 `rgba(92,70,40,0.06)`（终端视口内除外） | 5183 |
| 交换芯片 `.fusion-swap-chip` | 文字 `#a5512f`，背景 `rgba(201,113,77,0.12)`，边框 `rgba(201,113,77,0.28)`（Round 58 覆盖 5184 的蓝色） | 7133 |

**冷色替换**（Round 58，7110–7150）：DOM 里仍写着 Tailwind 的蓝 / 绿 / 靛类名，奶白下按下表换成暖色。原生端直接用右边的值，不必保留类名。

| 原来的颜色 | 奶白下的取值 | 行号 |
|---|---|---|
| 天蓝文字 | `#a5512f` | 7122 |
| 翠绿文字 | `#4f6a3f` | 7123 |
| 靛色文字 | `#6a5a45` | 7124 |
| 天蓝浅底 + 边框 | `rgba(201,113,77,0.13)` + `rgba(201,113,77,0.30)` | 7125 |
| 翠绿浅底 + 边框 | `rgba(102,131,79,0.13)` + `rgba(102,131,79,0.28)` | 7126 |
| 靛色浅底 + 边框 | `rgba(92,70,40,0.09)` + `rgba(92,70,40,0.18)` | 7127 |
| 实心圆点：天蓝 / 翠绿 / 靛与灰 | `var(--cr-accent)` / `#6f9a62` / `#a89b8a` | 7128–7130 |
| 未读角标（岛、抽屉、托盘） | `#b45a39`；勿扰时 `rgba(92,70,40,0.16)`，文字 `var(--cr-text-2)` | 7192–7193 |

例外：终端视口保持原色。图标的颜色见 §5.4（新）。

### 1.3 清透（`.win-desktop.glass-clear`，729–835）

| Token / 属性 | 值 | 行号 |
|---|---|---|
| `--lg-blur` | `1.8px`（演示滑杆默认 1.5，`setProperty` 覆盖，13729、13738） | 730 |
| `--lg-tint` | `0.08`（滑杆 8% → 0.08，13730、13739） | 731 |
| `--lg-rim` | `0.74` | 732 |
| `--glass-border` | `rgba(255,255,255,0.52)` | 733 |
| `--glass-highlight` | `rgba(255,255,255,0.86)` | 734 |
| `--glass-card` | `155deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.07) 56%, rgba(15,23,42,0.16) 100%` | 735–740 |
| `--glass-card-hover` | `155deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.12) 58%, rgba(15,23,42,0.12) 100%` | 741–746 |
| `--tile-border` | `rgba(255,255,255,0.30)` | 747 |
| `--taskbar-bg` | `180deg, rgba(15,23,42,0.22) → rgba(15,23,42,0.14)` | 748–752 |
| `--taskbar-border` / `--taskbar-text` | `rgba(255,255,255,0.38)` / `#ffffff` | 753–754 |
| 岛面（收起、展开相同） | `rgba(20,28,46,0.46)` 纯色（新） | 新 |
| 收起态模糊 | `blur(var(--lg-blur)) saturate(140%) brightness(0.74)`（新：去掉对比度）；`lg-refract-on` 时前置 `url(#lgRefractPill)` | 7161–7168 |
| 收起态边框 | `1px solid rgba(255,255,255, rim × 0.72)` | 773 |
| 收起态阴影 | `0 0 0 0.5px rgba(15,23,42,0.16), 0 10px 28px rgba(15,23,42,0.16), 0 2px 8px rgba(15,23,42,0.10)`，四向内高光：上 `rim`、下 `rim × 0.42`、左 `rim × 0.54`、右 `rim × 0.36` | 774–781 |
| 展开的岛 | 底色同收起，只把模糊加到 `blur(lg-blur + 12px)`，饱和度、亮度同收起 | 新 |
| 弹层面 | `162deg, rgba(18,28,48,0.48) 0%, rgba(15,23,42,0.40) 54%, rgba(24,36,56,0.46) 100%`，模糊 `blur(lg-blur + 10px) saturate(148%) brightness(0.98)`，边框 `rgba(255,255,255,0.44)` | 794–818 |
| 高光 `::before` | 左上椭圆光 `144 × 50`，圆心 (26, 0)，`rgba(255,255,255,0.36)` → 36% 处 0.08 → 66% 处 0；竖向线性 `0.24` → 9px 处 `0.02` → 22px 处 0，底部最后 18px 升到 0.09；`screen` 混合（新：全部按像素） | 821–832 |
| 颗粒层 | `opacity 0.012` | 833–835 |
| 折射贴图 | 胶囊 `buildCapsuleRefractionMap(260, 44, 22, 11)`，试镜胶囊 `(286, 62, 31, 15)`；位移强度：胶囊 `round(refract × 0.85)`，试镜 `round(refract × 1.15)`；滑杆默认 `refract = 18` | 13671–13672、13728、13736–13737 |

---

## 2. 壁纸预设

壁纸由 `applyWallpaper(wp)`（13611–13627）切换，类名 `wp-<名>` 挂在 `#desktopRoot` 上，切换后发出 `wallpaper:change`。

| 名称 | 类名 | 构成 | 行号 |
|---|---|---|---|
| 默认（深蓝） | 无 | 5 层径向光（天蓝、靛、翠绿、深翠、靛）+ `linear-gradient(180deg, #0b1120 0%, #10182b 55%, #070b13 100%)` | 181–195 |
| 亮 | `wp-bright` | `::before` 淡入（`opacity 0.45s × dur-scale smooth-ease`）：天蓝 + 柠黄径向 + `#f8fafc → #e2e8f0 → #cbd5e1` | 196–211、219 |
| 赛博 | `wp-cyber` | `::after` 淡入：品红、青、琥珀径向 + 45° 斜条纹 `#1e1b4b / #311042`，每 18px 换色 | 212–220 |
| 动漫折纸 | `wp-anime` | 4 组斜向折带 + 132° 墨线（每 142px 一条）+ 3 层径向 + `145deg #e8dcd4 → #9fc2e8 → #4e88cf → #173f82` | 707–726 |
| 奶白 | `wp-cream` | 3 层暖色径向 + `linear-gradient(160deg, #f1e9dc 0%, #e8dccb 55%, #ddcfb9 100%)`；`::before`、`::after` 强制透明 | 4967–4974 |
| 自定义图片 | `wp-custom` | `#customWallpaperLayer` 用 `URL.createObjectURL(file)` 作 `background-image`，`cover` + 居中，`opacity 0.45s × dur-scale` 淡入 | 691–704、13635–13656 |

---

## 3. 字体与排版

| 项 | 值 | 行号 |
|---|---|---|
| 字体栈 | `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` | 92 |
| 等宽数字 `.mono` | 继承字体，`font-variant-numeric: tabular-nums` | 159–162 |
| 页面底色 / 正文色 | `#070a10` / `#f3f6fc` | 93–94 |
| 全局禁选 | `* { box-sizing: border-box; user-select: none; }` | 83 |

**字号使用频次**（`dockStyles` 11–7423 中 `font-size: Npx` 统计，由高到低）：10.5px ×37、11.5px ×21、11px ×18、10px ×16、12px ×15、12.5px ×8、9.5px ×7、13px ×3、8.5px ×2、22px ×2、15px ×2、9px ×1、8px ×1、46px ×1、16px ×1、14px ×1。

**静态 DOM 中的 Tailwind 字号类**（只统计 `<body>` 7425–9034，不含脚本里拼出的模板字符串）：任意值类 `text-[11px]` ×82、`text-[10px]` ×49、`text-[10.5px]` ×46、`text-[12px]` ×3、`text-[11.5px]` ×3、`text-[9px]` ×2、`text-[9.5px]` ×2、`text-[15px]` ×1；预设类 `text-xs`（12px）×33、`text-sm`（14px）×2、`text-lg`（18px）×1。

**字重使用频次**（`dockStyles` 中 `font-weight`）：600 ×27、500 ×19、700 ×10、400 ×2、650 ×1。

> `[迁移补充建议]` 原生端不做字号收敛：各轮第 2 章逐元素写出原型字号，原生端照抄。全量取值集合为 8 / 8.5 / 9 / 9.5 / 10 / 10.5 / 11 / 11.5 / 12 / 12.5 / 13 / 14 / 15 / 16 / 18 / 22 / 46（px），其中 10 / 10.5 / 11 / 12 覆盖绝大多数文字；字重 400 / 500 / 600 / 650 / 700。字体打包 Inter，并在系统层配 `Noto Sans CJK SC` 作中文回退（原型字体栈里没有中文字体，浏览器靠系统回退）。

---

## 4. 布局 Token（`LAYOUT_TOKENS`，9176–9245）

### 4.1 顶栏通用

| 名称 | 值（px） | 含义 |
|---|---|---|
| `TOP_Y` | 14 | 顶部岛行的上边距 |
| `VIEWPORT_PAD` | 12 | 视口内边距 |
| `ISLAND_GAP` | 12 | 岛间距 |
| `PILL_HEIGHT` | 40 | 收起胶囊高度 |
| `FUSED_HEIGHT` | 42 | 融合岛收起高度 |
| `FUSED_RADIUS` | 21 | 融合岛收起圆角（= 高度一半） |
| `EXPANDED_RADIUS` | 24 | 展开圆角 |

### 4.2 中置双岛

| 名称 | 值 | 含义 |
|---|---|---|
| `LEFT_MINI_W` | 78 | 左岛迷你宽 |
| `LEFT_COLLAPSED_W` | 222 | 左岛收起宽 |
| `LEFT_EXPANDED_W` | 416 | 左岛展开宽（也是 `positionPopover` 的默认最大宽，11213） |
| `LEFT_HEIGHT_HEATMAP` | 216 | 左岛展开高：活力图页 |
| `LEFT_HEIGHT_CLIPBOARD` | 250 | 粘贴板页 |
| `LEFT_HEIGHT_SHELF` | 256 | 工作栏页 |
| `LEFT_HEIGHT_MUSIC` | 146 | 音乐页 |
| `LEFT_HEIGHT_CALENDAR` | 274 | 月历页 |
| `LEFT_REST_CENTER_X` | −26 | 左岛静止时中心相对锚点的 x |
| `PROXY_COLLAPSED_W` | 40 | 代理岛收起宽（圆点） |
| `PROXY_EXPANDED_W` | 456 | 代理岛展开宽 |
| `PROXY_EXPANDED_H` | 482 | 代理岛展开高 |
| `PROXY_REST_CENTER_X` | 117 | 代理岛静止中心 x |
| `PROXY_EXPANDED_CENTER_X` | 42 | 代理岛展开中心 x |

### 4.3 融合超级岛（主焦点单栏 + 38px 伴随条）

| 名称 | 值 |
|---|---|
| `FUSED_COLLAPSED_W` | 372 |
| `MID_FUSED_COLLAPSED_W` | 320 |
| `FUSED_EXPANDED_W` | 412 |
| `FUSED_EXPANDED_MIN_H` | 236 |

### 4.4 终端岛宽度阶梯

| 名称 | 值 |
|---|---|
| `TERM_BASE_W` | 168 |
| `TERM_MID_W` | 216 |
| `TERM_REST_W` | 256 |
| `TERM_EXPANDED_MAX_W` | 420 |
| `TERM_EXPANDED_MIN_W` | 280 |
| `TERM_MEDIUM_THRESHOLD` | 236（新样子不再用） |
| `TERM_NARROW_THRESHOLD` | 138 |
| `TERM_COMPACT_THRESHOLD` | 78 |

终端岛展开后顶行高 54（其他岛 40 / 42），因为那一行是输入行（新，`round-04-terminal.md` §2.4）。

### 4.5 右 Dock 与同轴（代理中心 = 右侧竖排中心 = `vw − 37px`）

| 名称 | 值 |
|---|---|
| `RIGHT_EDGE_PAD` | 16 |
| `RIGHT_FALLBACK_W` | 266 |
| `RIGHT_MIN_COLLAPSED_W` | 262 |
| `RIGHT_VERTICAL_W` | 46 |
| `DOCK_RIGHT_EDGE` | 17 |
| `DOCK_RIGHT_YIELD_EDGE` | 76 |
| `DOCK_RIGHT_TERM_GAP` | 14 |

### 4.6 拖拽阈值与软橡皮筋

| 名称 | 值 | 单位 |
|---|---|---|
| `DRAG_DEADZONE` | 7 | px |
| `DRAG_RUBBER_LIMIT` | 46 | px |
| `DRAG_SPLIT_LIMIT` | 68 | px |
| `DRAG_VERTICAL_UP_CAP` | 13 | px |
| `MERGE_TRIGGER_DX` | 44 | px |
| `MERGE_TRIGGER_FAST_DX` | 28 | px |
| `MERGE_TRIGGER_VX` | 360 | px/s |
| `SPLIT_TRIGGER_DX` | 58 | px |
| `SPLIT_TRIGGER_FAST_DX` | 38 | px |
| `SPLIT_TRIGGER_VX` | 460 | px/s |
| `CLICK_BLOCK_MS` | 260 | ms |

### 4.7 桌面终端窗口

| 名称 | 值 |
|---|---|
| `TERM_WIN_DEFAULT_W` × `TERM_WIN_DEFAULT_H` | 660 × 400 |
| `TERM_WIN_MIN_W` × `TERM_WIN_MIN_H` | 420 × 260 |

原生端桌面终端改为真实终端（kitty，由 Niri 管理，见 `00` §4.11.4），这两组尺寸只作参考，不移植。

### 4.8 顶部锚点

| 项 | 值 | 行号 |
|---|---|---|
| 右锚点 `.right-dock-anchor` | `position: fixed; top: 14px; right: 16px; width: 0; height: 0` | 331–339 |
| 右锚点边缘隐藏 | `transform: translateY(-54px)`，`0.38s × dur-scale spring-ease` | 338–342 |
| `#rightPeekStrip` | `top 0; right 52px; 128 × 5px`，下圆角 999px，渐变 `rgba(56,189,248,0.55) → rgba(52,211,153,0.85) → rgba(56,189,248,0.55)`，阴影 `0 2px 12px rgba(56,189,248,0.45)`，显隐 `opacity 0.25s` | 344–361 |
| 空闲变暗 `idle-dim` | 未展开的岛 `opacity var(--idle-op, 0.72)`（黑曜石 0.72、奶白 0.88、清透 0.86）、`saturate(0.86)`，`0.55s` 过渡；奶白不降饱和。任务栏一起变淡，只改不透明度（新） | 363–367、7111、7169；新 · `.tb-root.idle-dim` |

---

## 5. 形状、描边、阴影与表面层

### 5.1 圆角

| 场景 | 值 | 来源 |
|---|---|---|
| 岛基座默认 | 20px | 374 |
| 收起胶囊 / 融合岛收起 | 高度一半（40 → 20，42 → 21） | `FUSED_RADIUS` |
| 展开岛 | 24px | `EXPANDED_RADIUS` |
| Tooltip 卡片 | 10px（初版 546；定稿 `var(--r-sm)` 6097，值相同） | 546、6097 |
| 快捷键标签 | 初版 5px（585），**定稿 6px**（Round 14 把 `.skiper-tooltip-kbd` 归入 `--r-xs`，6072） | 6072 |
| 终端视口（奶白） | 12px | 5141 |
| 全胶囊 | 999px | — |

**全局圆角阶梯**（Round 14，6064–6076；定义在 `#desktopRoot` 上，三种材质共用）。这是原型最终生效的圆角，优先级高于各组件早先写死的数值：

| 档位 | 变量 | 值 | 套用对象 | 行号 |
|---|---|---|---|---|
| xs | `--r-xs` | 6px | `.rounded-md`、`.rounded`、`.skiper-tooltip-kbd`、`.dk-kbd`、`#trafficPeakLabel`、`#importProtoBadge`（快捷键标签、小标签） | 6067、6072 |
| sm | `--r-sm` | 10px | `.rounded-lg`、`.demo-ctrl-btn`、`.demo-collapse-btn`、`.tray-app-btn`、`#btnSubRefresh`（小按钮、Tooltip）。图标方块按边长的 32% 取圆角，见 §5.4；搜索里的圆角见 Round 10 §2（新） | 6067、6073 |
| md | `--r-md` | 14px | `.rounded-xl`、`.rounded-2xl`、`.list-row`、`.node-row`、`.inbox-card`、`.clip-item`、`.glass-tile`、`.scene-btn`、`.power-btn`、`.qs-tile`、`#ccBatteryCard`、`#powerConfirmBox`、`#todoForm`、`#evPvStage`，以及 8 张融合展开卡 `#fusionExpLeftCard`、`#fusionExpProxyCard`、`#midExpProxyCard`、`#midExpTermCard`、`#tlExpLeftCard`、`#tlExpTermCard`、`#rightExpRightCard`、`#rightExpTermCard`（列表行、卡片、磁贴） | 6067、6074–6075 |
| lg | `--r-lg` | 20px | `#demoCard`、`#clipPopover`、`#importConfirm`、`#unifiedHudIsland`、`#evSearch`、`#evPreview`、`.nt-card`（面板、弹层） | 6067、6076 |

岛本体（`.morph-island`）不在阶梯里，圆角由 JS 按 `FUSED_RADIUS` / `EXPANDED_RADIUS` 写入；侧抽屉按屏幕比例取圆角，也不在阶梯里（6065 注释）。

**写死数值的使用频次**（`dockStyles` 中 `border-radius: Npx`，不含 `var()` 引用）：999px ×68、8px ×17、12px ×12、6px ×12、10px ×10、14px ×10、9px ×8、7px ×6、20px ×5、11px ×5、4px ×5、3px ×5、18px ×4、5px ×3、16px ×3、1px ×3、22px ×3、13px ×2、21px ×2、2px ×2、99px ×1、27px ×1、2.5px ×1、19px ×1、15px ×1、1.5px ×1。其中一部分已被上面的阶梯覆盖，原生端以阶梯为准。

### 5.2 岛的表面分层（自下而上）

| 层 | 选择器 | 规格 | 行号 |
|---|---|---|---|
| 底面 | `.morph-island` | 见 §1.1 / §1.2 / §1.3；`isolation: isolate; overflow: clip; will-change: transform, opacity` | 372–388 |
| 颗粒 | `.grain-overlay` | `opacity 0.025`，`overlay` 混合，z 1，128 × 128 平铺的内嵌 PNG | 443–453 |
| 环境光 | `.dock-ambient-mesh` | 两层径向 `var(--dock-c1)`（默认 `rgba(56,189,248,0.20)`）、`var(--dock-c2)`（默认 `rgba(16,185,129,0.14)`），z 1；`.active` 时 `opacity 0.45`，`0.36s` 过渡 | 456–468 |
| 高光 | `.morph-island::before` | `155deg, rgba(255,255,255,0.07) 0, rgba(255,255,255,0.015) 60px, transparent 130px`（新：按像素），`screen` 混合，z 2 | 402–416 |
| 指针光晕 | `.morph-island::after` | **已停用**（`display: none`，"hover rim halo removed"）；保留的参数：200px 圆、`--mx/--my`、`--halo-tint`、`opacity var(--halo-op)`、z 40 | 418–441 |

**Round 59 的两条省算规则**（7209–7215，原生端同样适用）：① 岛负责裁自己的圆角，高光、光晕、环境光、颗粒层自身圆角为 0，避免圆角变化时每个内层都跟着重算；② 宽阴影不逐帧重算：打开时在起步那一刻切到展开态阴影，收起时在 `0.26s × dur-scale` 切回收起态阴影，边框色仍用 0.35s 过渡。

动画进行中（`.is-animating`）：`::after` 的 `opacity` 归零，过渡只保留 `border-color` 和 `box-shadow`（389、418）。

### 5.3 共享关键帧

| 名称 | 规格 | 用途 | 行号 |
|---|---|---|---|
| `faultPulse` | 1.8s `ease-in-out` 无限。0% / 100%：边框 `rgba(251,113,133,0.65)`；阴影 = 奶白基础三层 `0 1px 2px rgba(80,60,30,0.06), 0 8px 24px rgba(80,60,30,0.10), 0 22px 48px rgba(80,60,30,0.08)` + 红环 `0 0 0 0 rgba(244,63,94,0.38)` + 顶部内高光 `inset 0 1px 0 rgba(255,255,255,0.85)`。50%：边框 `rgba(251,113,133,0.95)`；阴影的基础三层与内高光不变，红环换成 `0 0 18px 2px rgba(244,63,94,0.32)`。关键帧把整条 `box-shadow` 写死，所以播放期间这三层基础阴影会覆盖岛原本的阴影，三种材质都一样 | 代理节点超时：`#proxyIsland.fault-pulse`（17913 按 `state.nodeTimeout` 切换）。右 Dock 的低电量 / Wi-Fi 断开整岛红环 `#rightDockShell.alert-pulse`（21118–21119）已被 Round 14 停用（6166），改为只在电池图标上做 `r14BatPulse`：1.5s × dur-scale、`smooth-ease`、播 3 次，`opacity 1 → 0.45`、`scale 1 → 1.12`（6167–6170）。光晕开关 `no-glow-timeout` 关闭代理红环（2907）；减少动态效果时两者都停（2107–2113） | 471–483、2899–2901、6166–6170 |
| `mailPulseRing` | 0.65s `smooth-ease`；`0 0 0 0 rgba(56,189,248,0.72)` → 75% 时 `0 0 0 8px` 透明 | 新邮件声纳 | 485–492 |
| `pulseDot` | 2.2s `cubic-bezier(0.22,1,0.36,1)` 无限；`scale 1 → 2.15`、`opacity 0.62 → 0`（65% 起保持） | 在线绿点脉冲，每次扩散画 22 次（新，见 §9.2）（`rgba(52,211,153,0.55)`） | 495–511 |
| `caretPulse` | 1.05s `ease-in-out` 无限；`opacity 1 → 0.22 → 1` | 平滑光标闪烁 | 642–653 |
| `digitRollIn` | 0.24s × dur-scale `spring-ease`；`opacity 0.15 → 1`、`translateY 6px → 0`、`scale 0.92 → 1`（新：去掉了 1.5px 的模糊，逐帧变化的模糊会让显卡停顿） | 数字滚动 | 656–664 |
| `pillSlideDown` / `pillSlideUp` | 0.28s × dur-scale `spring-ease`，`both` 填充；起点分别为 `translateY(12px)` / `translateY(-12px)`，同为 `scale(0.96) blur(4px)`、`opacity 0` | 胶囊内容切换（`.pill-enter-down` / `.pill-enter-up`） | 2292–2302 |

空闲变暗或边缘隐藏时，脉冲类动画全部 `animation-play-state: paused`（512–521）。

### 5.4 图标：一套画法（新，2026-12-27；`.ic`、`GLYPHS`、`glyph()`）

所有图标一种样子，就是播放键那种：**圆角方块，颜色斜着走，左上角的边亮、右下角略亮，中间一个实心的白色图形，转角都是圆的。** 任务栏、搜索、抽屉、控制中心、托盘、通知、任务岛、音乐都用它。同一个应用、同一类东西，在哪里都是同一个图形、同一种颜色。其他模块只写大小和颜色名，画法以这一节为准。

**方块**

| 项 | 数值 |
|---|---|
| 圆角 | 边长的 32%（通知的头像是圆的） |
| 底色 | 135°，从左上角的 `c1` 到右下角的 `c2` |
| 边 | 1px，在方块里面：底色照铺，上面盖 135° 的白，0.62 → 36% 处 0.14 → 62% 处 0 → 0.24。奶白的两头是 0.56 和 0.2 |
| 图形 | 白色，占边以内的 64%（30 的方块里是 17.9）；能点的播放键 56% |
| 阴影 | 奶白 `0 1px 2px rgba(80,60,30,0.16)`；黑曜石、清透没有。任务栏的重一些（Round 1 §3.1） |
| 开关 | 关着时是一块灰底；打开时彩色方块在上面 0.2s 淡入，同时从 0.6 倍长到 1（0.38s 弹） |
| 换颜色 | 两个颜色一起过渡 0.26s |
| 不要 | 盖在图形上的高光、内阴影、彩色的外光 |

**图形**

| 项 | 数值 |
|---|---|
| 画布 | 24 × 24 |
| 形状 | 能填满就填满，转角是圆的 |
| 第二层 | 同样的白，淡到 60% 左右：折起的纸角、文件夹的背面、信封的盖 |
| 只能用线的 | 粗 2.3–3，两头和转角都是圆的。箭头、叉 3，加号 3.1，勾 3.2，随机、循环 2.9 |
| 关闭、断开 | 原图形淡到 36%，加一条 2.8 粗的斜线（`wifiOff`、`micOff`、`unplug`） |
| 不带方块时 | 同一个图形，用那里的文字颜色 |

一共 93 个，从当前的 `dock.html` 导出，每个一份白色 SVG：`node scripts/export-glyphs.mjs shell/assets/glyphs`。

| 用在 | 名字 |
|---|---|
| 文件 | `folder` 文件夹、`text` 文本、`doc` 文档、`code` 代码、`image` 图片、`archive` 压缩包、`audio` 音频、`video` 视频、`font` 字体、`other` 其他 |
| 应用 | `firefox` `terminal` `zed` `pen` `cube` `brush` `record` `plane` `mail` `pad` `shield` `gem` `sheet` `bars` `chat` `play` `flame` `wechat` `sync` `calc` `gear`，见下面的应用表 |
| 网络、设备 | `wifi` `wifiOff` `eth` `globe` `globeOff` `bluetooth` `headset` `speaker` `spk` `sound` `mic` `micOff` `lamp` `usb` `screen` `keyboard` `palette` |
| 电源、系统 | `battery` `bolt` `leaf` `gauge` `plug` `unplug` `thermo` `moon` `sun` `airplane` `lock` `power` `restart` `refresh` `update` |
| 操作 | `open` `copy` `check` `x` `plus` `pin` `trash` `search` `enter` `up` `down` `drop` `save` `eject` `shot` `flag` `prev` `next` `stop` `star` |
| 其他 | `link` 链接、`lines` 文字、`clip` 粘贴板、`clock` 时间、`grid` 应用、`stack` 全部、`window` 窗口、`shellbox` 命令、`info` 说明、`warn` 提醒 |

**按种类的颜色**

| 名字 | 用在 | 奶白 | 黑曜石、清透 |
|---|---|---|---|
| `accent` | 播放键、开着的开关、链接、一般提示 | `#e2a385 → #c0643f` | `#5cc8fa → #1a7fc4` |
| `folder`、`warn` | 文件夹；提醒 | `#eebc62 → #cf9032` | `#ffc861 → #e08e1c` |
| `text`、`other` | 文本；其他文件 | `#b9ad9b → #8f8270` | `#93a3b8 → #5b6b82` |
| `doc` | 文档 | `#e2a385 → #c0643f` | `#ff9d7c → #d8573a` |
| `code` | 代码 | `#8fb0c4 → #5a849f` | `#5cc8fa → #1a7fc4` |
| `image` | 图片 | `#aebd90 → #7c9160` | `#9ad97a → #4f9c3c` |
| `archive` | 压缩包 | `#c0a083 → #937557` | `#c9ab8b → #8d6a49` |
| `audio` | 音频 | `#a3bf9b → #6e9165` | `#4fdba4 → #12936a` |
| `video` | 视频 | `#bba2c4 → #8a6a94` | `#b79bff → #7446dc` |
| `font` | 字体 | `#8fbab3 → #5c8b83` | `#4fd6ca → #0f8f87` |
| `shell` | 命令 | `#7b756c → #474139` | `#5a6273 → #2b303c` |
| `ok` | 完成 | `#a3bf9b → #6e9165` | `#5fd9a0 → #17915f` |
| `crit` | 出错 | `#dd8f7e → #b0483a` | `#ff8f7a → #cf3b2b` |

**应用的图形和颜色**（奶白的一列已经调淡：`c1` 混入 20% 的 `#b9a68d`，`c2` 混入 18% 的 `#8f7d66`，oklab）

| 应用 | 图形 | 黑曜石、清透 | 奶白 |
|---|---|---|---|
| Firefox | `firefox` | `#ffa64d → #e2465f` | `#f1a75e → #d55560` |
| Kitty | `terminal` | `#5a6273 → #2b303c` | `#6c6f79 → #3c3d44` |
| 文件 | `folder` | `#5fb0ff → #2d6bd8` | `#76b0e9 → #4371c5` |
| VS Code | `code` | `#4aa8f2 → #1b5fae` | `#68a9df → #3767a3` |
| Obsidian | `gem` | `#a47cf5 → #5d36c4` | `#a787e2 → #634ab6` |
| Spotify | `audio` | `#4fd98a → #178a4c` | `#71cf8b → #3f8851` |
| Telegram | `plane` | `#5cc3f5 → #1d86cf` | `#76bee1 → #4086bd` |
| 设置和它的各页、计算器 | `gear`；各页 `screen` `wifi` `bluetooth` `sound` `battery` `keyboard` `palette`；`calc` | `#b2b1b0 → #6b6a6e` | `#b3afa9 → #716d6d` |
| 微信 | `wechat` | `#5fd394 → #1f9d5b` | `#7aca93 → #45985d` |
| Discord | `chat` | `#8f97fb → #4f4fd8` | `#979ce6 → #585cc6` |
| Steam | `pad` | `#5a86c8 → #1f3f78` | `#6e8ebe → #344c77` |
| OBS Studio | `record` | `#69707e → #2a2e38` | `#797b82 → #3b3b40` |
| Syncthing | `sync` | `#58c2e6 → #1f7fae` | `#74bdd5 → #4080a2` |
| Zed | `zed` | `#7a8699 → #39424f` | `#878d97 → #484c54` |
| GIMP | `image` | `#b0a89e → #6b635a` | `#b2a89b → #71685c` |
| Inkscape | `pen` | `#6b7a90 → #2f3a4b` | `#7a8390 → #3f4651` |
| Blender | `cube` | `#ffb057 → #dd6b1f` | `#f1ae65 → #d07034` |
| Krita | `brush` | `#f58cc0 → #a04ad0` | `#ea92b6 → #9c58be` |
| Thunderbird | `mail` | `#6fb0fb → #3f62d6` | `#80afe6 → #4d6ac4` |
| SPlayer-Next | `audio` | `#ff8a8f → #dd5470` | `#f2918f → #d05e6e` |
| v2rayN | `shield` | `#3fcf9e → #12857c` | `#68c79b → #3d8478` |
| LibreOffice Writer | `doc` | `#5bb6ea → #23719f` | `#74b4d8 → #3f7496` |
| LibreOffice Calc | `sheet` | `#6ccb8f → #2c8450` | `#81c48f → #478354` |
| btop | `bars` | `#66758a → #2d3848` | `#767f8b → #3e444e` |
| mpv | `play` | `#a883f2 → #5b35b0` | `#aa8cdf → #6247a5` |
| Flameshot | `flame` | `#ff8f80 → #cf3f35` | `#f29583 → #c54f3f` |

**表里没有的应用** `[迁移补充建议]`：也放在同样的方块上。图形用系统图标主题里的原图标（彩色），占方块的 62%；方块用图标主色的浅调或深调，这样图标总看得清。

- 取主色：图标缩到 32 × 32，去掉透明的和接近黑、白、灰的点，按色相分成 12 份，取点数最多的一份的平均色。剩下的点不到 15% 时当作没有主色，用 `text` 的灰。
- 奶白：`c1` = 主色 22% + 白，`c2` = 主色 38% + 白。黑曜石：`c1` = 主色 34% + `#2a2f3a`，`c2` = 主色 22% + `#1c2029`。都在 oklab 里混。
- 应用表存成 `assets/app-tiles.json`，按 `.desktop` 的文件名找，用户可以自己加一行：图形的名字、两个颜色。

**会变的状态图标**

| 图标 | 画法 |
|---|---|
| Wi-Fi | 两道弧 `M2.7 9.4a13.2 13.2 0 0 1 18.6 0`、`M6.8 13.6a7.5 7.5 0 0 1 10.4 0`，粗 2.7；圆点在 12, 17.8，半径 2.1。4 格全亮；3 格外弧 60%；2 格外弧 28%；1 格两道弧都是 28% |
| 音量 | 实心喇叭 `spk`，加一道弧 `M16.7 9.3a4 4 0 0 1 0 5.4`；音量 45 以上再加 `M19.3 6.6a8 8 0 0 1 0 10.8`，粗 2.4。静音时弧换成小叉 `m17 9.6 4.8 4.8M21.8 9.6 17 14.4` |
| 电池 | 画布 24 × 16：外框 17.9 × 12，圆角 4，粗 2.1；里面实心条从 4.1, 4.8 起，高 6.4，圆角 1.9，满格宽 12.2，最少 1.6；右边一短竖，粗 2.4，75%。充电时条是 `#34d399`，加闪电；≤ 20% `#d99a3a`，≤ 5% `#c4553f` |

**原生写法** `[迁移补充建议]`

- 只有一个控件 `components/IconTile.qml`，所有模块都用它。属性：`glyph`（图形名）或 `source`（系统图标）、`tone`（上表的名字）或 `c1` `c2`、`size`、`on`。
- 方块的斜渐变用 `QtQuick.Shapes` 的 `LinearGradient`，从 (0, 0) 到 (边长, 边长)；`Rectangle` 自带的渐变只有横竖。边用 1px 的描边形状再画一遍，填同方向的白色渐变。
- 图形、颜色、大小、材质都相同的只画一次，存成图共用；颜色变了才重画。任务栏会放大到 1.72 倍，图形按"显示大小 × 屏幕缩放 × 1.72"取图。
- 读 SVG 要装 `qt6-svg-plugins`（`02-goals` §4.1）。
- `gem`、`cube` 的淡色块带同色描边：先不透明地画成一层，再整层变淡，否则描边压着的一圈会更浓。

---

## 6. 动效 Token

### 6.1 弹簧预设（`SPRING_PROFILES`，9247–9305；默认 `apple`）

| 字段 | apple | liquid | snappy | 用途 |
|---|---|---|---|---|
| `stiffness` | 215 | 150 | 350 | 归一化开合弹簧（§6.3） |
| `damping` | 21 | 18 | 30 | 同上 |
| `collapsedStiffness` | 245 | 168 | 400 | 右 Dock 收起宽 / 高 / 圆角的标量弹簧（20659–20661） |
| `collapsedDamping` | 22 | 17.5 | 33 | 同上 |
| `rubberStiffness` | 280 | 190 | 440 | 橡皮筋回弹（中置 14942、14961；右 Dock 20669；液态连接 13892 × 1.1） |
| `rubberDamping` | 16.5 | 14 | 27 | 同上（液态连接 × 1.15） |
| `jellyStiffness` | 430 | 250 | 780 | 果冻抖动（液态连接 14188；任务栏 30265） |
| `jellyDamping` | 11.5 | 8.6 | 20 | 同上 |
| `jellyAmp` | 0.095 | 0.115 | 0.08 | 果冻初速度系数：`jv = jellyAmp × (1 + 0.55 × flick) × √jellyStiffness × 1.35`（14182） |
| `heightStiffness` | 240 | 175 | 390 | 高度弹簧，阻尼 = `2√k × heightDampingRatio`（14915–14933） |
| `heightDampingRatio` | 1.03 | 0.96 | 1.06 | 同上 |
| `speedScale` | 1.0 | 0.94 | 1.08 | 归一化弹簧的时间倍率 |
| `durScale` | 1.0 | 1.24 | 0.72 | 所有时长的倍率（写入 `--spring-dur-scale`） |
| `swapDelay` | 88 | 112 | 60 | 内容交换延迟 ms（24063） |
| `cssEase` | `cubic-bezier(0.32,1.18,0.45,1)` | `cubic-bezier(0.22,1.24,0.36,1)` | `cubic-bezier(0.20,1.04,0.32,1)` | 写入 `--spring-ease` |
| `smoothEase` | `cubic-bezier(0.22,1,0.36,1)` | `cubic-bezier(0.18,1,0.32,1)` | `cubic-bezier(0.16,1,0.30,1)` | 写入 `--smooth-ease` |
| `waapiEase` | `cubic-bezier(0.22,1.14,0.36,1)` | `cubic-bezier(0.20,1.22,0.34,1)` | `cubic-bezier(0.18,1.03,0.32,1)` | `springT` / `animateWithSpring` 的运动曲线 |

切换入口：演示台 `.spring-btn`（13597–13604）、原生事件 `tray:set-spring`（12483），最终调用 `applySpringVars(preset)`（9680–9688），非法值回落到 `apple`。

### 6.2 融合弹簧调参（`FUSION_SPRING_TUNING`，9307–9318）

| 字段 | 值 |
|---|---|
| `speed` | 0.64 |
| `expandSpeed` | 0.92 |
| `mergeStiffnessMul` | 0.78 |
| `mergeDampingMul` | 0.70 |
| `slotStiffnessMul` | 0.92 |
| `slotDampingMul` | 0.90 |
| `maxBoostV` | 1.85 |
| `baseBoostV` | 0.85 |
| `impulseDivisor` | 620 |
| `idleBoostV` | 0.72 |

释放初速度：`computeFusionBoostV(releaseImpulse)` = 无冲量时 `idleBoostV`；否则 `min(maxBoostV, baseBoostV + |releaseImpulse| / impulseDivisor)`（9581–9587）。

### 6.3 弹簧积分公式（原生端照抄）

**统一心跳**（`stepUnifiedPhysics`，10167–10202）

- `rawDt = (now − lastTime) / 1000`；非有限或 ≤ 0 时取 `0.011`。
- 物理步长 `dt = min(0.032, rawDt)`；补间用的墙钟步长 `hbWallDt = min(0.1, rawDt)`。
- 依次调用全部步进函数，任一返回 `true` 就请求下一帧；全部静止时停表、`lastTime` 归零，并触发 `onSettle` 回调。

**归一化开合弹簧**（`stepNormalizedSpring`，10230–10273），`p` 从 0 到 1：

```
dt'       = dt × (sp.speed || 1) × speedScale
closing   = (target == 0)
k         = closing ? stiffness × 0.95 : stiffness
c         = closing ? max(damping × 1.45, 2√k × 1.04) : damping
k, c      再分别乘以调用方的 stiffnessMul / dampingMul
a         = −k (p − target) − c v
v        += a dt'      // 半隐式欧拉，每帧一步
p        += v dt'
closing 时 p < 0 → p = 0 且 v 不为负
完成条件：  |p − target| < 0.0008 且 |v| < 0.003
         或 closing 且 p ≤ 0.0015 且 |v| < 0.02
```

**标量弹簧**（`stepScalarSpring`，10275–10294）：同样的半隐式欧拉，调用方给 `k`、`c`；默认完成阈值 `|p − target| < 0.35`、`|v| < 1.2`（像素级）。

**拖拽跟手弹簧**（`stepDragSprings`，10296–10316）：被拖的那一个 `k = 420, c = 32`，其余 `k = 260, c = 19`；完成阈值 `|x − target| ≤ 0.08`、`|v| ≤ 0.6`。

**软橡皮筋**（`softRubber`，9575–9579）：`sign(val) × limit × (1 − e^(−|val| / (limit × 1.15)))`。

**smoothstep**（9570–9573）：`t = clamp((x − e0)/(e1 − e0), 0, 1)`，返回 `t²(3 − 2t)`。

### 6.4 时长与曲线换算

| 接口 | 规则 | 行号 |
|---|---|---|
| CSS 过渡 | 写成 `calc(<秒> × var(--spring-dur-scale)) var(--spring-ease / --smooth-ease)` | 全文 |
| `window.springT(ms, calm)` | `{ duration: round(ms × durScale), easing: calm ? smoothEase : waapiEase }` | 9692–9695 |
| `window.springD(ms)` | `ms × durScale`（用于延迟、等待） | 9691 |
| `animateWithSpring(el, preset, kf, base, opts)` | `duration = max(90, round(base × durScale))`，曲线 `useSmooth ? smoothEase : waapiEase`，交给 `hbAnimate` | 9697–9705 |

### 6.5 弹簧补间 `hbAnimate`（9707–9975）

把"时长 + 贝塞尔曲线"的动画换成**拟合过的阻尼弹簧**，跑在统一心跳上。

| 项 | 规则 | 行号 |
|---|---|---|
| 支持的属性 | `opacity`、`transform`、`filter`、`scale`、`height`、`translate` | 9857 |
| 回退到原生 WAAPI | 属性不支持、关键帧少于 2、伪元素、`easing: 'linear'`、关键帧首尾不完整、变换函数形状不一致 | 9858–9875 |
| 弹簧参数 | `dur = max(40, duration \|\| 300) / 1000` 秒（未给时长时按 300ms）；`[ζ, Ω] = HB_FIT[preset][calm ? 'smooth' : 'motion']`，当前预设缺失时回落 `apple`；`ω = Ω / dur` | 9878–9881 |
| 每帧步长 | `stepTweens(dt0)` 取 `dt = max(dt0, hbWallDt)`：`dt0` 是物理步长（上限 0.032s），`hbWallDt` 是真实帧间隔（上限 0.1s）。掉帧时补间按墙钟时间推进，与 CSS 过渡和定时器保持同步；弹簧本身靠子步保证稳定 | 9927–9930、10175–10178 |
| 延迟 | `delay` 先从步长里扣除，扣完后剩余部分当作本帧步长 | 9933–9938 |
| `calm` 判定 | `easing === 当前预设的 smoothEase` | 9879 |
| 积分 | 每 4ms 一个子步：`a = −ω²(p − 1) − 2ζω v` | 9941–9949 |
| 完成 | `\|p − 1\| < 0.0006` 且 `\|v\| < 0.01` | 9950 |
| 接续 | 同元素同属性的新补间，从旧补间的**当前值和当前速度**起步，不从头开始 | 9903–9917 |
| `fill` | `forwards` / `both` 时终值保持到 `cancel()` | 9882–9893 |
| 减少动态效果 | 直接 `finish()` | 9921 |

**`HB_FIT`**（9714–9718）

| 预设 | smooth `[ζ, Ω]` | motion `[ζ, Ω]` |
|---|---|---|
| apple | [1, 11.9] | [0.855, 12.2] |
| liquid | [1, 13.6] | [0.795, 13.5] |
| snappy | [1, 14.6] | [0.945, 13.4] |

### 6.6 内容交错显现（`createReveal`，9977–10149）

内容的透明度和位移是**岛自身开合进度 p 的函数**，不用定时器，也不用 CSS 延迟。

| 项 | 规则 | 行号 |
|---|---|---|
| 相位 | 打开时：p < 1 时 `phase = p`；p ≥ 1 后 `phase = 1 + 越过时长(s) × RV_RATE / durScale`，`RV_RATE = 4.4`；相位只增不减 | 9996、10104–10111 |
| 查表曲线 | `lutO = rvEase('smooth')`（透明度永远用 smooth）；`lutT = rvEase(spec.spring ? 'spring' : 'smooth')`（位移按规格选）。曲线离散成 129 点查表 | 9998–10028、10113–10114 |
| 打开时取值 | `o = lutO((phase − a_o) / w_o)`，`t = lutT((phase − a_t) / w_t)` | 10119–10122 |
| 关闭时取值 | `o = 1 − lutO((1 − p) / close[0])`，`t = 1 − lutT((1 − p) / close[1])`：透明度与位移仍各用各的曲线 | 10124–10125 |
| 方向反转防跳变 | 反转后 90ms 内（`now < slewUntil`）每帧变化量限制为 `max(0.0005, dt / 0.05)`，其余时间上限为 9（等于不限） | 10096、10115、10128–10129 |
| 写入死区 | 新值与上次写入值的差，`o` 和 `t` 都不超过 0.002 时本帧不写；首次（`it.o < 0`）必写 | 10130–10131 |
| 写入 | 直接写内联 `opacity`（保留 3 位小数）和 `transform`（`!important`），不写自定义属性（避免每帧重算所有后代样式）；结束后移除，打开态在根上留 `--rv: 1`、`--rt: 1` | 10066–10082 |
| 结束 | 打开且 `phase ≥ 2.7` 且弹簧静止 → 定格为打开；关闭且 `p ≤ 0.0015` 且静止 → 定格为关闭 | 10099–10100 |
| 中途换页 | `playLocal()` 用一根与岛开合同参数的局部弹簧（4ms 子步） | 10056–10061、10087–10093 |

**`RV_SPECS`**（9984–9995）

| 规格 | 透明度 `[a, w]`（按层级 0–5） | 位移 `[a, w]` | 关闭 `[o, t]` | 位移函数 |
|---|---|---|---|---|
| `item` | [−0.04,1.2] [0.125,1.48] [0.445,1.2] [0.715,0.82] [0.875,0.65] [0.95,1.14] | [−0.005,1.59] [0.225,1.59] [0.485,1.51] [0.725,1.13] [0.845,1.28] [0.96,1.59] | [0.17, 0.26] | `translate3d(dx(1−t), dy(1−t), 0)`，`dx/dy` 来自 CSS 变量 `--dx/--dy`；位移曲线用 `spring` |
| `header` | [0.375, 1.22] | [0.4, 1.58] | [0.2, 0.5] | `translateX(6(1−t)px) scale(0.92 + 0.08t)`；曲线 `smooth` |
| `body` | [−0.025, 0.79] | [−0.045, 1.44] | [0.45, 0.45] | `translateY(8(1−t)px) scale(0.98 + 0.02t)`；曲线 `smooth` |

层级取自类名 `stagger-1…5`，无类名为 0（10029）。

---

## 7. 层级（z-index）总表

动态层叠（ZStack 槽位 44 / 48 / 51 / 52 / 54 / 56 / 57 / 58）见 `00` §4.6。下表是样式表里写死的值，按层归并。

| 区间 | 节点（行号） |
|---|---|
| −1 … 3（组件内部） | `#paneControl .cc-conn-ico::before`、`#paneControl .cc-tg-ico::before` −1（6875–6876，图标底色垫在图标下面）；`.inbox-card.mail-skin` −1（7279，邮件 / 待办卡展开时单独的卡面）；`.exit-anim-host::after` 0（5803，其子元素 1，5798）；待办退场的 `.is-ghost` 0（7320）；`.qs-tile::before`、`.list-row::before`、`.win-desktop::after`、`.fusion-subtab-slider`、`.custom-wallpaper-layer`、`.cc-batt-gauge`、`.sfx-surface` 0；`.grain-overlay`、`.dock-ambient-mesh`、`.music-ambient-mesh`、`.proxy-ambient-mesh`、`.seg-btn`、`.ltab-btn`、`.ev-chip`、`.ev-row`、`.win-desktop > main/footer` 等 1；`.morph-island::before`、`.fused-group-ghost`、`.exit-ghost`、`#taskIsland .task-body` 2；`.inbox-card-exiting`、`.gh-cell.selected`、`#taskIsland .task-pill` 3 |
| 5 … 30（岛内层） | `#demoCard` 5（4339）、`.ld-body` 5、`.ev-body` 5、`.ev-pv-stage` 5、`.vinyl-xfade` 5；`.vinyl-shell::after`、`.shared-album-proxy::after` 6；`.dock-body-stage`、`.left-pill-bar`、`.left-expanded-inner`、`.island-inner` 10；`#leftIsland > .la-isl` 11；`.fusion-pill-content`、`.fusion-expanded-body`、`.term-pill-content` 12；`.proxy-mini-status` 14；`.dock-pill-strip`、融合扫光 `::after` 20；`#taskFusedIsland` 22；`#fusedIsland` 24；`.shared-album-proxy` 25；`#rightFusedIsland` 26；`#fusedAlbumProxy` 30 |
| 38 … 49（桌面浮层） | `.clear-glass-lens` 38；`.morph-island::after`、`.demo-dock-pill`、`.ev-scrim` 40；`.import-confirm` 42；`.left-drawer-hotzone` 43；`#leftDrawer` 44；`#centerPeekStrip`、`#rightPeekStrip`、`.drag-tear-hint` 45；`.term-desktop-window`、`#terminalWindowsLayer` 48；`.term-desktop-window.is-focused` 49 |
| 50 … 62（顶层岛与通知） | `.island-anchor`、`.drop-vortex`、`#liquidSkin`、`.tb-root` 50；`.terminal-island` 51；`#islandAnchor`、`.fused-super-island` 52；`.terminal-island.expanded` 53；`#rightDockAnchor`、`.fused-super-island.expanded` 54；`.clip-popover`、`.right-dock-anchor` 55；`.right-drag-tear-hint`、`.ev-panel` 56；`.tb-tip`、`#clipPopover`、`.nt-deck` 60；`#toast`、`#ntToast` 61；`.hud-island` 62 |
| 88 … 120（全屏覆盖） | `.desktop-nightlight-veil` 88；`.desktop-brightness-veil` 90；`.skiper-tooltip` 95；`.vanish-canvas` 96（后来去掉，不移植）；`.power-sim-overlay` 120 |
| 9000+（菜单） | `#trayMenu` 9000（6574）；`#tbMenu` 9001（4639） |

**覆盖关系**（上表同一节点出现两个值时，以这里为准）：

| 节点 | 早先的值 | 最终生效 | 原因 / 行号 |
|---|---|---|---|
| 剪贴板弹层 | `.clip-popover` 55（2216–2239） | **60** | `#clipPopover { z-index: 60 !important; }`（5473） |
| 旧版提示条 `#toast`（9023） | Tailwind `z-50` | **61**，但实际不显示 | `#toast { z-index: 61 !important; }`（5474）；随后 Round 13 用 `#toast { display: none !important; }`（5624）把它整体隐藏，提示统一改走 `#ntToast`。原生端不实现 `#toast` |
| 退场中的邮件卡 | — | **3** | `.inbox-card-exiting { z-index: 3 !important; }`（1796–1798） |
| 右 Dock 锚点 | `.right-dock-anchor` 55（331 起） | **54** | ID 选择器 `#rightDockAnchor`（3685 起）优先级更高 |
| 中置锚点 | `.island-anchor` 50（2165 起） | **52** | `#islandAnchor { z-index: 52; }`（3672） |
| ZStack 管理的 7 组节点（`00` §4.6） | 上表的静态值 | **运行时内联值** | `raise()` 直接写 `el.style.zIndex = SLOTS[i]`（28003），压过所有样式表规则（`!important` 除外）；演示台被触碰时内联 58，否则清空（28006） |

---

## 8. 焦点与可访问性

| 项 | 规则 | 行号 |
|---|---|---|
| 焦点环（初版） | `:where(button, [role="button"], input, [tabindex]):focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }`；`--focus-ring` 在 `:root` 为 `rgba(56,189,248,0.90)`（天蓝） | 85–88、49 |
| 焦点环（定稿，Round 14） | 只给键盘焦点画一圈陶土色环：`#desktopRoot` 内的 `button`、`a[href]`、`select`、`input[type=range]`、`input[type=checkbox]`、`[role=button/tab/switch]`、`[tabindex]:not([tabindex="-1"])` 在 `:focus-visible` 时 `outline: 2px solid var(--focus-ring) !important; outline-offset: 2px`；岛、侧抽屉、搜索面板内的按钮类元素 `outline-offset: 1px`；按钮类元素 `:focus:not(:focus-visible)` 不画环。`--focus-ring` 改为 `#e3a07f`（黑曜石、清透），奶白 `#c9714d` | 6068、6071、6078–6084 |
| 鼠标点出的焦点不画环 | 指针按下时给 `button / [role=button] / [role=tab] / [role=switch] / a[href]` 打 `data-pfocus`；按 `Tab`、方向键、`Home`、`End` 时清除；失焦时清除 | 29480–29496 |
| `Tab` 只走看得见的控件 | 面板收起后仍留在页面里，所以 `Tab` / `Shift+Tab` 由脚本接管：跳过透明、隐藏、被裁掉或停在屏幕外的控件；焦点落在看不见的按钮上时，`Enter` / 空格只放开焦点，不触发它。`[迁移补充建议]` 原生端对收起的面板设 `enabled: false`（或 `activeFocusOnTab: false`）即可 | 29497–29547 |
| 读屏播报 | `p#liveRegion[role=status].sr-only`；右 Dock 的 `announce(msg)` 写入它 | 9024、20332 |
| `.sr-only` | 1 × 1px、`clip: rect(0,0,0,0)`、`margin: -1px` | 164–174 |
| 减少动态效果 | `matchMedia('(prefers-reduced-motion: reduce)')` 写入 `hostState.reducedMotion`（10411、11777）；所有弹簧直接跳到目标值，`hbAnimate` 直接完成；另有 20 余处 `@media (prefers-reduced-motion: reduce)` 把过渡缩到近零 | 10239–10245、9921 |

---

## 9. 性能约定

三件事分开看：**动画费的是显卡和处理器**（9.2），**图片和整屏画面费的是内存**（9.3），**做没做到要量**（9.4）。9.2 里网页原型的数字是实测；标 `[迁移补充建议]` 的是原生端的做法，还没有在实机上试过。

### 9.1 通用约定

| 约定 | 依据 |
|---|---|
| 动画只改 `transform` / `opacity`（交错显现写内联属性，不写自定义属性） | 10066；Round 24 注释（6871） |
| 每个面板先构建、测量一次，再入场；物理帧内不做强制同步布局 | 物理模块注释 9566–9568；通知卡片注释 27145–27148 |
| 面板高度用 `ResizeObserver` 缓存，帧内只读缓存 | `observePanelHeight` / `getCachedPanelHeight`（9635–9675） |
| 运动中冻结 HitRect 同步，静止后再发 | 11896–11899 |
| 动画中暂停混合模式 / 降阴影（原生运行时） | 143–157：`.is-animating` 时 `transition: none`，阴影收紧为 `0 10px 24px rgba(0,0,0,0.56) + 两道内高光`，`::before` 改 `normal` 混合，颗粒层透明 |
| 原生运行时关闭所有 `backdrop-filter` | 122–141（岛、HUD、剪贴板弹层、导入确认、撕开提示、Tooltip、终端窗口、电源模拟） |
| 原生运行时隐藏演示元素 | 99–120：壁纸伪元素、自定义壁纸层、试镜胶囊、演示台、旧底栏、亮度 / 夜灯遮罩、`[data-mail-only]`、`[data-fcitx-only]`；`#toast` 改 `bottom: 16px` |
| 原生运行时隐藏侧抽屉 | 4955–4956：`html[data-runtime="tauri"] #leftDrawer, #leftDrawerHotzone { display: none !important; }`。原生端不继承这条（侧抽屉要落地，见 `00` §4.9.4） |
| 新面板默认顺滑：预渲染、不做实时模糊、只动 transform / opacity；用户使用高刷新率屏幕 | 项目约定（与上面各条一致） |
| 停在屏幕外的面板保持已绘制，打开时只移动一张画好的画面（侧抽屉，Round 61） | 7391–7419；首次加载后空闲时逐页预热 29393–29406。原生端对应：面板的 `visible` 保持为真、移到屏幕外，不要每次打开才创建 `[迁移补充建议]` |
| 展开 / 收起列表卡片时，卡面单独成一张图，内容用裁剪露出，下面的卡片只做位移；整个过程只排一次版 | 邮件 22937–23035、待办 28927–29022 |
| 两个大面板不在同一帧起步：后动的一方延后两帧 | 16300、20882 |

### 9.2 一直在动的东西

**问题**：一个东西只有几个像素，但它每动一下，所在的岛连同后面的玻璃都要重画。跟着屏幕刷新率动，就是每秒重画几百次。

原型改之前和之后（2026-12-26 实测：2560 × 1440，每秒约 240 帧，后台浏览器）：

| 状态 | 页面每秒的处理时间 | 显卡占用 | 原因 |
|---|---|---|---|
| 什么都不动 | 约 10 毫秒 | 1% 以下 | 对照 |
| 一个任务在跑，岛收着 | 337 → 54 毫秒 | 96% → 5% | 进度环和进度条接力式过渡 |
| 录屏，岛收着 | — → 18 毫秒 | 96% → 14% | 6px 的红点在呼吸 |
| 放歌，岛收着 | 114 → 64 毫秒 | 97% → 20% | 三根 2.5px 的电平条 |
| 音乐卡片开着 | 136 → 71 毫秒 | 97% → 31% | 电平条、环境光 |
| 下载控制台开着 | 297 → 45 毫秒 | 98% → 23% | 曲线每帧重画，加上面第一条 |
| 复制控制台开着 | 314 → 68 毫秒 | 99% → 34% | 同上 |
| 录屏控制台开着 | 375 → 69 毫秒 | 94% → 39% | 同上，加红点 |

显卡占用会随显卡的工作频率变，只用来比较前后；换到实机要重新量。

**三条规矩**

1. **循环动画切成台阶。** 曲线不变，只是分成 n 级，两级之间值不变，就不用重画。第 k 级（从 0 数）的值 = `曲线((k + 0.5) ÷ n)`，第一级固定为 0，最后一级固定为 1。
2. **不用接力式的过渡。** 每 0.25s 更新一次、每次滑 0.32s，前一段没走完后一段又开始，等于永远在动。改成自己小步挪，每步不到 1px。
3. **流动的画面按速度定次数。** 每次移动约 1px 就够，再多看不出来。开合、拖动、按键、变色不受这条限制，照样跟满刷新率。

**每样东西画几次**

| 东西 | 一个周期 | 分几级 | 大约每秒几次 | 状态 |
|---|---|---|---|---|
| 录屏红点呼吸 | 1.6s | 来、回各 16 | 20 | 已改 · `--breathe` |
| 终端忙标记 | 0.86s | 来、回各 16 | 37 | 已改 · `--breathe` |
| 终端光标闪烁 | 1.35s | 只在变淡、变亮时各 7 | 10 | 已改 · `--breathe-fast` |
| 代理绿点脉冲 | 2.2s | 扩散 22，其余不动 | 10 | 已改 · `--ripple` |
| 电平条 | 0.8s | 来、回各 12 | 30 | 已改 · `--breathe-eq`；三根的延迟 0 / 0.2333 / 0.4333s 都是整级数，同一拍一起画，否则次数乘 3 |
| 音乐卡片环境光 | 4.2s | 来、回各 42 | 20 | 已改 · `--breathe-slow` |
| 任务进度环 | — | 小步挪 | 8 | 已改 · `creep` |
| 任务进度条 | — | 小步挪，只在列表看得见时 | 16 | 已改 · `creep` |
| 控制台画面 | — | 按速度 | 复制、录屏 60；下载 30；编译 24；指令 8 | 已改 · `PACE` |
| 抽屉活力图的下落字符 | — | 按速度 | 60 | 以前已限 |
| 唱片转动 | 28°/s | 按速度：边缘每秒走 23px | 30 | 原型没改，原生端照这个做 `[迁移补充建议]` |
| 剪贴板搜索框光标、代理超时呼吸、加载圈 | 1.05 / 1.8 / 0.65s | 来、回各 16；加载圈每圈 24 | 30 / 18 / 37 | 原型没改，原生端照这个做 `[迁移补充建议]` |

**看不见就停**：岛收起、面板关上、被全屏窗口盖住、锁屏、屏幕关闭时，对应的循环全部停掉，不是藏起来。Qt 文档写明，不可见的元素如果还活着，它的动画和绑定仍在计算。

**原生端的写法** `[迁移补充建议]`

```qml
// Breathing.qml：按固定次数更新的来回循环，代替 loops: Animation.Infinite
import QtQuick

Timer {
    property int period: 1600     // 一个来回，毫秒
    property int steps: 32        // 一个来回画几次
    property int n: 0
    property real value: 0        // 0 → 1 → 0，已带缓入缓出
    interval: period / steps
    repeat: true
    running: false                // 使用处绑定：看得见 && 正在录屏
    onTriggered: {
        n = (n + 1) % steps
        const k = n / steps * 2
        const x = k < 1 ? k : 2 - k
        value = x * x * (3 - 2 * x)
    }
}
```

- 同一个岛里有几样东西一起循环时，共用一个 `Timer`，不要各走各的。
- 循环里只改 `opacity`、`scale`、`rotation`、`x`、`y`，不改尺寸和文字。
- Qt 文档没有说明"改一个小地方会不会重画整个窗口"。先按最坏的情况（整屏重画）设计，到实机上用 `QSG_VISUALIZE=changes` 看实际重画了哪里。

### 9.3 内存 `[迁移补充建议]`

**动画本身几乎不占内存。** 一张画布的大小 = 宽 × 高 × 4 字节：控制台的画面 272 × 88，约 0.1 MB。原型里连续开关控制台 80 次，页面元素的数量回到原位，没有发现泄漏；浏览器总内存涨了约 30 MB，左键打开普通列表也涨这么多，是浏览器自己的缓存。

真正占内存的：

| 东西 | 大小（算出来的） | 怎么做 | 在哪一轮 |
|---|---|---|---|
| 铺满屏幕的窗口 | 2560 × 1440 一张 14.7 MB，通常备 2–3 张 | 长期存在的只有两层：岛的画布、壁纸。需要第三层（全屏时的提示，Round 11 §5.3）时临时创建，用完销毁 | 1、11 |
| 壁纸 | 8K 原图 133 MB；按屏幕尺寸读 14.7 MB | `sourceSize` 设为屏幕尺寸。淡入换图时短暂有两张，换完立刻放掉旧的 | 11 |
| 专辑封面 | 3000 × 3000 原图 36 MB；按 192 × 192 读 0.15 MB | `sourceSize` 设为显示尺寸的 2 倍（唱片 96，读 192）；取主色也用这张小图；只留当前和正在换掉的 | 2、3 |
| 剪贴板图片 | 一张 4K 截图 33 MB | 列表里读 60 × 60；悬停预览读到显示宽度的 2 倍；预览关上就销毁。原图只在硬盘上 | 9 |
| 搜索预览 | 同上 | 同一时间只有一个预览；PDF 首页按显示宽度出图；换一条时先放掉上一个 | 10 |
| 文件索引 | 30 万个文件，每条路径按 100 字节算，约 30 MB | 单独进程，不放进界面里；跳过 `.cache`、`node_modules`、`.git`、回收站 | 10 |
| 提前画好的抽屉、搜索面板 | 抽屉四页约 9 MB | 留着，用这点内存换打开时不卡 | 9、10 |
| 单独的进程 | 每个进程都要各带一份 Qt | 壁纸进程先单独量；超过 100 MB 就改用 `swaybg`（没有换图淡入）。锁屏进程只在锁屏时启动 | 11 |

**图片**
- `Image` 一律写 `sourceSize`。只写 `width`、`height` 不省内存，那只是把大图缩小了显示。
- 大图、只用一次的图写 `cache: false`；小图标保持默认，同一来源只存一份。
- 本地图片写 `asynchronous: true`，在别的线程里读，不卡动画。

**面板**
- `visible: false` 不释放内存。不常用的面板放进 `LazyLoader`：`active: false` 会销毁里面的东西，下次重新创建；`loading: true` 可以在空闲时提前创建，打开时不卡。
- 留着不销毁的：各个岛、抽屉、搜索面板。用完销毁的：右键控制台、悬停预览、剪贴板弹层、导入确认、设置面板。液态连接平时 `visible: false`，不销毁（Round 6 §5.3），合和撕时才不会慢半拍。
- `layer.enabled` 会多占一张"宽 × 高 × 4"的画布，只在效果进行时打开，结束就关。静止时整个程序里打开的不超过 3 处。

**列表和记录**
- 列表用 `ListView`，只创建看得见的行，`cacheBuffer` 不超过一屏。
- 终端输出在界面里最多 400 行，记录文件最多 20 MB（Round 4 已定）。下载曲线只留最近 14 秒。任何"越用越长"的数组都要写上限。

**目标**（没有实测过，第一次在实机上量完底数后再校准）

| 项目 | 目标 |
|---|---|
| 全部模块做完，空闲时的内存 | 岛的进程 300 MB 以内 |
| 开机用了一天 | 400 MB 以内 |
| 同一个面板反复开关 100 次 | 增长 20 MB 以内，而且后 50 次比前 50 次涨得少 |
| 显存 | 300 MB 以内 |
| 什么都不动时的处理器 | 1% 以内 |
| 放歌、录屏或跑一个任务，岛收着 | 处理器 5% 以内 |

参考：Dux Desktop 公布的数字，用 Quickshell 时空闲内存 372 MB、显存 398 MB，换成自己的程序后 224 MB 和 259 MB（<https://linuxiac.com/dux-desktop-2-2-drops-quickshell/>，没有说明怎么量的）。

### 9.4 怎么量

**内存和处理器**：`bash scripts/shell-cost.sh 60` 记一分钟，脚本已经在仓库里。它先找正在跑的试验版，再找日常版。读的是 PSS（和别的程序共用的部分按份数分摊），比 `top` 里的数字准。2026-12-26 在 Ubuntu 26.04 的 WSL 里用一个会涨内存的假程序试过，内存、处理器、增长都对；找岛的进程和显存那一行没有试过。

**每次量的步骤**

1. 登录后等 2 分钟，不碰，记 60 秒：这是空闲。
2. 打开这个模块要测的状态（放歌、录屏、跑一个任务），岛收着，记 60 秒。
3. 反复开关这个模块的面板 100 次，再等 1 分钟，看增长。
4. 换到上一次提交，照样做一遍，两次相减才是这个模块的占用。

**画了多少次**：`QSG_RENDER_TIMING=1 qs` 会打印每次渲染的耗时，数一秒有多少行（输出的样子到实机上先看一眼）。静止时应该是 0；只有循环动画时应该和 9.2 的表差不多；出现几百行，就是有东西跟着刷新率在跑。

**画了哪里**：`QSG_VISUALIZE=changes qs`，变化的地方会闪色。只有红点在动时，不应该看到整个岛在闪。

**显卡**：独显看 `nvidia-smi dmon`，核显看 `intel_gpu_top`（包名 `intel-gpu-tools`）。这台电脑两块显卡都有，先确认岛在用哪一块。

### 9.5 每个模块做完时

量完把数字填在这里。超过上限就先查原因，不要接着做下一个。

| 模块 | 内存上限（比做之前多） | 空闲内存 | 开关 100 次后增长 | 岛收着时处理器 |
|---|---|---|---|---|
| 空壳（Goal 0 做完时，见 `round-00-shell.md`） | 先量，作为底数 | | | |
| 1 应用任务栏 | 15 MB | | | |
| 2 中置左岛 | 15 MB | | | |
| 3 代理岛 | 10 MB | | | |
| 4 终端岛 | 15 MB | | | |
| 5 右侧 Dock | 15 MB | | | |
| 6 岛间融合 | 5 MB | | | |
| 7 任务岛 | 10 MB | | | |
| 8 通知 | 10 MB | | | |
| 9 右缘侧抽屉 | 30 MB | | | |
| 10 搜索与预览 | 25 MB（索引进程另算，60 MB） | | | |
| 11 桌面舞台 | 10 MB（壁纸进程另算，100 MB） | | | |

超了的时候按这个顺序查：没写 `sourceSize` 的图片 → 没销毁的面板 → 没上限的列表 → 忘了关的 `layer.enabled` → 多开的进程。

---

## 10. 光晕开关

存储：`localStorage['dock.glowOff']`，JSON 对象，键为 `music` / `play` / `timeout`，值为 `true` 表示关闭（30023–30050）。关闭时在 `#desktopRoot` 上加 `no-glow-<键>`，按钮 `aria-pressed="false"`、状态文字"关"、`opacity 0.72`。

| 类名 | 效果 | 行号 |
|---|---|---|
| `no-glow-music` | 隐藏 `.music-ambient-mesh` | 2904 |
| `no-glow-play` | 有音乐的左岛恢复普通边框：黑曜石 `var(--glass-border)` + `--halo-tint: rgba(148,163,184,0.34)`；奶白 `var(--cr-line)` + `rgba(201,113,77,0.22)` | 2905–2906 |
| `no-glow-timeout` | 代理岛 `fault-pulse` 停止；超时态 `--halo-tint` 恢复默认；代理环境光与融合代理光透明；左岛恢复基座边框与阴影（奶白用奶白阴影） | 2907–2919 |

---

## 11. Ubuntu 落地映射（Quickshell / Qt Quick）

| 原型 Token / 机制 | 原生落地 | 备注 |
|---|---|---|
| `--cr-*`、`--glass-*` 等颜色 | 一个 QML 单例 `Theme.qml`，按材质分组 | QML 的 8 位颜色写成 `#AARRGGBB`，透明度在最前面，和 CSS 相反，也可用 `Qt.rgba()`；带角度的渐变用 `QtQuick.Shapes` 的 `LinearGradient`（`Rectangle` 自带的渐变只有横竖两个方向）；oklab 插值 `[迁移补充建议]` 预先把渐变采样成多个 sRGB 色标 |
| 材质切换 | 配置项 `material = "cream" \| "obsidian"`，运行中可热切换 | 原型两种运行时默认值不同（§1）`[迁移补充建议]` |
| `backdrop-filter` | 岛进程无法读取背后像素：奶白直接用 `--cr-fill`（0.96 不透明度）纯色近似；黑曜石用 `--glass-bg` 近似；清透材质依赖背景采样，**不做原生落地**，只保留为演示 | `[迁移补充建议]` 合成器支持时可以只要普通模糊（`00` §4.10），清透的边缘折射做不到 |
| 颗粒层 `.grain-overlay` | 128 × 128 噪点纹理平铺，透明度按材质取 0.025 / 0.018 / 0.012 | 混合模式 `overlay` / `multiply` 需自写着色器（`ShaderEffect`）`[迁移补充建议]` |
| 阴影（外阴影） | Qt Quick 的 `RectangularShadow`（Qt 6.9 起）每个只画一层外阴影，参数与 CSS `box-shadow` 相近（颜色、偏移、扩散、模糊）。原型的岛阴影是多层的，收起和展开还不同：奶白收起 `0 1px 2px rgba(80,60,30,0.06), 0 8px 24px rgba(80,60,30,0.10), 0 22px 48px rgba(80,60,30,0.08)`（5010–5014）；奶白展开 `0 1px 2px rgba(80,60,30,0.06), 0 14px 34px rgba(80,60,30,0.13), 0 34px 70px rgba(80,60,30,0.10)`（5022–5026）；黑曜石 `0 28px 68px rgba(0,0,0,0.72), 0 8px 22px rgba(0,0,0,0.52)`（§1.1） | `[迁移补充建议]` 每层阴影用一个叠在岛下方、同尺寸同圆角的 `RectangularShadow` 来叠出，模糊值要在实机上对照原型校准；收起 ↔ 展开时各层的偏移、模糊、透明度随开合进度 p 插值，不能只取最大的一层 |
| 阴影（顶部内高光） | 原型每个材质都有 `inset 0 1px 0`：奶白收起 `rgba(255,255,255,0.85)`、展开 `0.9`；黑曜石 `var(--glass-highlight)` 外加底部 `inset 0 -1px 0 rgba(255,255,255,0.05)` | `[迁移补充建议]` `RectangularShadow` 画不出内阴影：在岛的圆角内侧顶边画一条 1px 的线（放进 Quickshell 的 `ClippingRectangle` 里按圆角裁剪），或写一个 `ShaderEffect`；不能用边框代替，边框会画满四周 |
| 图标 | `components/IconTile.qml`，画法、颜色、图形见 §5.4 | 图形由 `scripts/export-glyphs.mjs` 从原型导出 |
| `LAYOUT_TOKENS` | 原样搬到 QML 单例 `Layout.qml`；Qt Quick 的坐标本身就是逻辑像素，缩放由 Qt 处理 | |
| `SPRING_PROFILES` / `FUSION_SPRING_TUNING` / `HB_FIT` / `RV_SPECS` | 原样搬到 `Motion.qml` 单例；积分函数按 §6.3、§6.5 逐行移植（半隐式欧拉，补间 4ms 子步）；交错显现按 §6.6 移植 | 帧时钟来自 `FrameAnimation`（Qt 6.4 起），用它的 `frameTime`；不要改用 QML 自带的 `SpringAnimation`，公式不同，手感会变 |
| CSS `transition: Xs × dur-scale` | 统一改用 `hbAnimate` 同款拟合弹簧（`HB_FIT`），`ω = Ω / (X × durScale)`；曲线为 `--smooth-ease` 的过渡取 `smooth` 一组参数，其余取 `motion` 一组 | 随时间推进的过渡不再用贝塞尔曲线 |
| 交错显现的曲线 | **保留贝塞尔曲线**：把当前预设的 `cssEase`、`smoothEase`（§6.1）各离散成 129 点查表，`lutO` 用 `smoothEase`，`lutT` 按规格用 `cssEase` 或 `smoothEase`（§6.6） | 交错显现的输入是岛的开合进度 p，不是时间，所以不能换成弹簧。原型每帧按当前预设取曲线，查表按曲线字符串缓存（`rvEase`，9998–10002），切换预设后自动用上新曲线的表；曲线解析失败时回落 `cubic-bezier(0.22,1,0.36,1)`（10004） |
| `prefers-reduced-motion` | GSettings `org.gnome.desktop.interface enable-animations` | `[迁移补充建议]` |
| 焦点环 / 读屏 | 自绘焦点环（2px `--focus-ring`）；读屏信息用 Qt Quick 的 `Accessible` 属性提供 | 需要 Quickshell 0.3.2 以上；实际效果需单独评估 `[迁移补充建议]` |
| 字体 | 打包 Inter，中文回退 Noto Sans CJK SC | `[迁移补充建议]` |
| 层级（§7） | 同一 surface 内按绘制顺序；ZStack 的组顺序决定绘制顺序 | 全屏遮罩（亮度、夜灯）交给系统，见 Round 11 |
