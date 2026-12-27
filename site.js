const video = document.getElementById("source");
const song = document.getElementById("song");
const canvas = document.getElementById("art");
const stage = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const sample = document.createElement("canvas");
const sampleCtx = sample.getContext("2d", { willReadFrequently: true });
const statusLabel = document.getElementById("status");
const frameLabel = document.getElementById("frameLabel");
const musicButton = document.getElementById("musicButton");
const ramp = " .:-=+*#%@";
let width = 0;
let height = 0;
let frame = 0;
let lastDraw = -Infinity;

function resize() {
  width = stage.clientWidth;
  height = stage.clientHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  lastDraw = -Infinity;
}

function render(now) {
  if (video.readyState >= 2 && width && height && now - lastDraw >= 40) {
    lastDraw = now;
    // The source has black borders above and below the portrait.
    const sx = 0;
    const sy = video.videoHeight * 0.29;
    const sw = video.videoWidth;
    const sh = video.videoHeight * 0.38;
    const artWidth = width * 0.94;
    const artHeight = Math.min(height * 0.72, artWidth * sh / sw);
    const cellW = width < 550 ? 4.2 : 5.7;
    const cellH = cellW * 1.65;
    const cols = Math.max(1, Math.floor(artWidth / cellW));
    const rows = Math.max(1, Math.floor(artHeight / cellH));
    if (sample.width !== cols || sample.height !== rows) {
      sample.width = cols;
      sample.height = rows;
    }
    sampleCtx.drawImage(video, sx, sy, sw, sh, 0, 0, cols, rows);
    const pixels = sampleCtx.getImageData(0, 0, cols, rows).data;
    const x0 = (width - cols * cellW) / 2;
    const y0 = (height - rows * cellH) / 2;
    ctx.fillStyle = "#08090b";
    ctx.fillRect(0, 0, width, height);
    ctx.font = cellH + "px 'Courier New', monospace";
    ctx.textBaseline = "top";
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const char = ramp[Math.min(ramp.length - 1, Math.floor(light / 256 * ramp.length))];
        if (char === " ") continue;
        ctx.fillStyle = "rgb(" + Math.min(255, r + 30) + "," + Math.min(255, g + 24) + "," + Math.min(255, b + 18) + ")";
        ctx.fillText(char, x0 + x * cellW, y0 + y * cellH, cellW);
      }
    }
    frameLabel.textContent = String(++frame).padStart(4, "0");
    statusLabel.textContent = "";
  }
  requestAnimationFrame(render);
}

musicButton.addEventListener("click", async () => {
  try {
    song.volume = 0.35;
    await song.play();
    musicButton.textContent = "♪  Music playing";
    musicButton.disabled = true;
  } catch (error) {
    musicButton.textContent = "Try playing music again";
  }
});
video.addEventListener("error", () => {
  statusLabel.textContent = "Could not load eye.mp4. Check that it is included in the site.";
});
video.addEventListener("loadeddata", () => {
  statusLabel.textContent = "";
});
new ResizeObserver(resize).observe(stage);
resize();
video.muted = true;
video.play().catch(() => {
  statusLabel.textContent = "Click the artwork to start the animation.";
});
stage.addEventListener("click", () => {
  if (video.paused) video.play().catch(() => {});
});
requestAnimationFrame(render);
