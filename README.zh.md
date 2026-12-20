# MacKeyboard

[English](README.md) | 简体中文

让 OPPO Pad 4 Pro 原装智能触控键盘用上 Mac 习惯的拇指位快捷键，同时尽量保留 ColorOS/Android 原有系统快捷键。

## 问题

键盘底行是：

```text
Ctrl | 搜索（四方格 Meta 键） | AI | Alt | 空格 | Alt | Ctrl | 方向键
```

Android 的复制粘贴是 `Ctrl+C/V`，而 `Ctrl` 在最角落；Mac 用户习惯的拇指位（空格旁）在这块键盘上是 `Alt`，按 `Alt+C` 什么都不会发生。

简单把 Ctrl 与 Alt 互换能解决复制粘贴，但会破坏系统自己的快捷键（`Alt+Tab` 最近任务、`Meta+D` 回主屏幕等都会移位或失效）。下面推荐的布局避开了这个问题。

## 推荐布局：定制版

文件：[`layout/oppo-pad-mac-layout-custom.kcm`](layout/oppo-pad-mac-layout-custom.kcm)

关键技巧：左拇指位 `Alt` 发送**右 Ctrl**，右角 `Ctrl` 发送**左 Ctrl**。这样拇指位修饰键在 KCM（Key Character Map，键字符映射）文件里可被唯一识别为 `rctrl`，拇指位组合键可以有独立行为，又不影响角落 Ctrl 组合键。右拇指位 `Alt`、左角 `Ctrl`、搜索/Meta 键和 AI 键均不动。

最终快捷键（左拇指位 `Alt` 指空格左边的键）：

| 快捷键 | 功能 |
|---|---|
| `Alt+C/V/X/Z/A/S/B` | 复制 / 粘贴 / 剪切 / 撤销 / 全选 / 保存 / 加粗（普通 Ctrl 编辑快捷键） |
| `Alt+Tab` | 最近任务 |
| `Alt+D` | 回主屏幕 |
| `Alt+L` | 锁屏 |
| `Alt+删除` | 返回上一级 |
| `Alt+F` | 发送 `F13` 作为哨兵键，需配合 [Key Mapper](https://github.com/keymapperorg/KeyMapper) 映射到文件管理（Android 没有文件管理键码，布局本身打不开）。不装 Key Mapper 时继续用 `Meta+F`。 |
| 角落 `Ctrl+S` | 全局搜索 |
| `Meta+…` | 原有系统快捷键全部保留（`Meta+D` 主屏幕、`Meta+A` 截屏、`Meta+F` 文件管理、`Meta+/` 快捷键列表等） |
| 右 `Alt+Tab` | 最近任务（原有） |

已在作者的 OPPO Pad 4 Pro 上实测：拇指位复制粘贴、`Alt+D` 回主屏幕、`Alt+Tab` 最近任务（重新连接键盘后生效，见安装注意事项中的缓存说明）。

## 其他布局变体

| 文件 | 行为 | 代价 |
|---|---|---|
| [`layout/oppo-pad-mac-layout-custom.kcm`](layout/oppo-pad-mac-layout-custom.kcm) | 上面的推荐布局 | `Alt+F` 需 Key Mapper |
| [`layout/oppo-pad-mac-layout-thumb-system.kcm`](layout/oppo-pad-mac-layout-thumb-system.kcm) | 拇指位 `Alt` 另别名 `Q` 应用抽屉、`N` 通知、`B` 浏览器、`E` 邮件、`S` 搜索 | 失去拇指位 `Ctrl+B` 加粗、`Ctrl+S` 保存等 |
| [`layout/oppo-pad-mac-layout-left-alt.kcm`](layout/oppo-pad-mac-layout-left-alt.kcm) | 仅左拇指位 `Alt` 变 `Ctrl`，其余原样 | `Alt+Tab` 最近任务只剩右 `Alt` |
| [`layout/oppo-pad-mac-layout.kcm`](layout/oppo-pad-mac-layout.kcm) | 左右两侧 Ctrl/Alt 全互换（核心改动见 [`layout/swap-ctrl-alt.kcm`](layout/swap-ctrl-alt.kcm)） | 原有系统快捷键基本失效 |

所有变体包名相同，安装新版覆盖旧版，布局选择保持不变。

## 实现原理

实现是一个标准的 Android 键盘布局包（keyboard layout APK）：一个回答 `QUERY_KEYBOARD_LAYOUTS` 的 receiver 加一份 `.kcm` 布局文件。无任何权限，无可执行逻辑。每份布局文件都是 AOSP（Android Open Source Project，安卓开源项目）英文（美国）布局加上上述改动。KCM 的 `replace` 行为会剥掉所列修饰键、发出干净的替换键码，拇指位组合键就是这样变成 `HOME`、`APP_SWITCH`、`POWER`、`BACK`、`SEARCH` 和 `F13` 哨兵键的。

## 安装使用

1. 先看系统有没有现成开关：设置里搜「物理键盘」「实体键盘」或「辅助键」，部分 Android 14+ 系统（含部分 ColorOS 版本）自带修饰键互换，有就直接用系统的，不用装这个包。
2. 没有的话，安装本项目构建出的 APK（见下「自己构建」；APK 不随仓库分发）。
3. 连接键盘后，到 设置 → 物理键盘（或实体键盘）→ 选择你的键盘 → 键盘布局，选 `ExKeyMo Layout`。
4. 验证：选中一段文字，拇指位 `Alt+C` 再 `Alt+V`，能复制粘贴即生效。

注意事项：

- **覆盖安装新版布局后，必须重新连接一次键盘**（拆下重新磁吸，或把布局切到 English (US) 再切回）。系统会缓存旧布局文件，不重连的话新加的别名看起来不生效。
- 磁吸连接和蓝牙连接可能被系统当作两台键盘，需要分别选布局；换连接方式后快捷键不灵，先检查布局还在不在。
- 若布局列表里没有 `ExKeyMo Layout`，可能是系统对布局包的发现方式不同，欢迎提 issue 并注明设备与系统版本。
- 扫描码用的是标准 Linux evdev 编码（左 Ctrl=29、左 Alt=56、右 Ctrl=97、右 Alt=100）。个别键盘若不走标准编码，需要改布局文件里的 `map key` 数字重新构建。
- 回滚：布局切回 English (US)，或直接卸载这个 APK。

## 自己构建

打包与签名用开源的 [ExKeyMo](https://github.com/ris58h/exkeymo) 静态构建器（Unlicense 许可），本仓库不 vendoring 它的代码：

```bash
git clone https://github.com/ris58h/exkeymo
# 推荐定制版（默认）：
EXKEYMO_DIR=./exkeymo node build/build-apk.mjs
# 输出 dist/OPPO-Pad-Mac-Keyboard-Custom.apk

# 其他变体：
EXKEYMO_DIR=./exkeymo node build/build-apk.mjs layout/oppo-pad-mac-layout-left-alt.kcm dist/OPPO-Pad-Mac-Keyboard-LeftAlt-Ctrl.apk
```

签名是 ExKeyMo 的通用 v1（JAR）签名，证书信息为 Unknown，安装时 Android 可能弹未知来源或 Play Protect 提示，属正常现象；介意的话可自行重新签名。

## 适用范围

- 为 OPPO Pad 4 Pro 原装智能触控键盘制作，作者自用正常。
- 原理上适用于任何底行是 `Ctrl … Alt | 空格 | Alt … Ctrl` 且走标准扫描码的 Android 物理键盘。

## 许可

- 本项目自有代码与文档：MIT，见 [LICENSE](LICENSE)。
- `layout/oppo-pad-mac-layout*.kcm` 基于 AOSP 的 `english_us.kcm`，保留其 Apache License 2.0 版权头。
- 构建工具 ExKeyMo 为 Unlicense，未包含在本仓库中。
