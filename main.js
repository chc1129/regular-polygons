(() => {
  const MIN_N = 3;
  const RADIUS = 100;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const shape = document.getElementById("shape");
  const dots = document.getElementById("dots");
  const nameEl = document.getElementById("name");
  const infoEl = document.getElementById("info");
  const toggleBtn = document.getElementById("toggle");
  const maxNInput = document.getElementById("maxN");
  const intervalInput = document.getElementById("interval");

  const KANJI = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

  // 漢数字で表記する(例: 十二、百)
  function toKanji(num) {
    if (num < 10) return KANJI[num];
    if (num < 100) {
      const tens = Math.floor(num / 10);
      const ones = num % 10;
      return (tens === 1 ? "" : KANJI[tens]) + "十" + KANJI[ones];
    }
    if (num === 100) return "百";
    return String(num);
  }

  function polygonName(n) {
    if (n === 4) return "正方形";
    return `正${toKanji(n)}角形`;
  }

  function vertices(n) {
    const points = [];
    for (let i = 0; i < n; i++) {
      // 頂点が真上に来るように -90° から始める
      const angle = (2 * Math.PI * i) / n - Math.PI / 2;
      points.push([RADIUS * Math.cos(angle), RADIUS * Math.sin(angle)]);
    }
    return points;
  }

  // アニメーションを最初から再生し直す
  function restart(el, className) {
    el.classList.remove(className);
    void el.getBoundingClientRect();
    el.classList.add(className);
  }

  function clamp(value, min, max, fallback) {
    const v = Number(value);
    if (!Number.isFinite(v)) return fallback;
    return Math.min(max, Math.max(min, v));
  }

  const params = new URLSearchParams(location.search);
  if (params.has("max")) maxNInput.value = params.get("max");
  if (params.has("interval")) intervalInput.value = params.get("interval");

  const maxN = () => Math.round(clamp(maxNInput.value, MIN_N, 100, 12));
  const intervalMs = () => clamp(intervalInput.value, 0.5, 60, 2) * 1000;

  let n = MIN_N;
  let playing = true;
  let timer = null;

  function render() {
    const pts = vertices(n);
    // 線を描く時間は切り替え間隔の6割まで(最長1.2秒)
    const drawTime = Math.min(1.2, (intervalMs() / 1000) * 0.6);

    shape.setAttribute("points", pts.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(" "));
    shape.style.setProperty("--draw-time", `${drawTime}s`);
    restart(shape, "draw");

    // 頂点の点: n が大きいほど小さくし、線の描画に合わせて順に光らせる
    const r = Math.max(1.4, 3.6 - n * 0.025);
    dots.replaceChildren(...pts.map(([x, y], i) => {
      const c = document.createElementNS(SVG_NS, "circle");
      c.setAttribute("cx", x.toFixed(3));
      c.setAttribute("cy", y.toFixed(3));
      c.setAttribute("r", r);
      c.classList.add("pop");
      c.style.animationDelay = `${(drawTime * i) / n}s`;
      return c;
    }));

    nameEl.textContent = polygonName(n);
    restart(nameEl, "enter");
    infoEl.textContent = `n = ${n}`;
  }

  function step(delta) {
    const max = maxN();
    const count = max - MIN_N + 1;
    n = ((n - MIN_N + delta) % count + count) % count + MIN_N;
    render();
  }

  function schedule() {
    clearInterval(timer);
    timer = playing ? setInterval(() => step(1), intervalMs()) : null;
  }

  toggleBtn.addEventListener("click", () => {
    playing = !playing;
    toggleBtn.textContent = playing ? "一時停止" : "再生";
    schedule();
  });
  document.getElementById("prev").addEventListener("click", () => { step(-1); schedule(); });
  document.getElementById("next").addEventListener("click", () => { step(1); schedule(); });

  maxNInput.addEventListener("change", () => {
    maxNInput.value = maxN();
    if (n > maxN()) n = MIN_N;
    render();
    schedule();
  });
  intervalInput.addEventListener("change", () => {
    intervalInput.value = intervalMs() / 1000;
    schedule();
  });

  render();
  schedule();
})();
