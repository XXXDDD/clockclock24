# Embed Shizhen on a web page · 在网页中嵌入时阵

Save the following as `clock.html` beside a copy of [`timeform.js`](../runtime/timeform.js). Open the HTML file in a browser. Select **Replay** to see the hands move immediately.

将下方代码保存为 `clock.html`，与上面的 `timeform.js` 放在同一目录。用浏览器打开 HTML，点「重播」即可观看换时动作。

```html
<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Shizhen · 时阵</title>
<div id="stage" style="position:relative;aspect-ratio:16/9">
  <canvas id="clock" style="position:absolute" role="img"></canvas>
</div>
<button id="replay">Replay · 重播</button>
<script src="./timeform.js"></script>
<script>
  const stage = document.querySelector('#stage');
  const preview = Timeform.Preview.mount({
    canvas: document.querySelector('#clock'),
    config: { edition: 'clockclock24', source: 'live' },
    readViewport() {
      return {
        width: 1920, height: 1080,
        displayWidth: stage.clientWidth, displayHeight: stage.clientHeight
      };
    }
  });
  const observer = new ResizeObserver(() => preview.resize());
  observer.observe(stage);
  document.querySelector('#replay').onclick = () => preview.command('replay');
</script>
```

## Try it in the console · 在控制台试试

| Action · 操作 | JavaScript |
| --- | --- |
| [Switch edition · 换款式](models.md) | `preview.updateConfig({ edition: 'amt144-white' })` |
| Set the time · 指定时间 | `preview.updateConfig({ source: 'manual', manualTime: '09:35' })` |
| Jump to the result · 立即归位 | `preview.command('settle')` |
| Use device time · 恢复设备时间 | `preview.updateConfig({ source: 'live' })` |

When removing the component, call `observer.disconnect()` and `preview.dispose()` to release the observer, timers and event listeners.

卸载组件时依次调用 `observer.disconnect()` 和 `preview.dispose()`，释放尺寸观察器、定时器和事件监听器。

**Build from source · 从源码构建**　`npm run build:runtime` → `dist/runtime/timeform.js` · [API](../src/hosts/browser-preview.js) · [Integration notes · 接入详解](platform-architecture.md#网站嵌入)
