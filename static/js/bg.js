// Animated night sky: snow, stars, shooting stars and fireflies that follow the cursor.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.getElementById("sky"),
    ctx = canvas.getContext("2d");
  const scene = document.querySelector(".scene");
  const rand = (a, b) => a + Math.random() * (b - a);
  const mouse = { x: -999, y: -999 };
  let w, h;
  const resize = () => {
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
  };
  addEventListener("resize", resize);
  resize();

  const snow = Array.from({ length: 160 }, () => ({
    x: rand(0, w),
    y: rand(0, h),
    s: rand(2, 5),
    v: rand(0.3, 1.2),
    p: rand(0, 6),
  }));
  const stars = Array.from({ length: 70 }, () => ({
    x: rand(0, 1),
    y: rand(0, 0.45),
    p: rand(0, 6),
  }));
  const flies = Array.from({ length: 14 }, () => ({
    x: rand(0, w),
    y: rand(h * 0.6, h),
    p: rand(0, 6),
  }));
  const shots = [];
  const shoot = (x, y) => shots.push({ x, y, life: 1 });

  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    scene.style.transform = `translate(${(0.5 - e.clientX / w) * 30}px, ${(0.5 - e.clientY / h) * 16}px)`;
  });
  addEventListener("pointerdown", (e) => shoot(e.clientX, e.clientY));
  setInterval(
    () => document.hidden || shoot(rand(0, w * 0.7), rand(0, h * 0.25)),
    4000,
  );

  function draw(t) {
    t /= 1000;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#e9f7ef";
    stars.forEach((s) => {
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + s.p);
      ctx.fillRect(s.x * w, s.y * h, 3, 3);
    });
    ctx.globalAlpha = 0.8;
    snow.forEach((f) => {
      const dx = f.x - mouse.x,
        dy = f.y - mouse.y,
        d = Math.hypot(dx, dy) || 1;
      if (d < 110) {
        f.x += (dx / d) * 3;
        f.y += (dy / d) * 3;
      }
      f.x = (f.x + Math.sin(t + f.p) * 0.4 + w) % w;
      f.y += f.v;
      if (f.y > h) f.y = -5;
      ctx.fillRect(f.x, f.y, f.s, f.s);
    });
    ctx.fillStyle = "#ffd98a";
    ctx.shadowColor = "#ffd98a";
    ctx.shadowBlur = 12;
    flies.forEach((f, i) => {
      const near = Math.hypot(mouse.x - f.x, mouse.y - f.y) < 260;
      const tx = near
        ? mouse.x + Math.cos(t * 2 + i) * 50
        : f.x + Math.cos(t + f.p) * 30;
      const ty = near
        ? mouse.y + Math.sin(t * 2 + i) * 50
        : f.y + Math.sin(t * 1.3 + f.p) * 20;
      f.x += (tx - f.x) * 0.02;
      f.y += (ty - f.y) * 0.02;
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t + f.p));
      ctx.fillRect(f.x, f.y, 4, 4);
    });
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#e9f7ef";
    ctx.lineWidth = 2;
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i];
      ctx.globalAlpha = Math.max(s.life, 0);
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - 70, s.y - 30);
      ctx.stroke();
      s.x += 9;
      s.y += 4;
      s.life -= 0.02;
      if (s.life <= 0) shots.splice(i, 1);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
