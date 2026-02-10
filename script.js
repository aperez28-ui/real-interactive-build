const canvas = document.querySelector("#c");
const failOverlay = document.querySelector("#fail");
const ctx = canvas.getContext("2d");

const state = {
  running: true,
  lastTime: performance.now(),
  elapsed: 0,
  pointer: { x: 0, y: 0 },
  pointerTarget: { x: 0, y: 0 },
  feint: { x: 0, y: 0, t: 0 },
  pulse: { x: 0, y: 0, t: 0, active: false },
  buoys: [],
  hooks: [],
  sigil: { x: 0, y: 0, vx: 0, vy: 0 },
  shark: { x: 0, y: 0, vx: 0, vy: 0 },
  clickBoost: 0,
};

function resize() {
  canvas.width = canvas.clientWidth * window.devicePixelRatio;
  canvas.height = canvas.clientHeight * window.devicePixelRatio;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

window.addEventListener("resize", resize);
resize();

function reset() {
  state.running = true;
  failOverlay.classList.remove("active");
  state.elapsed = 0;
  state.clickBoost = 0;
  state.buoys = [];
  state.hooks = [];
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  state.sigil.x = w * 0.5;
  state.sigil.y = h * 0.55;
  state.sigil.vx = 0;
  state.sigil.vy = 0;
  state.shark.x = w * 0.15;
  state.shark.y = h * 0.2;
  state.shark.vx = 0;
  state.shark.vy = 0;
  state.feint.t = 0;
  state.pulse.active = false;
}

function updatePointer(event) {
  const rect = canvas.getBoundingClientRect();
  state.pointer.x = clamp(event.clientX - rect.left, 0, rect.width);
  state.pointer.y = clamp(event.clientY - rect.top, 0, rect.height);
  state.pointerTarget.x = state.pointer.x;
  state.pointerTarget.y = state.pointer.y;
}

window.addEventListener("mousemove", updatePointer);

window.addEventListener("click", (event) => {
  if (!state.running) {
    reset();
    return;
  }
  updatePointer(event);
  state.feint.x = state.pointerTarget.x;
  state.feint.y = state.pointerTarget.y;
  state.feint.t = 1.2;
  state.pulse.x = state.feint.x;
  state.pulse.y = state.feint.y;
  state.pulse.t = 0;
  state.pulse.active = true;
  state.clickBoost = Math.min(state.clickBoost + 0.08, 0.6);
  state.buoys.push({
    x: state.feint.x,
    y: state.feint.y,
    t: 4,
  });
});

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function updateSigil(dt) {
  const dx = state.pointerTarget.x - state.sigil.x;
  const dy = state.pointerTarget.y - state.sigil.y;

  // Slower, heavier cursor response to make dodging deliberate.
  const stiffness = 5.4 - clamp(state.elapsed / 30, 0, 1) * 1.6;
  const damping = 7.6 + clamp(state.elapsed / 30, 0, 1) * 1.6;
  state.sigil.vx += dx * stiffness * dt;
  state.sigil.vy += dy * stiffness * dt;
  state.sigil.vx *= Math.exp(-damping * dt);
  state.sigil.vy *= Math.exp(-damping * dt);
  const speedLimit = 22 - clamp(state.elapsed / 30, 0, 1) * 8;
  state.sigil.x += state.sigil.vx * dt * speedLimit;
  state.sigil.y += state.sigil.vy * dt * speedLimit;

  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  state.sigil.x = clamp(state.sigil.x, 20, w - 20);
  state.sigil.y = clamp(state.sigil.y, 20, h - 20);
}

function updateShark(dt) {
  const target = state.feint.t > 0 ? state.feint : state.sigil;
  const dx = target.x - state.shark.x;
  const dy = target.y - state.shark.y;
  const dist = Math.hypot(dx, dy) || 1;
  const close = 1 - clamp(dist / 320, 0, 1);

  // Progressive difficulty: speed doubles every 5 seconds until it hits the cap.
  const step = Math.floor(state.elapsed / 5);
  const multiplier = Math.min(16, Math.pow(2, Math.min(step, 4))); // 1x->2x->4x->8x->16x
  const baseSpeed = (40 + state.clickBoost * 120) * multiplier;
  const boost = (80 + state.clickBoost * 160) * close * multiplier;
  const desiredX = (dx / dist) * (baseSpeed + boost);
  const desiredY = (dy / dist) * (baseSpeed + boost);

  const steer = state.feint.t > 0 ? 7.5 : 4.8;
  state.shark.vx += (desiredX - state.shark.vx) * dt * steer;
  state.shark.vy += (desiredY - state.shark.vy) * dt * steer;

  const maxSpeed = 220 + multiplier * 120 + state.clickBoost * 240;
  const speed = Math.hypot(state.shark.vx, state.shark.vy);
  if (speed > maxSpeed) {
    state.shark.vx = (state.shark.vx / speed) * maxSpeed;
    state.shark.vy = (state.shark.vy / speed) * maxSpeed;
  }

  state.shark.x += state.shark.vx * dt;
  state.shark.y += state.shark.vy * dt;

  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  state.shark.x = clamp(state.shark.x, 20, w - 20);
  state.shark.y = clamp(state.shark.y, 20, h - 20);
}

function checkCapture() {
  const dx = state.shark.x - state.sigil.x;
  const dy = state.shark.y - state.sigil.y;
  const dist = Math.hypot(dx, dy);
  const closing = Math.hypot(state.shark.vx, state.shark.vy) - Math.hypot(state.sigil.vx, state.sigil.vy);
  if (dist < 22 && closing > 40) {
    state.running = false;
    failOverlay.classList.add("active");
  }

  for (const hook of state.hooks) {
    const aligned = Math.abs(state.sigil.x - hook.x) < 14;
    const near = Math.abs(state.sigil.y - hook.y) < 18;
    if (aligned && near) {
      state.running = false;
      failOverlay.classList.add("active");
      return;
    }
  }
}

function updatePulse(dt) {
  if (!state.pulse.active) return;
  state.pulse.t += dt;
  if (state.pulse.t > 0.7) {
    state.pulse.active = false;
  }
}

function drawBackground() {
  ctx.fillStyle = "rgba(5, 7, 11, 0.12)";
  ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);

  const gradient = ctx.createRadialGradient(
    canvas.clientWidth * 0.3,
    canvas.clientHeight * 0.2,
    10,
    canvas.clientWidth * 0.5,
    canvas.clientHeight * 0.6,
    canvas.clientWidth * 0.8
  );
  gradient.addColorStop(0, "rgba(35, 70, 110, 0.22)");
  gradient.addColorStop(1, "rgba(5, 7, 11, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);

  // Underwater light shafts.
  ctx.save();
  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = "rgba(90, 160, 200, 0.25)";
    ctx.beginPath();
    ctx.ellipse(
      canvas.clientWidth * (0.1 + i * 0.15),
      canvas.clientHeight * 0.2,
      80,
      canvas.clientHeight,
      (Math.sin(state.elapsed * 0.2 + i) * Math.PI) / 18,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.restore();
}

function drawSigil() {
  ctx.save();
  ctx.translate(state.sigil.x, state.sigil.y);

  const angle = Math.atan2(state.sigil.vy, state.sigil.vx);
  if (!Number.isNaN(angle)) ctx.rotate(angle);

  ctx.strokeStyle = "rgba(120, 210, 255, 0.85)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 14; i += 1) {
    const t = (i / 14) * Math.PI * 2;
    const wobble = Math.sin(t * 2.2) * 6;
    const x = Math.cos(t) * (18 + wobble);
    const y = Math.sin(t) * (12 + wobble * 0.3);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = "rgba(125, 210, 255, 0.2)";
  ctx.beginPath();
  ctx.moveTo(-10, 2);
  ctx.lineTo(-24, -4);
  ctx.lineTo(-16, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawShark() {
  ctx.save();
  ctx.translate(state.shark.x, state.shark.y);
  const angle = Math.atan2(state.shark.vy, state.shark.vx);
  if (!Number.isNaN(angle)) ctx.rotate(angle);

  ctx.fillStyle = "rgba(32, 50, 66, 0.9)";
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.lineTo(-20, -10);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-20, 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(80, 140, 180, 0.4)";
  ctx.beginPath();
  ctx.moveTo(4, -8);
  ctx.lineTo(-6, -20);
  ctx.lineTo(10, -12);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawFeint() {
  if (state.feint.t <= 0) return;
  const alpha = clamp(state.feint.t / 1.2, 0, 1);
  ctx.strokeStyle = `rgba(120, 210, 255, ${alpha * 0.35})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(state.feint.x, state.feint.y, 10 + (1 - alpha) * 16, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPulse() {
  if (!state.pulse.active) return;
  const t = state.pulse.t / 0.7;
  const radius = 10 + t * 80;
  ctx.strokeStyle = `rgba(120, 210, 255, ${(1 - t) * 0.6})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(state.pulse.x, state.pulse.y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

function drawBuoys() {
  ctx.save();
  for (const buoy of state.buoys) {
    const alpha = clamp(buoy.t / 4, 0, 1);
    ctx.strokeStyle = `rgba(120, 210, 255, ${alpha * 0.5})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(buoy.x, buoy.y, 10 + (1 - alpha) * 18, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = `rgba(200, 240, 255, ${alpha * 0.3})`;
    ctx.beginPath();
    ctx.arc(buoy.x, buoy.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHooks() {
  ctx.save();
  for (const hook of state.hooks) {
    ctx.translate(hook.x, hook.y);
    ctx.strokeStyle = "rgba(255, 140, 120, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(0, 20);
    ctx.lineTo(10, 26);
    ctx.stroke();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  ctx.restore();
}

function drawTimer() {
  ctx.save();
  ctx.fillStyle = "rgba(180, 210, 230, 0.7)";
  ctx.font = "14px \"Space Grotesk\", \"Sora\", sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`time ${state.elapsed.toFixed(1)}s`, 20, 24);
  ctx.restore();
}

function updateBuoys(dt) {
  state.buoys = state.buoys.filter((buoy) => {
    buoy.t -= dt;
    return buoy.t > 0;
  });
}

function updateHooks(dt) {
  if (state.elapsed < 30) return;
  if (state.hooks.length < 4 && Math.random() < dt * 0.7) {
    const w = canvas.clientWidth;
    state.hooks.push({
      x: Math.random() * w,
      y: -40,
      vy: 0,
    });
  }

  for (const hook of state.hooks) {
    const fallSpeed = 90 + clamp((state.elapsed - 30) / 20, 0, 1) * 140;
    hook.vy += fallSpeed * dt;
    hook.vy *= Math.exp(-1.2 * dt);
    hook.y += hook.vy * dt;
  }

  state.hooks = state.hooks.filter((hook) => hook.y < canvas.clientHeight + 60);
}

function animate(now) {
  const dt = Math.min(0.033, (now - state.lastTime) / 1000);
  state.lastTime = now;
  if (state.running) state.elapsed += dt;

  drawBackground();

  if (state.running) {
    state.feint.t = Math.max(0, state.feint.t - dt);
    updateSigil(dt);
    updateShark(dt);
    updatePulse(dt);
    updateBuoys(dt);
    updateHooks(dt);
    checkCapture();
  }

  drawTimer();
  drawBuoys();
  drawFeint();
  drawPulse();
  drawSigil();
  drawShark();
  drawHooks();

  requestAnimationFrame(animate);
}

reset();
requestAnimationFrame(animate);
