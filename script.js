
(() => {
  const box = document.getElementById("box");
  const num = document.getElementById("num");
  const reveal = document.getElementById("reveal");
  const canvas = document.getElementById("heart");
  const ctx = canvas.getContext("2d");
  const again = document.getElementById("again");

  let timers = [];
  let animationFrame = null;
  let heartProgress = 0;
  let canvasW = 0;
  let canvasH = 0;

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function clearAll() {
    timers.forEach(clearTimeout);
    timers = [];
    if (animationFrame) cancelAnimationFrame(animationFrame);
  }

  // نقاط حدود القلب
  function heartPoint(t) {
    return {
      x: 16 * Math.pow(Math.sin(t), 3),
      y: 13 * Math.cos(t)
        - 5 * Math.cos(2 * t)
        - 2 * Math.cos(3 * t)
        - Math.cos(4 * t)
    };
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvasW = rect.width;
    canvasH = rect.height;

    canvas.width = Math.round(canvasW * dpr);
    canvas.height = Math.round(canvasH * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawHeart(heartProgress);
  }

  function drawHeart(progress) {
    ctx.clearRect(0, 0, canvasW, canvasH);

    const cx = canvasW / 2;
    const cy = canvasH / 2;
    const scale = Math.min(canvasW / 39, canvasH / 36);

    const total = 300;
    const points = [];

    for (let i = 0; i < total; i++) {
      const p = heartPoint((i / total) * Math.PI * 2);
      points.push({
        x: cx + p.x * scale,
        y: cy - p.y * scale
      });
    }

    const lines = [];

    // خيوط متقاطعة داخل القلب
    for (let i = 0; i < total; i++) {
      lines.push([i, (i + 137) % total]);
      lines.push([i, (i + 173) % total]);
    }

    const visible = Math.floor(lines.length * progress);

    ctx.lineCap = "round";

    for (let i = 0; i < visible; i++) {
      const [a, b] = lines[i];
      const p1 = points[a];
      const p2 = points[b];

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);

      ctx.strokeStyle = i % 3 === 0
        ? "rgba(255,105,200,0.55)"
        : "rgba(255,175,225,0.35)";

      ctx.lineWidth = 0.8;
      ctx.shadowColor = "#ff36b8";
      ctx.shadowBlur = 5;
      ctx.stroke();
    }

    // حدود القلب المتوهجة
    if (progress >= 1) {
      ctx.beginPath();
      points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();

      ctx.strokeStyle = "#ff70c9";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#ff28b5";
      ctx.shadowBlur = 15;
      ctx.stroke();
    }

    ctx.shadowBlur = 0;
  }

  function animateHeart() {
    heartProgress = 0;
    const start = performance.now();
    const duration = 4000;

    function frame(now) {
      heartProgress = Math.min((now - start) / duration, 1);
      drawHeart(heartProgress);

      if (heartProgress < 1) {
        animationFrame = requestAnimationFrame(frame);
      } else {
        pulseHeart();
      }
    }

    animationFrame = requestAnimationFrame(frame);
  }

  function pulseHeart() {
    const start = performance.now();

    function frame(now) {
      const pulse = 1 + Math.sin((now - start) / 350) * 0.018;

      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.save();
      ctx.translate(canvasW / 2, canvasH / 2);
      ctx.scale(pulse, pulse);
      ctx.translate(-canvasW / 2, -canvasH / 2);

      drawHeart(1);
      ctx.restore();

      animationFrame = requestAnimationFrame(frame);
    }

    animationFrame = requestAnimationFrame(frame);
  }

  function showNumber(n) {
    num.textContent = n;
    num.animate(
      [
        { transform: "scale(1.3)", opacity: 0.4 },
        { transform: "scale(1)", opacity: 1 }
      ],
      { duration: 400 }
    );
  }

  function finish() {
    later(() => {
      box.classList.add("out");

      later(() => {
        box.style.display = "none";
        reveal.classList.add("show");

        resizeCanvas();
        animateHeart();

        ["w", "c1", "c2", "again"].forEach((id, i) => {
          later(() => {
            document.getElementById(id).classList.add("in");
          }, 500 + i * 1300);
        });
      }, 1000);
    }, 500);
  }

  function start() {
    clearAll();
    window.scrollTo(0, 0);

    reveal.classList.remove("show");

    document.querySelectorAll(".fade").forEach(el => {
      el.classList.remove("in");
    });

    box.style.display = "";
    box.classList.remove("out");

    let n = 10;
    showNumber(n);

    function step() {
      later(() => {
        n--;
        showNumber(n);

        if (n > 0) step();
        else finish();
      }, 1000);
    }

    step();
  }

  again.addEventListener("click", start);
  window.addEventListener("resize", resizeCanvas);

  start();
})();

