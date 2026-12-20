# MacKeyboard

让 Android 平板原装键盘用上 Mac 习惯的拇指位快捷键：空格旁的 `Alt` 变成 `Ctrl`，拇指一搭就能复制、粘贴。

Swap Ctrl and Alt on an Android tablet keyboard so the thumb-position keys next to the space bar act as Ctrl — Mac-style copy/paste on Android.

## 问题

OPPO Pad 4 Pro 原装智能触控键盘底行是：

```text
Ctrl | 搜索 | AI | Alt | 空格 | Alt | Ctrl | 方向键
```

Android 的复制粘贴是 `Ctrl+C/V`，而 `Ctrl` 在最角落，要用小指去够；Mac 用户习惯的拇指位（空格旁）在这块键盘上是 `Alt`，按 `Alt+C` 什么都不会发生。

## 做法

把左右两侧的 `Ctrl` 与 `Alt` 互换，只改四个扫描码的映射，其余按键（包括搜索键、AI 键）不动：

| 物理按键 | 交换后发送 |
|---|---|
| 左角 `Ctrl` | `Alt` |
| 左拇指位 `Alt`（空格左） | `Ctrl` |
| 右拇指位 `Alt`（空格右） | `Ctrl` |
| 右角 `Ctrl` | `Alt` |

效果：

- 拇指位 `Alt+C/V/X/Z/A` = 复制 / 粘贴 / 剪切 / 撤销 / 全选，和 Mac 上 `Cmd+C/V/X/Z/A` 的手位一致
- 副作用：Android 的 `Alt+Tab` 切应用移到角落键，即角落 `Ctrl+Tab`

实现是一个标准的 Android 键盘布局包（keyboard layout APK）：一个回答 `QUERY_KEYBOARD_LAYOUTS` 的 receiver 加一份 `.kcm`（Key Character Map，键字符映射）布局文件。无任何权限，无可执行逻辑。核心改动只有四行，见 [`layout/swap-ctrl-alt.kcm`](layout/swap-ctrl-alt.kcm)；打包进 APK 的完整布局是 AOSP（Android Open Source Project，安卓开源项目）英文（美国）布局加这四行，见 [`layout/oppo-pad-mac-layout.kcm`](layout/oppo-pad-mac-layout.kcm)。

## 安装使用

1. 先看系统有没有现成开关：设置里搜「物理键盘」「实体键盘」或「辅助键」，部分 Android 14+ 系统（含部分 ColorOS 版本）自带修饰键互换，有就直接用系统的，不用装这个包。
2. 没有的话，安装本项目构建出的 APK（见下「自己构建」；APK 不随仓库分发）。
3. 连接键盘后，到 设置 → 物理键盘（或实体键盘）→ 选择你的键盘 → 键盘布局，选 `ExKeyMo Layout`。
4. 验证：选中一段文字，拇指位 `Alt+C` 再 `Alt+V`，能复制粘贴即生效。

注意事项：

- 磁吸连接和蓝牙连接可能被系统当作两台键盘，需要分别选布局；换连接方式后快捷键不灵，先检查布局还在不在。
- 若布局列表里没有 `ExKeyMo Layout`，可能是系统对布局包的发现方式不同，欢迎提 issue 并注明设备与系统版本。
- 扫描码用的是标准 Linux evdev 编码（左 Ctrl=29、左 Alt=56、右 Ctrl=97、右 Alt=100）。个别键盘若不走标准编码，需要改 [`layout/swap-ctrl-alt.kcm`](layout/swap-ctrl-alt.kcm) 里的数字重新构建。
- 回滚：布局切回 English (US)，或直接卸载这个 APK。

## 自己构建

打包与签名用开源的 [ExKeyMo](https://github.com/ris58h/exkeymo) 静态构建器（Unlicense 许可），本仓库不 vendoring 它的代码：

```bash
git clone https://github.com/ris58h/exkeymo
EXKEYMO_DIR=./exkeymo node build/build-apk.mjs
# 输出 dist/OPPO-Pad-Mac-Keyboard-Alt-Ctrl-Swap.apk
```

签名是 ExKeyMo 的通用 v1（JAR）签名，证书信息为 Unknown，安装时 Android 可能弹未知来源或 Play Protect 提示，属正常现象；介意的话可自行重新签名。

## 适用范围

- 为 OPPO Pad 4 Pro 原装智能触控键盘制作，作者自用正常。
- 原理上适用于任何底行是 `Ctrl … Alt | 空格 | Alt … Ctrl` 且走标准扫描码的 Android 物理键盘。

## 许可

- 本项目自有代码与文档：MIT，见 [LICENSE](LICENSE)。
- `layout/oppo-pad-mac-layout.kcm` 基于 AOSP 的 `english_us.kcm`，保留其 Apache License 2.0 版权头。
- 构建工具 ExKeyMo 为 Unlicense，未包含在本仓库中。
