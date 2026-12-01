(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const bootScreen = $('#bootScreen');
  const partyScreen = $('#partyScreen');
  const executeButton = $('#execute');
  const terminalLog = $('#terminalLog');
  const muteToggle = $('#muteToggle');
  const motionToggle = $('#motionToggle');
  const soundIcon = $('#soundIcon');
  const heroCanvas = $('#heroMascot');
  const matrixCanvas = $('#matrixCanvas');
  const partyCanvas = $('#partyCanvas');
  const commandForm = $('#commandForm');
  const commandInput = $('#commandInput');
  const commandOutput = $('#commandOutput');
  const easterToast = $('#easterToast');

  const state = {
    running: false,
    party: false,
    muted: false,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    samosaStorm: false,
    audio: null,
    musicTimer: null,
    animationFrame: 0,
    lastFrame: 0,
    konamiIndex: 0,
    heroClicks: 0
  };

  const palette = {
    outline: '#160c22', shellDark: '#8f431d', shell: '#e98932', shellLight: '#ffc45a',
    pink: '#ff2bd6', cyan: '#22f7e5', yellow: '#f7ff4a', white: '#fff8e6', green: '#70ff6b'
  };

  function pixelRect(ctx, x, y, w, h, color, size = 4) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x / size) * size, Math.round(y / size) * size, Math.round(w / size) * size, Math.round(h / size) * size);
  }

  function drawMascot(ctx, cx, cy, scale = 1, frame = 0, variant = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    const bounce = state.reducedMotion ? 0 : Math.sin(frame * .004 + variant) * 5;
    const leg = Math.sin(frame * .009 + variant) > 0 ? 1 : -1;
    ctx.translate(0, bounce);

    // shadow
    ctx.globalAlpha = .25;
    pixelRect(ctx, -54, 72, 108, 12, palette.cyan);
    ctx.globalAlpha = 1;

    // dancing legs and arms
    pixelRect(ctx, -42, 48, 12, 38 + leg * 5, palette.outline);
    pixelRect(ctx, 30, 48, 12, 38 - leg * 5, palette.outline);
    pixelRect(ctx, -38, 73 + leg * 5, 25, 10, variant % 2 ? palette.pink : palette.cyan);
    pixelRect(ctx, 24, 73 - leg * 5, 25, 10, variant % 2 ? palette.cyan : palette.pink);
    pixelRect(ctx, -77, -10, 28, 12, palette.outline);
    pixelRect(ctx, 49, -10, 28, 12, palette.outline);
    pixelRect(ctx, -84, -19 - leg * 6, 16, 16, palette.cyan);
    pixelRect(ctx, 68, -1 + leg * 6, 16, 16, palette.pink);

    // crunchy shell silhouette
    pixelRect(ctx, -56, -45, 112, 90, palette.outline);
    pixelRect(ctx, -48, -57, 96, 114, palette.outline);
    pixelRect(ctx, -36, -65, 72, 130, palette.outline);
    pixelRect(ctx, -48, -45, 96, 90, palette.shellDark);
    pixelRect(ctx, -40, -53, 80, 106, palette.shell);
    pixelRect(ctx, -28, -59, 56, 118, palette.shellLight);
    pixelRect(ctx, -34, -45, 18, 12, '#ffe08a');
    pixelRect(ctx, 18, -38, 14, 14, palette.shellDark);
    pixelRect(ctx, -26, 34, 16, 13, palette.shellDark);
    pixelRect(ctx, 12, 39, 20, 10, '#d66c24');

    // filling / top opening
    pixelRect(ctx, -35, -48, 70, 18, palette.outline);
    pixelRect(ctx, -28, -44, 56, 12, '#3f1918');
    pixelRect(ctx, -20, -45, 14, 9, palette.green);
    pixelRect(ctx, 7, -44, 12, 9, palette.pink);

    // visor
    pixelRect(ctx, -42, -20, 84, 28, palette.outline);
    pixelRect(ctx, -36, -16, 32, 18, palette.cyan);
    pixelRect(ctx, 4, -16, 32, 18, palette.pink);
    pixelRect(ctx, -28, -13, 12, 5, palette.white);
    pixelRect(ctx, 12, -13, 12, 5, palette.white);
    pixelRect(ctx, -4, -12, 8, 8, palette.yellow);

    // grin
    pixelRect(ctx, -24, 17, 48, 10, palette.outline);
    pixelRect(ctx, -16, 17, 32, 6, palette.white);
    pixelRect(ctx, -9, 23, 18, 6, palette.pink);
    ctx.restore();
  }

  function drawHero(time = 0) {
    const ctx = heroCanvas.getContext('2d');
    ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
    ctx.save();
    ctx.globalAlpha = .17;
    ctx.strokeStyle = palette.cyan;
    for (let i = 16; i < 320; i += 24) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 320); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(320, i); ctx.stroke();
    }
    ctx.restore();
    drawMascot(ctx, 160, 164, 1.38, time, 0);
    if (!state.reducedMotion && !state.party) requestAnimationFrame(drawHero);
  }

  function setupCanvas(canvas, ctx) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width * dpr));
    const height = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width; canvas.height = height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return { width: rect.width, height: rect.height, dpr };
  }

  const matrix = { columns: [], chars: '01<>/{}[]PANI_PWNI$#@' };
  function drawMatrix(time = 0) {
    const ctx = matrixCanvas.getContext('2d');
    const { width, height } = setupCanvas(matrixCanvas, ctx);
    if (!matrix.columns.length || matrix.columns.length !== Math.ceil(width / 22)) {
      matrix.columns = Array.from({ length: Math.ceil(width / 22) }, () => Math.random() * -height);
    }
    ctx.fillStyle = 'rgba(7,5,13,.13)';
    ctx.fillRect(0, 0, width, height);
    ctx.font = '14px monospace';
    matrix.columns.forEach((y, i) => {
      const char = matrix.chars[Math.floor(Math.random() * matrix.chars.length)];
      ctx.fillStyle = i % 7 === 0 ? palette.pink : palette.cyan;
      ctx.fillText(char, i * 22, y);
      matrix.columns[i] = y > height + Math.random() * 400 ? Math.random() * -300 : y + 10;
    });
    if (!state.party && !state.reducedMotion) requestAnimationFrame(drawMatrix);
  }

  const particles = [];
  const confetti = [];
  function initPartyParticles(width, height) {
    particles.length = 0;
    confetti.length = 0;
    const count = state.reducedMotion ? 15 : Math.min(90, Math.floor(width / 12));
    for (let i = 0; i < count; i++) {
      particles.push({ x: Math.random() * width, y: Math.random() * height, r: 1 + Math.random() * 2, speed: .2 + Math.random() * .8, color: i % 3 ? palette.cyan : palette.pink });
    }
    for (let i = 0; i < (state.reducedMotion ? 8 : 45); i++) {
      confetti.push({ x: Math.random() * width, y: Math.random() * height, w: 4 + Math.random() * 8, speed: .4 + Math.random() * 1.5, color: [palette.pink, palette.cyan, palette.yellow][i % 3] });
    }
  }

  function drawSamosa(ctx, x, y, size, rotation) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rotation);
    ctx.fillStyle = palette.outline;
    ctx.beginPath(); ctx.moveTo(0, -size); ctx.lineTo(size, size); ctx.lineTo(-size, size); ctx.closePath(); ctx.fill();
    ctx.fillStyle = palette.shell;
    ctx.beginPath(); ctx.moveTo(0, -size + 4); ctx.lineTo(size - 5, size - 4); ctx.lineTo(-size + 5, size - 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = palette.yellow; ctx.fillRect(-2, -size / 3, 5, 5);
    ctx.restore();
  }

  const samosas = [];

  function drawCongaPortal(ctx, width, height, time) {
    const pulse = state.reducedMotion ? .5 : (Math.sin(time * .0018) + 1) / 2;
    const top = height * .11;
    const bottom = height * .79;
    const inset = width * (.08 + pulse * .018);
    ctx.save();
    ctx.globalAlpha = .12 + pulse * .08;
    ctx.fillStyle = pulse > .5 ? palette.pink : palette.cyan;
    ctx.beginPath();
    ctx.moveTo(inset, top);
    ctx.lineTo(width - inset, top);
    ctx.lineTo(width - inset * .45, bottom);
    ctx.lineTo(inset * .45, bottom);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = .6;
    ctx.lineWidth = 3;
    ctx.strokeStyle = pulse > .5 ? palette.cyan : palette.pink;
    ctx.stroke();

    ctx.globalAlpha = .16;
    ctx.lineWidth = 1;
    for (let i = 1; i < 9; i++) {
      const progress = i / 9;
      const y = top + Math.pow(progress, 1.65) * (bottom - top);
      const side = inset * (1 - progress * .55);
      ctx.beginPath(); ctx.moveTo(side, y); ctx.lineTo(width - side, y); ctx.stroke();
    }
    ctx.restore();
  }

  function drawCongaChain(ctx, width, height, time) {
    const mobile = width < 600;
    const spacing = mobile ? 132 : 188;
    const count = Math.ceil(width / spacing) + 4;
    const speed = state.reducedMotion ? 0 : time * (mobile ? .045 : .07);
    const offset = speed % spacing;
    const baseY = Math.min(height * .59, height - (mobile ? 250 : 285));

    for (let i = -2; i < count; i++) {
      const x = i * spacing + offset;
      const phase = i * .78 + (state.reducedMotion ? 0 : time * .006);
      const wave = state.reducedMotion ? Math.sin(i) * 8 : Math.sin(phase) * (mobile ? 14 : 25);
      const scale = mobile ? .66 : .88 + ((i + 20) % 3) * .07;
      const lean = state.reducedMotion ? 0 : Math.sin(phase) * .09;

      // Neon link between the dancers makes the conga chain readable.
      ctx.save();
      ctx.globalAlpha = .34;
      ctx.strokeStyle = i % 2 ? palette.pink : palette.cyan;
      ctx.lineWidth = mobile ? 4 : 6;
      ctx.beginPath();
      ctx.moveTo(x + 54 * scale, baseY + wave - 5);
      ctx.lineTo(x + spacing - 54 * scale, baseY - wave * .35 - 5);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(x, baseY + wave);
      ctx.rotate(lean);
      drawMascot(ctx, 0, 0, scale, time, i + 10);
      ctx.restore();
    }
  }

  function partyLoop(time = 0) {
    const ctx = partyCanvas.getContext('2d');
    const { width, height } = setupCanvas(partyCanvas, ctx);
    if (!particles.length) initPartyParticles(width, height);
    ctx.clearRect(0, 0, width, height);
    const huePulse = state.reducedMotion ? 0 : Math.sin(time * .0012) * 8;
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#07040f'); grad.addColorStop(.5, huePulse > 0 ? '#21052b' : '#091d2a'); grad.addColorStop(1, '#031b20');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, width, height);

    drawCongaPortal(ctx, width, height, time);

    ctx.strokeStyle = 'rgba(34,247,229,.10)'; ctx.lineWidth = 1;
    const horizon = height * .6;
    for (let y = horizon; y < height; y += 28) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(width,y); ctx.stroke(); }
    for (let x = -width; x < width * 2; x += 70) { ctx.beginPath(); ctx.moveTo(width / 2, horizon); ctx.lineTo(x,height); ctx.stroke(); }

    particles.forEach((p) => {
      ctx.fillStyle = p.color; ctx.globalAlpha = .65; ctx.fillRect(p.x, p.y, p.r, p.r);
      if (!state.reducedMotion) p.y = p.y > height ? 0 : p.y + p.speed;
    });
    ctx.globalAlpha = 1;

    confetti.forEach((p, index) => {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.w, index % 4 === 0 ? p.w : 3);
      if (index % 4 === 0) {
        ctx.globalAlpha = .3;
        ctx.fillRect(p.x + p.w * .35, p.y - p.w * 1.4, Math.max(2, p.w * .3), p.w * 1.5);
        ctx.globalAlpha = 1;
      }
      if (!state.reducedMotion) { p.y += p.speed; p.x += Math.sin(p.y * .03); if (p.y > height) p.y = -10; }
    });

    drawCongaChain(ctx, width, height, time);

    if (state.samosaStorm) {
      if (!state.reducedMotion && samosas.length < 45 && Math.random() > .45) samosas.push({ x: Math.random() * width, y: -30, s: 12 + Math.random() * 14, speed: 2 + Math.random() * 4, r: Math.random() * 3 });
      samosas.forEach((s) => { drawSamosa(ctx, s.x, s.y, s.s, s.r); if (!state.reducedMotion) { s.y += s.speed; s.r += .03; } });
      for (let i = samosas.length - 1; i >= 0; i--) if (samosas[i].y > height + 40) samosas.splice(i, 1);
    }
    state.animationFrame = requestAnimationFrame(partyLoop);
  }

  function addLog(text, className = '') {
    const p = document.createElement('p');
    if (className) p.className = className;
    p.textContent = text;
    terminalLog.appendChild(p);
    terminalLog.scrollTop = terminalLog.scrollHeight;
  }

  function wait(ms) { return new Promise((resolve) => setTimeout(resolve, state.reducedMotion ? Math.min(ms, 90) : ms)); }

  async function bootSequence() {
    if (state.running) return;
    state.running = true;
    executeButton.disabled = true;
    executeButton.querySelector('.button-main').textContent = 'INJECTING CHUTNEY...';
    bootScreen.classList.add('is-hacking');
    startMusic();
    const steps = [
      ['> probing snack surface...', 330],
      ['> bypassing calorie firewall...', 420],
      ['> seasoning return address 0xCHAAT...', 430],
      ['> popping shell (the crispy kind)...', 480],
      ['[PWNED] root access tastes tamarindy.', 560]
    ];
    for (const [line, delay] of steps) { await wait(delay); addLog(line, line.includes('PWNED') ? 'warn' : ''); playBlip(line.includes('PWNED') ? 740 : 260 + Math.random() * 150, .055); }
    await wait(300);
    bootScreen.classList.remove('is-hacking');
    bootScreen.classList.add('is-leaving');
    await wait(580);
    state.party = true;
    bootScreen.hidden = true;
    partyScreen.hidden = false;
    matrixCanvas.style.display = 'none';
    partyLoop();
    partyScreen.focus?.();
  }

  function getAudio() {
    if (!state.audio) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      state.audio = new AudioContext();
    }
    if (state.audio.state === 'suspended') state.audio.resume();
    return state.audio;
  }

  function playTone(freq, duration = .08, type = 'square', volume = .045, when = 0) {
    if (state.muted) return;
    const audio = getAudio();
    if (!audio) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, audio.currentTime + when);
    gain.gain.setValueAtTime(volume, audio.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + when + duration);
    osc.connect(gain); gain.connect(audio.destination);
    osc.start(audio.currentTime + when); osc.stop(audio.currentTime + when + duration);
  }

  function playBlip(freq = 440, volume = .035) { playTone(freq, .055, 'square', volume); }

  function startMusic() {
    if (state.musicTimer || state.muted) return;
    getAudio();
    const melody = [261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 369.99, 440, 587.33, 440, 369.99, 329.63, 415.30, 493.88, 659.25];
    const bass = [65.41, 65.41, 73.42, 73.42, 82.41, 82.41, 73.42, 98];
    let step = 0;
    const tick = () => {
      if (!state.muted) {
        playTone(melody[step % melody.length], .11, step % 4 === 3 ? 'sawtooth' : 'square', .026);
        if (step % 2 === 0) playTone(bass[Math.floor(step / 2) % bass.length], .18, 'triangle', .05);
        if (step % 4 === 0) playTone(110, .035, 'square', .018, .06);
      }
      step++;
    };
    tick();
    state.musicTimer = window.setInterval(tick, 145);
  }

  function stopMusic() { if (state.musicTimer) { clearInterval(state.musicTimer); state.musicTimer = null; } }

  function toggleMute() {
    state.muted = !state.muted;
    muteToggle.setAttribute('aria-pressed', String(state.muted));
    muteToggle.title = state.muted ? 'Ton einschalten' : 'Ton stummschalten';
    soundIcon.textContent = state.muted ? '×' : '♪';
    if (state.muted) stopMusic(); else if (state.running) startMusic();
  }

  function toggleMotion() {
    state.reducedMotion = !state.reducedMotion;
    document.body.classList.toggle('reduce-motion', state.reducedMotion);
    motionToggle.setAttribute('aria-pressed', String(state.reducedMotion));
    motionToggle.title = state.reducedMotion ? 'Volle Bewegung einschalten' : 'Bewegung reduzieren';
    if (!state.party && !state.reducedMotion) { drawHero(); drawMatrix(); }
  }

  function printCommand(text, success = false) {
    const p = document.createElement('p');
    p.textContent = text;
    if (success) p.className = 'success';
    commandOutput.appendChild(p);
    commandOutput.scrollTop = commandOutput.scrollHeight;
  }

  function runCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    printCommand(`guest@pani:~$ ${raw}`);
    const commands = {
      help: 'commands: ls, cat menu.txt, cat flag.txt, whoami, clear, dance, spice',
      ls: 'menu.txt  recipes/  flag.txt.locked  definitely_not_a_flag/',
      'cat menu.txt': 'Today: buffer overflow bhaji + cross-site samosa + pani puri root shell',
      'cat flag.txt': 'flag{too_spicy_to_pwn}',
      'cat flag.txt.locked': 'flag{too_spicy_to_pwn}',
      whoami: 'hungry_guest (sudo privileges revoked by chef)',
      dance: 'Dance protocol already at 127%. Please stand clear of the chutney.',
      spice: 'ScovilleException: integer overflow. Nice.'
    };
    if (cmd === 'clear') { commandOutput.innerHTML = ''; return; }
    if (!cmd) return;
    if (commands[cmd]) {
      printCommand(commands[cmd], cmd.includes('flag'));
      if (cmd.includes('flag')) { playTone(523, .12, 'square', .04); playTone(659, .12, 'square', .04, .11); playTone(784, .2, 'square', .04, .22); }
    } else printCommand(`command not found: ${cmd}. The chef recommends "help".`);
  }

  function triggerSamosas() {
    if (state.samosaStorm) return;
    state.samosaStorm = true;
    easterToast.hidden = false;
    playTone(392, .12, 'square', .05); playTone(523, .12, 'square', .05, .12); playTone(784, .3, 'square', .05, .24);
    setTimeout(() => { easterToast.hidden = true; }, 4200);
    if (!state.party) {
      printHiddenKonamiMessage();
    }
  }

  function printHiddenKonamiMessage() {
    addLog('[BONUS] Konami accepted. Samosas armed for party mode.', 'warn');
  }

  const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  window.addEventListener('keydown', (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    state.konamiIndex = key === konami[state.konamiIndex] ? state.konamiIndex + 1 : (key === konami[0] ? 1 : 0);
    if (state.konamiIndex === konami.length) { state.konamiIndex = 0; triggerSamosas(); }
  });

  commandForm.addEventListener('submit', (event) => { event.preventDefault(); runCommand(commandInput.value); commandInput.value = ''; });
  executeButton.addEventListener('click', bootSequence);
  muteToggle.addEventListener('click', toggleMute);
  motionToggle.addEventListener('click', toggleMotion);
  heroCanvas.addEventListener('click', () => { state.heroClicks++; playBlip(340 + state.heroClicks * 35); if (state.heroClicks === 5) addLog('Mascot: “Stop poking me. Type cat flag.txt later.”', 'warn'); });
  window.addEventListener('resize', () => { particles.length = 0; });

  motionToggle.setAttribute('aria-pressed', String(state.reducedMotion));
  if (state.reducedMotion) document.body.classList.add('reduce-motion');
  drawHero();
  drawMatrix();
})();
