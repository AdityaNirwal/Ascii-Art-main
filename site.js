const video = document.getElementById("source");
const song = document.getElementById("song");
const canvas = document.getElementById("art");
const startMusic = document.getElementById("startMusic");
const statusLabel = document.getElementById("status");
const ctx = canvas.getContext("2d");
const sample = document.createElement("canvas");
const sampleCtx = sample.getContext("2d", { willReadFrequently: true });
const ramp = " .:-=+*#%@";
const MUSIC_START_SECONDS = 70;
const MUSIC_END_SECONDS = 130;
let width = 0;
let height = 0;
let lastDraw = -Infinity;

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  lastDraw = -Infinity;
}

function render(now) {
  if (video.readyState >= 2 && width && height && now - lastDraw >= 40) {
    lastDraw = now;
    const cellW = Math.max(5.7, width / 280);
    const cellH = cellW * 1.65;
    const cols = Math.max(1, Math.floor(width / cellW));
    const rows = Math.max(1, Math.floor(height / cellH));
    if (sample.width !== cols || sample.height !== rows) {
      sample.width = cols;
      sample.height = rows;
    }
    // Remove the black borders in the source and fill the viewport.
    sampleCtx.drawImage(video, 0, video.videoHeight * 0.29,
      video.videoWidth, video.videoHeight * 0.38, 0, 0, cols, rows);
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
    statusLabel.textContent = "";
  }
  requestAnimationFrame(render);
}

// User-supplied lines. Times are approximate and can be adjusted to the vocals.
const lyricLine = document.getElementById("lyricLine");
const lyrics = [
  [70, "Hamein chitthiyan mili hain mahtab se"],
  [74, "Hamein chitthiyan mili hain mahtab se"],
  [78, "Koi bach nahi payega shabab se"],
  [82, "Aaj aaye hain huzoor benaqab se"],
  [86, "Guzarishon pe gaur kijiye"],
  [90, "Guzarishon pe gaur kijiye"],
  [94, "Baat hui hai baharon ki gulab se"],
  [98, "Waqfiyatein bhi ho gayi shadaab se"],
  [102, "Woh toh maangte hain shokhiyan janab se"],
  [106, "Guzarishon pe gaur kijiye"],
  [110, "Guzarishon pe gaur kijiye"],
  [114, "Aashiqana sa mizaj hai adaon mein"],
  [118, "Woh milayenge suroor bhi fizaon mein"],
  [122, "Aashiqana sa mizaj hai adaon mein"],
  [126, "Woh milayenge suroor bhi fizaon mein..."]
];

function updateLyrics() {
  const time = song.currentTime;
  const visible = !song.paused && time >= MUSIC_START_SECONDS && time < MUSIC_END_SECONDS;
  lyricLine.hidden = !visible;
  if (!visible) return;
  const line = lyrics.findLast(entry => time >= entry[0]);
  const text = line ? line[1] : "";
  if (lyricLine.textContent !== text) lyricLine.textContent = text;
}

song.addEventListener("timeupdate", updateLyrics);
song.addEventListener("seeked", updateLyrics);
song.addEventListener("playing", updateLyrics);
song.addEventListener("pause", updateLyrics);

// Loop the requested excerpt from 1:10 to 2:10.
let loopTimer;
function scheduleLoop() {
  clearTimeout(loopTimer);
  if (song.paused || song.seeking) return;
  const remaining = Math.max(0, MUSIC_END_SECONDS - song.currentTime);
  loopTimer = setTimeout(() => {
    song.currentTime = MUSIC_START_SECONDS;
  }, remaining * 1000 / song.playbackRate);
}

song.addEventListener("loadedmetadata", () => {
  song.currentTime = MUSIC_START_SECONDS;
});
song.addEventListener("playing", scheduleLoop);
song.addEventListener("seeked", scheduleLoop);
song.addEventListener("ratechange", scheduleLoop);
song.addEventListener("pause", () => clearTimeout(loopTimer));
song.addEventListener("timeupdate", () => {
  if (song.currentTime >= MUSIC_END_SECONDS) {
    song.currentTime = MUSIC_START_SECONDS;
  }
});
song.addEventListener("ended", () => {
  song.currentTime = MUSIC_START_SECONDS;
  song.play().catch(() => { startMusic.hidden = false; });
});

async function playMusic() {
  try {
    song.volume = 0.35;
    if (song.readyState >= 1 && song.currentTime < MUSIC_START_SECONDS) {
      song.currentTime = MUSIC_START_SECONDS;
    }
    await song.play();
    startMusic.hidden = true;
  } catch (error) {
    // Browsers may require a click or tap before allowing audio.
  }
}

startMusic.addEventListener("click", playMusic);
video.addEventListener("error", () => {
  statusLabel.textContent = "Unable to load the eye animation.";
});
window.addEventListener("resize", resize);
resize();
video.muted = true;
video.play().catch(() => {
  statusLabel.textContent = "Tap to start the animation.";
  startMusic.addEventListener("click", () => video.play().catch(() => {}));
});
playMusic();
requestAnimationFrame(render);
