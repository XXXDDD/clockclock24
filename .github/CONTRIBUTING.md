# Contributing · 参与开发

[Report an issue · 反馈问题](https://github.com/XXXDDD/clockclock24/issues/new/choose) · [Clock designs · 款式](../docs/models.md) · [Embed · 嵌入](../docs/embedding.md)

## Run locally · 本地预览

Use Node.js 18+ and npm. The web build has no package dependencies.

使用 Node.js 18 以上版本和 npm。网页预览无需安装依赖。

```sh
git clone https://github.com/XXXDDD/clockclock24.git
cd clockclock24
npm run dev
```

Open [127.0.0.1:8765](http://127.0.0.1:8765/). Run `npm run build` after web changes and reload.

打开上面的本地地址。修改网页源码后运行 `npm run build`，刷新浏览器即可。

## Source map · 源码导航

| Work on · 修改内容 | Start here · 入口 |
| --- | --- |
| Layout and motion · 字形与动作 | [Models](../src/models/) · [How it works](../docs/how-it-works.md) |
| Editions and presets · 型号与预设 | [Catalog](../src/catalog/) |
| Playback and drawing · 播放与绘制 | [Session](../src/core/session.js) · [Renderer](../src/runtime/renderer.js) |
| Gallery and workbench · 展厅与调试台 | [Showcase](../showcase/) · [Workbench](../src/web/) |
| Live wallpapers · 动态壁纸 | [Lively](../src/lively/) · [Wallpaper Engine](../src/hosts/wallpaper-engine/) · [Android](../android/README.zh-CN.md) |
| Builds and checks · 构建与验证 | [Scripts](../scripts/) · [Tests](../tests/) · [Architecture](../docs/platform-architecture.md) |
| README animations · 首页动图 | [Generator](../scripts/build-preview.cjs) · [White](../docs/media/clock-white.svg) · [Black](../docs/media/clock-black.svg) · [Auto](../docs/media/clock.svg) |
| Published files · 发布文件 | [Web and wallpaper builds](../dist/) · [Downloads](../downloads/) · [Legacy ZIPs](../downloads/legacy/) |

## Before a pull request · 提交前

```sh
npm run build:all
npm test
npm run check:all
npm run check:docs
```

Edit sources and include the corresponding tracked outputs. Stage new documentation and images before checking links. For a visual change, include the edition, screen size and a screenshot or short recording. English and Chinese are both welcome.

请修改源文件并提交对应的已跟踪产物。检查链接前先暂存新文档和图片。画面有变动时，请附上款式、屏幕尺寸和截图或短录屏。中英文均可。

These checks need no Android SDK or signing key. Keep signing material private. [Maintainer release notes](../docs/rundown.md)

上述检查无需 Android SDK 或签名密钥。请勿提交签名文件或密码。[维护者发布流程](../docs/rundown.md)
