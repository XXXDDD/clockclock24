# 30 editions · 30 款时阵

![30 Shizhen clocks rendered at 12:34 · 30 款时阵同时显示 12:34](media/editions.jpg)

Use the ID as `edition` in [an embedded clock](embedding.md). Select a model for its code or a preset for its design notes.

[嵌入网页](embedding.md)时把 ID 填入 `edition`。点击型号查看代码，点击预设查看设计依据。

```js
preview.updateConfig({ edition: 'amt72v-black' })
```

## Landscape · 横屏

| Model · 型号 | Preset · 预设 | ID |
| --- | --- | --- |
| [ClockClock 24](../src/models/clockclock24/model.js) | [White](../src/models/clockclock24/white/design.md) | `clockclock24-white` |
|  | [White Sterling](../src/models/clockclock24/white-sterling/design.md) | `clockclock24-white-sterling` |
|  | [White Gold](../src/models/clockclock24/white-gold/design.md) | `clockclock24-white-gold` |
|  | [Black](../src/models/clockclock24/design.md) | `clockclock24` |
|  | [Black Sterling](../src/models/clockclock24/black-sterling/design.md) | `clockclock24-black-sterling` |
|  | [Black Gold](../src/models/clockclock24/black-gold/design.md) | `clockclock24-black-gold` |
|  | [Pinakin Neela](../src/models/clockclock24/pinakin-neela/design.md) | `clockclock24-pinakin-neela` |
|  | [Pinakin Hara](../src/models/clockclock24/pinakin-hara/design.md) | `clockclock24-pinakin-hara` |
|  | [Bjarke Ingels · Sunset Dune](../src/models/clockclock24/bjarke-ingels/design.md) | `clockclock24-bjarke-ingels` |
|  | [Dada Blue](../src/models/clockclock24/dada-blue/design.md) | `clockclock24-dada-blue` |
| [ClockClock L](../src/models/clockclockl/model.js) | [Tidal](../src/models/clockclockl/design.md) | `clockclockl` |
| [A million Times 72](../src/models/amt72/model.js) | [White Sterling](../src/models/amt72/white-sterling/design.md) | `amt72-white-sterling` |
|  | [White](../src/models/amt72/white/design.md) | `amt72-white` |
|  | [Black Sterling](../src/models/amt72/black-sterling/design.md) | `amt72-black-sterling` |
|  | [Black](../src/models/amt72/design.md) | `amt72` |
| [A million Times 96](../src/models/amt96/model.js) | [Bjarke Ingels](../src/models/amt96/design.md) | `amt96` |
| [A million Times 120](../src/models/amt120/model.js) | [Tidal](../src/models/amt120/tidal/design.md) | `amt120-tidal` |
|  | [White](../src/models/amt120/white/design.md) | `amt120-white` |
|  | [Black](../src/models/amt120/design.md) | `amt120` |
| [A million Times 144](../src/models/amt144/model.js) | [White](../src/models/amt144/white/design.md) | `amt144-white` |
|  | [Black](../src/models/amt144/design.md) | `amt144` |
| [A million Times 288](../src/models/amt288/model.js) | [White](../src/models/amt288/design.md) | `amt288` |
|  | [Black](../src/models/amt288/black/design.md) | `amt288-black` |

## Portrait · 竖排

| Model · 型号 | Preset · 预设 | ID |
| --- | --- | --- |
| [A million Times 72v](../src/models/amt72v/model.js) | [Tidal](../src/models/amt72v/tidal/design.md) | `amt72v-tidal` |
|  | [White](../src/models/amt72v/white/design.md) | `amt72v-white` |
|  | [Black](../src/models/amt72v/black/design.md) | `amt72v-black` |
|  | [Black Sterling](../src/models/amt72v/design.md) | `amt72v` |

## Circular · 圆形

| Model · 型号 | Preset · 预设 | ID |
| --- | --- | --- |
| [ClockClock 9](../src/models/clockclock9/model.js) | [White](../src/models/clockclock9/design.md) | `clockclock9` |
| [A million Times 61c](../src/models/amt61c/model.js) | [Zephyr](../src/models/amt61c/design.md) | `amt61c` |
|  | [Tidal](../src/models/amt61c/tidal/design.md) | `amt61c-tidal` |

The gallery groups ClockClock L with ClockClock 24. Its ID remains `clockclockl` (lowercase L).

展厅把 ClockClock L 归入 ClockClock 24 系列，ID 仍为 `clockclockl`（末尾是小写 L）。

[Catalog · 源码目录](../src/catalog/collection.js) · [Design references · 原作出处](../product.md#完整经典型号目录) · [How it works · 实现原理](how-it-works.md)

Shizhen is an independent software interpretation of ClockClock and A million Times by Humans since 1982. 时阵参考 Humans since 1982 的作品独立开发，属非官方实现。
