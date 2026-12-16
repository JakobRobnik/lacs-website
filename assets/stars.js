(() => {
  const canvas = document.querySelector('.star-field');
  const control = document.querySelector('.motion-control');
  if (!canvas || !control) return;
  const context = canvas.getContext('2d');
  if (!context) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches;
  try { paused ||= sessionStorage.getItem('stars-paused') === 'true'; } catch {}
  let visible = true;
  let frame = 0;
  let lastTime = null;
  let angle = 0.65;
  let width = 0;
  let height = 0;
  let seed = 2027;

  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const particles = Array.from({ length: 2200 }, () => {
    const azimuth = random() * 2 * Math.PI;
    const z = 2 * random() - 1;
    const radius = 0.72 + 0.28 * random();
    const ring = Math.sqrt(1 - z * z);
    return {
      x: radius * ring * Math.cos(azimuth),
      y: radius * z,
      z: radius * ring * Math.sin(azimuth),
      size: 0.35 + random() * 0.85,
      warm: random() > 0.93,
      brightness: 0.35 + random() * 0.65
    };
  });
  const background = Array.from({ length: 110 }, () => ({ x: random(), y: random(), size: 0.35 + random() * 0.6, alpha: 0.15 + random() * 0.3 }));

  function draw() {
    context.clearRect(0, 0, width, height);
    for (const star of background) {
      context.fillStyle = `rgba(206,224,235,${star.alpha})`;
      context.beginPath();
      context.arc(star.x * width, star.y * height, star.size, 0, Math.PI * 2);
      context.fill();
    }
    const radius = Math.min(width * 0.49, height * 0.55);
    const centerX = width * (width < 600 ? 0.62 : 0.72);
    const centerY = height * 0.47;
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    for (const particle of particles) {
      const x = particle.x * cosine + particle.z * sine;
      const z = particle.z * cosine - particle.x * sine;
      const y = particle.y * 0.94 + z * 0.18;
      const perspective = 2.8 / (2.8 - z * 0.35);
      const depth = (z + 1) / 2;
      const opacity = (0.12 + depth * 0.66) * particle.brightness;
      context.fillStyle = particle.warm ? `rgba(236,203,147,${opacity})` : `rgba(177,211,232,${opacity})`;
      context.beginPath();
      context.arc(centerX + x * radius * perspective, centerY + y * radius * perspective, particle.size * (0.6 + depth * 0.6), 0, Math.PI * 2);
      context.fill();
    }
  }

  function tick(time) {
    if (lastTime === null) lastTime = time;
    const elapsed = time - lastTime;
    if (elapsed >= 1000 / 30) {
      angle += Math.min(elapsed, 100) * 0.000035;
      lastTime = time;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  function syncAnimation() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = null;
    control.textContent = paused ? control.dataset.play : control.dataset.pause;
    control.dataset.paused = String(paused);
    if (!paused && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const density = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
    draw();
  }

  control.hidden = false;
  control.addEventListener('click', () => {
    paused = !paused;
    try { sessionStorage.setItem('stars-paused', String(paused)); } catch {}
    syncAnimation();
  });
  reducedMotion.addEventListener('change', (event) => {
    if (event.matches) paused = true;
    syncAnimation();
  });
  document.addEventListener('visibilitychange', syncAnimation);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncAnimation();
  }).observe(canvas);
  resize();
  syncAnimation();
})();
