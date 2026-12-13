/**
 * Midnight Canvas Visuals
 * -----------------------
 * Lightweight 60fps canvas animations optimized for Android mobile screens:
 *  - #sky-canvas: twinkling stars, rare shooting stars, gentle floating hearts
 *  - #petals-canvas: drifting rose petals (softened normally, fuller in Finale)
 *  - #celebration-canvas: heart + rose-gold confetti celebration burst
 */
(function () {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const skyCanvas = document.getElementById("sky-canvas");
  const petalsCanvas = document.getElementById("petals-canvas");
  const celebCanvas = document.getElementById("celebration-canvas");

  const skyCtx = skyCanvas.getContext("2d");
  const petalsCtx = petalsCanvas.getContext("2d");
  const celebCtx = celebCanvas.getContext("2d");

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let stars = [];
  let floatingHearts = [];
  let shootingStars = [];
  let petals = [];
  let celebrationParticles = [];
  let targetPetalCount = width < 640 ? 12 : 20;

  function resizeCanvases() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    [skyCanvas, petalsCanvas, celebCanvas].forEach((canvas) => {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    });

    skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    petalsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    celebCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initSkyParticles();
    syncPetalCount();
  }

  function initSkyParticles() {
    const isMobile = width < 640;
    const starCount = isMobile ? 65 : 115;
    const heartCount = isMobile ? 7 : 12;

    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.55 + 0.45,
      baseAlpha: Math.random() * 0.65 + 0.25,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.018 + 0.006,
      tint: Math.random() > 0.78 ? "#f6d8cc" : "#ffffff"
    }));

    floatingHearts = Array.from({ length: heartCount }, () => createFloatingHeart(true));
  }

  function createFloatingHeart(randomY) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 30,
      size: Math.random() * 7 + 6,
      vy: -(Math.random() * 0.35 + 0.18),
      vx: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.2 + 0.08,
      swayPhase: Math.random() * Math.PI * 2
    };
  }

  function createPetal(randomY) {
    const colors = [
      "rgba(244, 166, 200, 0.55)",
      "rgba(232, 134, 168, 0.48)",
      "rgba(246, 216, 204, 0.42)",
      "rgba(196, 118, 168, 0.46)"
    ];
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20 - Math.random() * 80,
      size: Math.random() * 7 + 6,
      vy: Math.random() * 0.75 + 0.45,
      vx: Math.random() * 0.4 - 0.2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      swayPhase: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    };
  }

  function syncPetalCount() {
    while (petals.length < targetPetalCount) {
      petals.push(createPetal(true));
    }
    if (petals.length > targetPetalCount) {
      petals.length = targetPetalCount;
    }
  }

  function drawHeartShape(ctx, x, y, size) {
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(x, y + topCurveHeight);
    ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurveHeight);
    ctx.bezierCurveTo(x - size / 2, y + (size + topCurveHeight) / 2, x, y + (size + topCurveHeight) / 1.15, x, y + size);
    ctx.bezierCurveTo(x, y + (size + topCurveHeight) / 1.15, x + size / 2, y + (size + topCurveHeight) / 2, x + size / 2, y + topCurveHeight);
    ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + topCurveHeight);
    ctx.closePath();
  }

  function drawSkyFrame(time) {
    skyCtx.clearRect(0, 0, width, height);

    // Twinkling stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const twinkle = prefersReducedMotion
        ? s.baseAlpha
        : s.baseAlpha * (0.55 + 0.45 * Math.sin(time * s.speed + s.phase));
      skyCtx.globalAlpha = twinkle;
      skyCtx.fillStyle = s.tint;
      skyCtx.beginPath();
      skyCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      skyCtx.fill();
    }

    if (!prefersReducedMotion) {
      // Occasional delicate shooting star
      if (Math.random() < 0.0045 && shootingStars.length < 2) {
        shootingStars.push({
          x: Math.random() * width * 0.8 + width * 0.1,
          y: Math.random() * height * 0.35,
          vx: -7 - Math.random() * 4,
          vy: 3.5 + Math.random() * 2.5,
          len: 70 + Math.random() * 55,
          life: 1
        });
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.024;

        if (st.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }

        const grad = skyCtx.createLinearGradient(st.x, st.y, st.x - st.vx * 8, st.y - st.vy * 8);
        grad.addColorStop(0, `rgba(255, 244, 238, ${st.life})`);
        grad.addColorStop(1, "rgba(244, 166, 200, 0)");

        skyCtx.globalAlpha = st.life;
        skyCtx.strokeStyle = grad;
        skyCtx.lineWidth = 1.6;
        skyCtx.beginPath();
        skyCtx.moveTo(st.x, st.y);
        skyCtx.lineTo(st.x - st.vx * 8, st.y - st.vy * 8);
        skyCtx.stroke();
      }

      // Soft floating translucent hearts
      for (let i = 0; i < floatingHearts.length; i++) {
        const h = floatingHearts[i];
        h.y += h.vy;
        h.swayPhase += 0.015;
        h.x += h.vx + Math.sin(h.swayPhase) * 0.18;

        if (h.y < -30) {
          floatingHearts[i] = createFloatingHeart(false);
          continue;
        }

        skyCtx.globalAlpha = h.alpha;
        skyCtx.fillStyle = "#f4a6c8";
        drawHeartShape(skyCtx, h.x, h.y, h.size);
        skyCtx.fill();
      }
    }

    skyCtx.globalAlpha = 1;
  }

  function drawPetalsFrame() {
    petalsCtx.clearRect(0, 0, width, height);
    if (prefersReducedMotion) return;

    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.y += p.vy;
      p.swayPhase += 0.02;
      p.x += p.vx + Math.sin(p.swayPhase) * 0.45;
      p.angle += p.spin;

      if (p.y > height + 30) {
        petals[i] = createPetal(false);
        continue;
      }

      petalsCtx.save();
      petalsCtx.translate(p.x, p.y);
      petalsCtx.rotate(p.angle);
      petalsCtx.fillStyle = p.color;
      petalsCtx.beginPath();
      petalsCtx.moveTo(0, -p.size);
      petalsCtx.bezierCurveTo(p.size * 0.9, -p.size * 0.5, p.size * 0.85, p.size * 0.8, 0, p.size);
      petalsCtx.bezierCurveTo(-p.size * 0.85, p.size * 0.8, -p.size * 0.9, -p.size * 0.5, 0, -p.size);
      petalsCtx.fill();
      petalsCtx.restore();
    }
  }

  function drawCelebrationFrame() {
    if (celebrationParticles.length === 0) {
      celebCtx.clearRect(0, 0, width, height);
      return;
    }

    celebCtx.clearRect(0, 0, width, height);

    for (let i = celebrationParticles.length - 1; i >= 0; i--) {
      const pt = celebrationParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += pt.gravity;
      pt.vx *= 0.99;
      pt.rotation += pt.rotSpeed;
      pt.life -= pt.decay;

      if (pt.life <= 0 || pt.y > height + 40) {
        celebrationParticles.splice(i, 1);
        continue;
      }

      celebCtx.save();
      celebCtx.globalAlpha = Math.max(0, Math.min(1, pt.life));
      celebCtx.translate(pt.x, pt.y);
      celebCtx.rotate(pt.rotation);
      celebCtx.fillStyle = pt.color;

      if (pt.kind === "heart") {
        drawHeartShape(celebCtx, 0, -pt.size / 2, pt.size);
        celebCtx.fill();
      } else {
        celebCtx.fillRect(-pt.size / 2, -pt.size * 0.3, pt.size, pt.size * 0.55);
      }
      celebCtx.restore();
    }
  }

  let frameCounter = 0;
  function animate() {
    frameCounter += 1;
    drawSkyFrame(frameCounter);
    drawPetalsFrame();
    drawCelebrationFrame();
    window.requestAnimationFrame(animate);
  }

  window.MidnightCanvas = {
    init() {
      resizeCanvases();
      window.addEventListener("resize", resizeCanvases, { passive: true });
      animate();
    },

    setPetalDensity(level) {
      const isMobile = width < 640;
      if (level === "high") {
        targetPetalCount = isMobile ? 22 : 36;
      } else if (level === "celebrate") {
        targetPetalCount = isMobile ? 32 : 52;
      } else {
        targetPetalCount = isMobile ? 12 : 20;
      }
      syncPetalCount();
    },

    triggerCelebrationBurst() {
      const palette = ["#f4a6c8", "#f6d8cc", "#ff8fb8", "#ffffff", "#d8a4ff", "#e8b4a0"];
      const total = width < 640 ? 95 : 150;
      const originX = width / 2;
      const originY = height * 0.46;

      for (let i = 0; i < total; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 3;
        celebrationParticles.push({
          x: originX + (Math.random() - 0.5) * 60,
          y: originY + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4.2,
          gravity: 0.14 + Math.random() * 0.06,
          size: Math.random() * 9 + 7,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.12,
          life: 1.25 + Math.random() * 0.5,
          decay: 0.008 + Math.random() * 0.006,
          kind: Math.random() > 0.35 ? "heart" : "confetti",
          color: palette[Math.floor(Math.random() * palette.length)]
        });
      }
      this.setPetalDensity("celebrate");
    }
  };
})();
