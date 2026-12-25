# 时阵

黑白标志由六枚表盘和双针组成，针位直接取自 ClockClock 24 的数字「7」字形；左下两枚表盘保留斜线姿态，表达多个模拟表盘组成数字时间的产品特点。

`src/brand/identity.json` 定义品牌与几何，`scripts/build-brand.cjs` 生成 SVG、安卓普通图标和自适应图标。`shizhen.png` 是同一矢量图形的预览，可通过 `python scripts/render-brand.py` 重建。安卓 13 及以上同时提供单色主题图标。

网页安装图标使用同一组矢量。普通图标保留原有圆角，Apple 触屏图标 `shizhen-180.png` 和可裁切图标 `shizhen-192.png`、`shizhen-512.png` 采用不透明黑底。重新导出时，将 `shizhen.svg` 的 `viewBox` 设为 `12 12 84 84`，背景矩形移除 `rx`，按文件名中的像素数导出正方形 PNG。检查全部表盘和指针都在以图标中心为圆心、边长 40% 为半径的安全圆内。

运行时命名空间、配置标识、安卓包名和既有桌面下载地址保留兼容。安卓公开名称为「时阵」，安装包为 `Shizhen-Android.apk`。
