(() => {
  const page = document.getElementById('winterPage');
  const greeting = document.getElementById('greeting');
  const cover = document.getElementById('coverContent');
  const inside = document.getElementById('insideContent');
  const openButton = document.getElementById('openCard');
  const backButton = document.getElementById('backCover');
  const toggle = document.getElementById('effectsToggle');
  const santa = document.getElementById('flyingSanta');
  const modal = document.getElementById('santaModal');
  let opened = false;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Decorative stars and the curved string of festive lights.
  const stars = document.getElementById('skyStars');
  for (let i = 0; i < 24; i++) {
    const star = document.createElement('span');
    star.className = 'sky-star'; star.textContent = '✦';
    star.style.left = `${(i * 37 + 8) % 97}%`; star.style.top = `${(i * 19 + 13) % 75}%`;
    star.style.fontSize = `${i % 3 === 0 ? 20 : 10}px`; star.style.animationDelay = `${-i * .4}s`;
    stars.appendChild(star);
  }
  const bulbs = document.getElementById('garlandBulbs');
  for (let i = 0; i < 25; i++) {
    const bulb = document.createElement('i'); bulb.className = `bulb bulb-${i % 4}`;
    const t = (i % 12) / 12; const y = 20 + 220 * t * (1 - t);
    bulb.style.left = `${i * 100 / 24}%`; bulb.style.top = `${y}px`; bulb.style.animationDelay = `${i * -.31}s`;
    bulbs.appendChild(bulb);
  }

  function showCard(value) {
    opened = value;
    cover.hidden = value; inside.hidden = !value;
    greeting.classList.toggle('greeting-open', value);
    santa.hidden = value;
    if (value) {
      window.scrollTo({ top: 0, behavior: paused ? 'auto' : 'smooth' });
      document.querySelector('.inside-heading').focus?.();
    } else window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  openButton.addEventListener('click', () => showCard(true));
  backButton.addEventListener('click', () => showCard(false));

  function setPaused(value) {
    paused = value; page.classList.toggle('effects-paused', value);
    toggle.textContent = value ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', value ? 'Включить анимацию' : 'Приостановить анимацию');
    toggle.title = value ? 'Включить анимацию' : 'Приостановить анимацию';
    if (!value) startSnow(); else stopSnow();
  }
  toggle.addEventListener('click', () => setPaused(!paused));

  // Snowfall on a high-DPI canvas.
  const canvas = document.getElementById('snowfall'); const ctx = canvas.getContext('2d');
  let width = innerWidth, height = innerHeight, frame = 0, last = 0;
  let flakes = [];
  function resize() {
    width = innerWidth; height = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * dpr; canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: width < 600 ? 65 : 115 }, () => ({ x: Math.random() * width, y: Math.random() * height, r: Math.random() * 2 + .6, speed: Math.random() * 25 + 15, drift: Math.random() * Math.PI * 2 }));
  }
  function draw(time) {
    const delta = last ? Math.min((time - last) / 1000, .05) : 0; last = time;
    ctx.clearRect(0, 0, width, height); ctx.fillStyle = '#fff';
    for (const flake of flakes) {
      flake.y += flake.speed * delta; flake.x += Math.sin(time / 2000 + flake.drift) * delta * 9;
      if (flake.y > height + 5) { flake.y = -5; flake.x = Math.random() * width; }
      ctx.globalAlpha = .25 + flake.r / 4; ctx.beginPath(); ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1; frame = requestAnimationFrame(draw);
  }
  function startSnow() { if (!frame) { last = 0; frame = requestAnimationFrame(draw); } }
  function stopSnow() { if (frame) cancelAnimationFrame(frame); frame = 0; ctx.clearRect(0, 0, width, height); }
  resize(); if (!paused) startSnow(); window.addEventListener('resize', resize);

  // A little flying Santa easter egg, preserving the original playful interaction.
  let santaX = 18, santaY = 150, targetX = 220, targetY = 260, santaFrame = 0, santaLast = 0, held = false;
  function chooseSantaTarget() {
    targetX = 12 + Math.random() * Math.max(0, innerWidth - 96);
    targetY = 115 + Math.random() * Math.max(0, innerHeight - 265);
  }
  function moveSanta(time) {
    const dt = santaLast ? Math.min((time - santaLast) / 1000, .05) : 0; santaLast = time;
    if (!held && !paused && !opened && !document.hidden) {
      const dx = targetX - santaX, dy = targetY - santaY, distance = Math.hypot(dx, dy);
      if (distance < 5) chooseSantaTarget();
      else { const step = Math.min(distance, dt * 46); santaX += dx / distance * step; santaY += dy / distance * step; }
      santa.style.transform = `translate3d(${santaX}px,${santaY}px,0)`;
    }
    santaFrame = requestAnimationFrame(moveSanta);
  }
  chooseSantaTarget(); santaFrame = requestAnimationFrame(moveSanta);
  santa.addEventListener('pointerenter', () => held = true);
  santa.addEventListener('pointerleave', () => held = false);
  santa.addEventListener('pointerdown', () => held = true);
  santa.addEventListener('pointerup', () => held = false);
  santa.addEventListener('click', () => { modal.hidden = false; });
  document.getElementById('closeSanta').addEventListener('click', () => { modal.hidden = true; });
  modal.addEventListener('click', event => { if (event.target === modal) modal.hidden = true; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) held = true; else held = false; });
  setPaused(paused);
})();
