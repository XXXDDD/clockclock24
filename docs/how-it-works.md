# How Shizhen draws time · 时阵如何显示时间

[Live demo · 在线演示](https://xxxddd.github.io/clockclock24/)　[Editions · 款式](models.md)　[Embed · 网页嵌入](embedding.md)

## Six dials per digit · 六个表盘写一个数字

ClockClock 24 uses an 8 × 3 grid. Each pair of letters gives the directions of two hands on one dial. `SE` makes a corner, `NS` a vertical stroke, and `WW` stacks both hands pointing left.

ClockClock 24 由 8 列、3 行表盘组成。每对字母标出同一表盘的两根指针方向。`SE` 向下和向右，形成直角。`NS` 连成竖线，`WW` 两针向左重叠。

```text
        0                  5

SE SW     ┌──┐     SE WW     ┌──╴
NS NS  →  │  │     NE SW  →  └──┐
NE NW     └──┘     EE NW     ╶──┘
```

[`digitPose("0935")`](../src/models/clockclock24/model.js) maps four digits to 48 hand angles. The first dial points down (π/2) and right (0).

四位数字对应 48 个针角。左上角表盘的两根指针分别指向下方（π/2）与右方（0）。

## 09:34 → 09:35 · ClockClock 24 Black

| Phase · 阶段 | [Diagonal wave · 斜线列波](../src/models/clockclock24/animation.js) |
| --- | --- |
| Align · 整理 | The long and short hands line up at 315° and 135°. 长短针指向相反方向，排成一组平行斜线。 |
| Sweep · 列波 | The rightmost column starts first. Each column to its left follows about 0.4 s later at reference speed. 同一条旋转曲线从右向左逐列延迟，按参考速度每列相差约 0.4 秒。 |
| Settle · 成型 | Each hand keeps its angular velocity as it leaves the wave, then slows to a stop at its target. 两针从当前角度和速度出发，分别减速，停在新数字的笔画上。 |

The [Canvas renderer](../src/runtime/renderer.js) caches the dial faces and samples all hands on one [playback timeline](../src/shared/time.js). Each model defines its own layout and movement.

Canvas 渲染器缓存静态盘面，在同一条时间轴上采样所有指针。各型号分别定义布局与动作。

[Design notes · 设计记录](../src/models/clockclock24/design.md) · Shizhen is an independent interpretation of [Humans since 1982’s ClockClock 24](https://www.humanssince1982.com/en-int/products/clockclock-24-black). The software estimates motion from visible hand positions. 时阵为非官方实现，依据画面中可见的针位推算运动轨迹。
