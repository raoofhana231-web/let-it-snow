// Original project by x.com/thespiderdev
"use strict";
(() => {
  const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
  const TAU = Math.PI * 2;
  const thirdLift = 1.65;
  const thirdScale = 0.73;
  const stackHeight = thirdLift + (80.7 / 26) * thirdScale;
  const ballAt = (x, y, r) => ({
    x,
    y,
    r,
    spin: 0,
    vx: 0,
    vy: 0,
  });
  const pad = 90,
    sky = 360,
    cells = 270;
  const mound = (t, width) => Math.exp(-((t / width) ** 2));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (x) => 1 - (1 - clamp(x)) ** 3;
  function texture(ctx) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 128;
    const c = tile.getContext("2d");
    for (let i = 0; i < 5900; i++) {
      c.fillStyle = Math.random() > 0.42 ? "#4b525d14" : "#ffffff55";
      c.fillRect(
        Math.random() * 128,
        Math.random() * 128,
        Math.random() * 1.7,
        Math.random() * 1.6,
      );
    }
    return ctx.createPattern(tile, "repeat");
  }
  function dot(c, x, y, r, color = "#ededed", aspect = 1) {
    c.beginPath();
    c.ellipse(x, y, r, r * aspect, 0, 0, TAU);
    c.fillStyle = color;
    c.fill();
  }
  function snowball(c, grain, x, y, r, angle = 0, sy = 1) {
    c.save();
    c.translate(x, y);
    c.scale(1, sy);
    c.beginPath();
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU;
      const k = a - angle;
      const radius =
        r *
        (1 +
          0.024 * Math.sin(3 * k + 1.8) +
          0.018 * Math.sin(5 * k) +
          0.008 * Math.sin(8 * k));
      c.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    }
    c.closePath();
    const ice = c.createRadialGradient(-r * 0.28, -r * 0.44, 0, 0, 0, r);
    ice.addColorStop(0, "#fff");
    ice.addColorStop(0.66, "#f4f8ff");
    ice.addColorStop(1, "#d4e4fc");
    c.fillStyle = ice;
    c.fill();
    c.clip();
    c.fillStyle = "#99b6dc62";
    c.beginPath();
    c.arc(0, 0, r * 1.12, 0, TAU);
    c.arc(-r * 0.22, -r * 0.26, r * 1.09, 0, TAU, true);
    c.fill("evenodd");
    c.rotate(angle);
    c.fillStyle = grain;
    c.fillRect(-r - 1, -r - 1, 2 * r + 2, 2 * r + 2);
    c.restore();
  }
  function arm(c, dir, raise, held, grain) {
    c.save();
    c.translate(dir * 23, -28);
    c.scale(dir, 1);
    c.rotate(raise);
    if (held) snowball(c, grain, 18, -17, 10, 0.85);
    c.beginPath();
    c.moveTo(-3, 1);
    c.lineTo(7, -4);
    c.lineTo(12, -10);
    c.moveTo(6, -3.5);
    c.lineTo(6, -10);
    c.lineCap = c.lineJoin = "round";
    c.lineWidth = 3.1;
    c.strokeStyle = "#83583e";
    c.stroke();
    c.restore();
  }
  function snowman(c, grain, p) {
    const { x, y, scale, time, motion, dir } = p;
    const t = time + x * 0.06,
      building = clamp(p.build / 0.34);
    const pop =
      Math.sin(clamp((p.build - 0.42) * 3.4) * TAU) *
      0.06 *
      (1 - clamp((p.build - 0.42) * 3.4));
    const windup = Math.sin(clamp(p.thrown / 0.2) * Math.PI);
    const whip = Math.sin(clamp((p.thrown - 0.115) / 0.245) * Math.PI);
    const s = scale * (1 + pop),
      breath = motion ? Math.sin(t * 2.3) * 0.012 : 0;
    c.save();
    c.translate(x, y);
    c.scale(s * (1 - breath), s * (1 + breath));
    c.rotate(
      dir * (-0.098 * windup + 0.14 * whip) +
        (motion ? Math.sin(t * 2.1) * 0.018 : 0),
    );
    snowball(c, grain, 0, -21, 26.5, 1.47, 1.04);
    if (building > 0.22) {
      const sway = motion ? Math.sin(t * 3.1) * 0.075 : 0;
      arm(c, -dir, 0.12 + sway, false, grain);
      arm(c, dir, sway - 1.13 * windup + 0.47 * whip, p.thrown < 0.145, grain);
    }
    c.save();
    c.translate(0, -60 - Math.sin(building * Math.PI) * 3);
    c.rotate((motion ? Math.sin(t * 1.7) * 0.04 : 0) + p.lookUp * 0.13);
    snowball(c, grain, 0, 0, 20.7, -0.38, 1.01);
    const fx = p.look * 5.7;
    const fy = -0.9 + p.lookUp * 3;
    const blink = motion && (t % 4.27 < 0.115 || t % 8.54 > 8.48);
    for (const eye of [-1, 1]) {
      const ex = fx + eye * 6.5;
      dot(c, ex, fy, 2.35, "#192236", blink ? 0.2 : 1.13);
      if (!blink) dot(c, ex - 0.42, fy - 0.82, 0.58, "white");
      dot(c, ex + eye * 1.7, fy + 5.1, 2.65, "#ff987982", 0.52);
    }
    c.translate(fx - p.look, fy + 6.2);
    c.rotate(p.look * -0.12);
    c.fillStyle = "#fa8530";
    c.beginPath();
    c.moveTo(0, -2.5);
    c.lineTo(12.8 * p.look, -1.2);
    c.quadraticCurveTo(16 * p.look, 0, 12.8 * p.look, 1.3);
    c.lineTo(0, 2.4);
    c.fill();
    dot(c, 0, 0, 2.5, "#fa8530");
    c.restore();
    const scarf = ease((building - 0.8) * 5);
    if (scarf && p.level !== 2) {
      c.save();
      c.scale(-dir * scarf, scarf);
      c.translate(0, -42);
      c.save();
      c.translate(10, 2);
      c.rotate(-0.17 + (motion ? 0.045 * Math.sin(t * 3.15) : 0) - 0.22 * whip);
      c.fillStyle = "#eb7548";
      c.beginPath();
      c.roundRect(-4, 0, 11.5, 21.5, 1.4);
      c.fill();
      c.fillStyle = "#bc4d2a";
      c.fillRect(-4, 1, 11.5, 4.6);
      c.fillStyle = "#ffffff9e";
      c.fillRect(-4, 14, 11.5, 1.8);
      c.fillRect(-4, 17.5, 11.5, 0.9);
      c.restore();
      c.beginPath();
      c.moveTo(-16, -4);
      c.quadraticCurveTo(-2, -0.9, 16.5, -4.8);
      c.quadraticCurveTo(19.3, -5, 19.2, 2.4);
      c.quadraticCurveTo(19.5, 4.7, 17.2, 5.2);
      c.quadraticCurveTo(3, 9.2, -16, 5.1);
      c.quadraticCurveTo(-18.8, 4.6, -18.4, 2.4);
      c.lineTo(-18, -2.5);
      c.quadraticCurveTo(-17.7, -4.5, -16, -4);
      c.fillStyle = "#eb7548";
      c.fill();
      c.fillStyle = grain;
      c.fill();
      c.restore();
    }
    c.restore();
  }
  function sizeCanvas(canvas, w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const context = canvas.getContext("2d");
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    return context;
  }
  function flake(width, height, initial = false) {
    const z = Math.random() ** 1.45;
    return {
      x: Math.random() * width,
      y: initial ? Math.random() * height : -3,
      r: 0.51 + z * 1.2,
      phase: Math.random() * 6.28,
      speed: 13 + z * 39 + Math.random() * 8,
      alpha: 0.21 + Math.random() * 0.37 + 0.13 * z,
    };
  }
  class Snowfall {
    canvas;
    context;
    flakes = [];
    w = 0;
    h = 0;
    count = 0;
    gust = 0;
    last = -1;
    constructor(canvas) {
      this.canvas = canvas;
    }
    resize() {
      this.w = this.canvas.clientWidth;
      this.h = this.canvas.clientHeight;
      this.context = sizeCanvas(this.canvas, this.w, this.h);
      this.count = Math.min(
        900,
        Math.max(90, Math.round((this.w * this.h) / 3450)),
      );
      this.flakes = Array.from({ length: this.count }, () =>
        flake(this.w, this.h, true),
      );
      this.last = -1;
    }
    flurry() {
      this.gust = 1.7;
      for (let i = 0; i < this.count * 0.65; i++) {
        this.flakes.push(flake(this.w, this.h * 0.62, true));
      }
      this.flakes.length = Math.min(this.count * 2, this.flakes.length);
    }
    render(time, reduced) {
      const c = this.context;
      if (reduced && this.last >= 0) return;
      const dt = clampTime(time - this.last);
      if (dt < 1 / 62 && this.last !== -1) return;
      this.last = time;
      this.gust = Math.max(0, this.gust - dt);
      c.clearRect(0, 0, this.w, this.h);
      const drift = reduced ? 0 : dt;
      const wind = 4 * Math.sin(0.34 * time) + this.gust * 16;
      for (let i = this.flakes.length - 1; i >= 0; i--) {
        const f = this.flakes[i];
        f.y += drift * f.speed * (1 + this.gust * 1.9);
        f.x += drift * (wind + 8 * Math.sin(f.phase + time * 0.94));
        if (f.y > this.h + 3) {
          if (i >= this.count) {
            this.flakes.pop();
            continue;
          }
          f.y = -3;
        }
        if (f.x < -3) f.x += this.w + 6;
        if (f.x > this.w + 3) f.x -= this.w + 6;
        c.globalAlpha =
          f.alpha * (0.83 + 0.17 * Math.sin(f.phase + 0.86 * time));
        dot(
          c,
          f.x,
          f.y,
          f.r,
          "#fffcf3",
          0.94 + 0.17 * Math.sin(f.phase + time),
        );
      }
      c.globalAlpha = 1;
    }
  }
  const clampTime = (dt) => Math.max(0, Math.min(0.05, dt));
  class Sound {
    muted = false;
    effects = {
      crunch: { type: "bandpass", from: 1900, to: 1300, time: 0.07, gain: 0.14 },
      stack: { type: "lowpass", from: 800, to: 180, time: 0.14, gain: 0.5 },
      throw: { type: "bandpass", from: 500, to: 1700, time: 0.22, gain: 0.22 },
      splat: { type: "lowpass", from: 1500, to: 200, time: 0.2, gain: 0.5 },
      collapse: { type: "lowpass", from: 600, to: 70, time: 0.75, gain: 0.9 },
      wind: { type: "bandpass", from: 450, to: 1000, time: 1.5, gain: 0.12 },
    };
    start() {
      this.context = new AudioContext();
      const { sampleRate } = this.context;
      this.noise = this.context.createBuffer(1, sampleRate * 2, sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    play(name) {
      if (this.muted || navigator.userActivation?.hasBeenActive === false)
        return;
      if (!this.context) this.start();
      if (this.context.state === "suspended") this.context.resume();
      const { type, from, to, time, gain } = this.effects[name];
      const now = this.context.currentTime;
      const source = this.context.createBufferSource();
      const filter = this.context.createBiquadFilter();
      const volume = this.context.createGain();
      source.buffer = this.noise;
      filter.type = type;
      filter.frequency.setValueAtTime(from, now);
      filter.frequency.exponentialRampToValueAtTime(to, now + time);
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(gain, now + time * 0.2);
      volume.gain.linearRampToValueAtTime(0, now + time);
      source.connect(filter).connect(volume).connect(this.context.destination);
      source.start(now, Math.random());
      source.stop(now + time);
    }
  }
  const sound = new Sound();
  const input = document.querySelector("#prompt");
  const output = document.querySelector("output");
  const hint = input.placeholder;
  class SnowField {
    time = 0;
    width = 0;
    last = 0;
    drift = new Float32Array(cells + 1);
    target = new Float32Array(cells + 1);
    balls = [];
    friends = [];
    pieces = [];
    tosses = [];
    px = 0;
    py = 0;
    lastMove = -1;
    lastCrunch = 0;
    packingUntil = 0;
    media = matchMedia("(prefers-reduced-motion: reduce)");
    constructor() {
      this.area = document.querySelector("#arena");
      this.canvas = document.querySelector("#field");
      this.snow = new Snowfall(document.querySelector("#sky"));
      this.resize();
      this.observer = new ResizeObserver(this.resize);
      this.observer.observe(this.area);
      this.observer.observe(document.querySelector("#sky"));
      this.area.addEventListener("pointerdown", this.down);
      window.addEventListener("pointermove", this.move);
      this.area.addEventListener("pointerup", this.up);
      this.area.addEventListener("pointercancel", this.cancel);
      this.area.addEventListener("lostpointercapture", this.cancel);
      window.addEventListener("blur", this.cancel);
      requestAnimationFrame(this.tick);
    }
    say(text, seconds = 2.6) {
      clearTimeout(this.message);
      output.value = text;
      input.placeholder = text;
      this.message = setTimeout(() => {
        input.placeholder = hint;
        output.value = "";
      }, seconds * 1000);
    }
    reset() {
      this.cancel();
      this.balls = [];
      this.friends = [];
      this.pieces = [];
      this.tosses = [];
      this.drift.set(this.target);
      this.flurry();
      this.say(hint);
    }
    resize = () => {
      this.snow.resize();
      const old = this.width;
      this.width = this.area.clientWidth;
      if (old) {
        const ratio = this.width / old;
        for (const b of [...this.balls, ...this.friends]) b.x *= ratio;
        for (const f of this.friends)
          if (f.collapse) f.collapse.ball.x *= ratio;
        for (const t of this.tosses) {
          t.from.x *= ratio;
          t.to.x *= ratio;
        }
      }
      this.ctx = sizeCanvas(this.canvas, this.width + pad * 2, sky + 80);
      this.ctx.translate(pad, sky);
      this.grain = texture(this.ctx);
      const scale = clamp(this.width / 765, 0.6, 1.18);
      for (let i = 0; i <= cells; i++) {
        const x = i / cells;
        const hill =
          4 * Math.sin(x * 32) + 2 * Math.sin(70 * x) + Math.cos(x * 117);
        const banks =
          8 * mound(x - 0.065, 0.052) +
          11 * mound(x - 0.94, 0.06) +
          6 * mound(x - 0.37, 0.04) +
          8 * mound(x - 0.61, 0.04);
        this.target[i] = (12 + hill + banks) * scale;
      }
      if (!old) this.drift.set(this.target);
    };
    flurry() {
      if (!this.media.matches) this.snow.flurry();
      sound.play("wind");
      this.packingUntil = this.time + 1.28;
      for (let i = 0; i <= cells; i++)
        this.drift[i] = Math.max(this.drift[i], this.target[i]);
    }
    stackable(top, base) {
      return (
        top !== base &&
        Math.abs(top.x - base.x) < (top.r + base.r) * 0.85 &&
        top.y < base.y - 4
      );
    }
    height(x) {
      const pos = clamp(x / this.width) * cells;
      const a = Math.floor(pos);
      return (
        this.drift[a] +
        (this.drift[Math.min(cells, a + 1)] - this.drift[a]) * (pos - a)
      );
    }
    spray(x, y, count, strength = 1) {
      if (this.media.matches) count = Math.min(count, 4);
      for (let i = 0; i < count && this.pieces.length < 360; i++) {
        this.pieces.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 265 * strength,
          vy: (-255 * Math.random() + 45) * strength,
          life: 0.2 + Math.random() * 0.46,
          r: Math.random() * 2.3 * strength + 0.5,
        });
      }
    }
    scoop(x, amount) {
      const mid = (x / this.width) * cells;
      const span = Math.ceil((20 * cells) / this.width);
      for (
        let i = Math.max(0, Math.floor(mid - span * 2));
        i <= Math.min(cells, mid + span * 2);
        i++
      ) {
        this.drift[i] = Math.max(
          1,
          this.drift[i] - amount * mound(i - mid, span * 0.8),
        );
      }
    }
    locate(e) {
      const rect = this.area.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.bottom + 10 };
    }
    down = (e) => {
      if (this.pointer !== undefined || e.button !== 0) return;
      const { x, y } = this.locate(e);
      const ball = [...this.balls]
        .reverse()
        .find((b) => Math.hypot(b.x - x, b.y - y) < b.r + 9);
      const friend = this.friends.find(
        (f) =>
          !f.collapse &&
          Math.abs(x - f.x) < f.r * 1.35 &&
          y < -9 &&
          y > -5 * f.r - this.height(x) - 10,
      );
      if (!ball && !friend && y < -Math.max(60, this.height(x) + 12)) return;
      this.pointer = e.pointerId;
      this.area.setPointerCapture(e.pointerId);
      this.px = x;
      this.py = y;
      if (ball) this.grab = ball;
      else if (friend) this.throwFriend(friend);
      else {
        this.grab = ballAt(x, -this.height(x) - 5, 5);
        this.balls.push(this.grab);
        if (this.balls.length > 14) this.balls.shift();
      }
      this.area.style.cursor = "grabbing";
    };
    move = (e) => {
      if (this.pointer !== undefined && this.pointer !== e.pointerId) return;
      const { x, y } = this.locate(e),
        dx = x - this.px;
      const dt = clamp(this.time - this.lastMove, 0.012, 0.08);
      const b = this.grab;
      if (b) {
        b.x = clamp(x, b.r, this.width - b.r);
        if (y > -this.height(b.x) - b.r - 14) {
          const gain = Math.abs(dx);
          b.r = Math.min(35, Math.sqrt(b.r * b.r + gain * 2.3));
          b.spin += dx / b.r;
          const samples = Math.min(60, Math.ceil(gain / 5));
          for (let i = 0; i < samples; i++)
            this.scoop(x - (dx * i) / samples, 5.2);
          if (gain > 1) {
            this.spray(b.x, -this.height(b.x), 2, 0.43);
            if (this.time - this.lastCrunch > 0.09) {
              this.lastCrunch = this.time;
              sound.play("crunch");
            }
          }
        }
        b.y = Math.min(Math.max(-235, y), -this.height(b.x) - b.r + 2);
        b.vx = clamp(dx / dt, -520, 520);
        b.vy = clamp((y - this.py) / dt, -300, 300);
      } else if (this.pointer === undefined) {
        const near =
          x >= 0 && x <= this.width && y < 4 && y > -this.height(x) - 24;
        this.area.style.cursor =
          near ||
          this.balls.some((b) => Math.hypot(b.x - x, b.y - y) < b.r + 10) ||
          this.friends.some(
            (f) => Math.abs(f.x - x) < f.r * 1.3 && y > -5 * f.r - 10,
          )
            ? "grab"
            : "";
        if (near && y > -this.height(x) && Math.abs(dx) > 0.6) {
          this.scoop(x, 1.6);
          this.spray(x, y, 2, 0.35);
        }
      }
      this.px = x;
      this.py = y;
      this.lastMove = this.time;
    };
    up = (e) => {
      if (this.pointer !== e.pointerId) return;
      if (this.grab) this.drop(this.grab);
      this.cancel();
    };
    cancel = () => {
      this.pointer = undefined;
      this.grab = undefined;
      this.area.style.cursor = "";
    };
    drop(b) {
      const f = this.friends
        .filter(
          (o) =>
            !o.collapse &&
            Math.abs(o.x - b.x) < o.r + b.r &&
            b.y < -(o.level === 3 ? 2.9 : 2) * o.r,
        )
        .sort((a, z) => Math.abs(a.x - b.x) - Math.abs(z.x - b.x))[0];
      if (f?.level === 3) {
        const ground = -this.height(f.x) + 4;
        const gap = ground - stackHeight * f.r - b.r - b.y;
        const start = this.time;
        f.collapse = {
          ball: b,
          ground,
          start,
          landing:
            start + Math.max(0.08, Math.sqrt(Math.max(0, 2 * gap) / 1800)),
          deposited: 0,
        };
        this.balls = this.balls.filter((o) => o !== b);
        return;
      }
      const base = this.balls.find((o) => this.stackable(b, o));
      if (f || base) {
        this.say(
          f
            ? "Scarf unlocked! Hold your snowman to throw."
            : "Snowman built! Add a third ball for a scarf.",
          2.6,
        );
        if (f) {
          f.level = 3;
          f.born = this.time;
        } else if (base) {
          this.friends.push({
            x: base.x,
            r: clamp(base.r, 12, 34),
            level: 2,
            born: this.time,
            thrown: -10,
          });
          if (this.friends.length > 12) this.friends.shift();
        }
        this.spray(b.x, b.y, 14);
        sound.play("stack");
        this.balls = this.balls.filter((o) => o !== b && (f || o !== base));
      } else {
        const damp = this.time - this.lastMove < 0.065 ? 0.055 : 0;
        b.vx *= damp;
        b.vy *= damp;
      }
    }
    facing(f) {
      return f.dir ?? (f.x > this.width / 2 ? -1 : 1);
    }
    throwFriend(f) {
      if (f.collapse) return;
      const target = this.friends
        .filter((o) => o !== f && !o.collapse)
        .sort((a, z) => Math.abs(a.x - f.x) - Math.abs(z.x - f.x))[0];
      f.dir = target ? Math.sign(target.x - f.x) || 1 : undefined;
      f.thrown = this.time;
      const x = target?.x ?? f.x + this.facing(f) * this.width * 0.49;
      this.tosses.push({
        from: { x: f.x, y: -f.r * (f.level === 2 ? 2 : 3.1) - 12 },
        to: { x, y: -this.height(x) - (target ? target.r * 2 : 0) },
        target,
        start: f.thrown + 0.12,
      });
      sound.play("throw");
    }
    land({ to, target }) {
      this.spray(to.x, to.y, 18, 0.8);
      sound.play("splat");
      if (!this.friends.includes(target) || target.collapse) return;
      if (target.level === 3) {
        target.level = 2;
        target.born = this.time;
        this.say("Direct hit!");
        return;
      }
      this.friends = this.friends.filter((f) => f !== target);
      this.spray(target.x, to.y, 38, 1.16);
      this.pile(target.x, target.r, target.r * 0.7);
      sound.play("collapse");
      this.say("Knockout!");
    }
    pile(x, size, depth) {
      for (let i = 0; i <= cells; i++) {
        const offset = (i / cells) * this.width - x;
        this.drift[i] = Math.min(
          96,
          this.drift[i] + depth * mound(offset, size * 1.57),
        );
      }
    }
    addBall(picture) {
      const xs = [0.5, 0.7, 0.3, 0.84, 0.16, 0.6, 0.4, 0.92, 0.08].map(
        (t) => t * this.width,
      );
      const x =
        xs.find((x) =>
          [...this.balls, ...this.friends].every(
            (b) => Math.abs(b.x - x) > b.r + 26,
          ),
        ) ?? xs[0];
      const ball = ballAt(x, -100, picture ? 28 : 20);
      if (picture) ball.picture = picture;
      this.balls.push(ball);
      if (this.balls.length > 14) this.balls.shift();
    }
    build() {
      const x = [0.8, 0.2, 0.5, 0.65, 0.35, 0.91, 0.09]
        .map((t) => t * this.width)
        .find((x) => this.friends.every((f) => Math.abs(f.x - x) > f.r + 24));
      if (x === undefined) {
        this.say("No room left. Type clear to start again.");
        return;
      }
      this.friends.push({ x, r: 24, level: 3, born: this.time, thrown: -10 });
      this.say("Hold a snowman to throw.");
    }
    throwAll() {
      if (!this.friends.some((f) => !f.collapse))
        this.say("Stack two snowballs first.");
      this.friends.forEach((f) => this.throwFriend(f));
    }
    collapseStack(f, fall) {
      const { ball, ground, landing, start } = fall;
      const now = this.time;
      const approach = clamp((now - start) / (landing - start));
      const sink = clamp((now - landing - 0.09) / 0.23) ** 2;
      const top = stackHeight * f.r;
      const y = ground + (top + 2 * ball.r) * sink;
      const packed = ease((sink - 0.1) / 0.9);
      if (packed > fall.deposited) {
        if (!fall.deposited) {
          this.spray(f.x, ground - 1.65 * f.r, 38, 1.16);
          sound.play("collapse");
          this.say("Timber! Roll the pile to build again.", 2.6);
        }
        const size = Math.hypot(f.r, ball.r * 0.55);
        const depth = 1.95 * size * (packed - fall.deposited);
        this.pile(f.x, size, depth);
        fall.deposited = packed;
      }
      if (sink < 1) {
        snowball(
          this.ctx,
          this.grain,
          mix(ball.x, f.x, ease(approach)),
          mix(ball.y, y - top - ball.r, approach ** 2),
          ball.r,
          ball.spin,
        );
      }
      return y;
    }
    drawSandbox(dt) {
      const c = this.ctx;
      const now = this.time;
      c.save();
      c.beginPath();
      c.rect(-pad, -sky, this.width + 2 * pad, sky);
      c.clip();
      for (let i = this.friends.length - 1; i >= 0; i--) {
        const f = this.friends[i];
        const t = ease((now - f.born) * 3.6);
        const third = f.level === 3;
        const k = third ? thirdScale : 1;
        const y = f.collapse
          ? this.collapseStack(f, f.collapse)
          : -this.height(f.x) + 4;
        if (f.collapse?.deposited === 1) {
          this.friends.splice(i, 1);
          continue;
        }
        if (third) snowball(c, this.grain, f.x, y - f.r, f.r, 0);
        snowman(c, this.grain, {
          dir: this.facing(f),
          x: f.x,
          y: y - (third ? f.r * thirdLift : 0) * t,
          scale: (f.r / 26) * k,
          time: now,
          thrown: now - f.thrown,
          look: clamp((this.px - f.x) / 46, -1, 1),
          lookUp: clamp((this.py - y + 60) / 100, -1, 1),
          motion: !this.media.matches,
          build: now - f.born,
          level: f.level,
        });
        if (
          this.pointer !== undefined &&
          Math.abs(this.px - f.x) < f.r * 1.35 &&
          this.py < -10 &&
          !this.grab &&
          now - f.thrown > 0.4
        )
          this.throwFriend(f);
      }
      c.restore();
      this.drawLedge(0, this.width);
      this.drawBalls(dt);
      for (const toss of this.tosses) {
        const t = (now - toss.start) / 0.83;
        if (t < 0) continue;
        if (t >= 1) {
          this.land(toss);
          continue;
        }
        for (let i = 0; i < 15; i++) {
          const u = t - 0.018 * i;
          if (u < 0) break;
          const x = mix(toss.from.x, toss.to.x, u);
          const y = mix(toss.from.y, toss.to.y, u) - 190 * u * (1 - u);
          if (i === 0) snowball(c, this.grain, x, y, 9, u * 8);
          else dot(c, x, y + 2 * Math.sin(i * 8), 1.3, "#fff9");
        }
      }
      this.tosses = this.tosses.filter((t) => now - t.start < 0.83);
    }
    drawLedge(a, z) {
      const c = this.ctx;
      const w = z - a;
      c.beginPath();
      c.moveTo(a, 11);
      for (let i = 0; i <= 160; i++) {
        const x = a + (w * i) / 160;
        const edge = Math.min(x - a, z - x);
        const round = Math.sqrt(
          Math.max(0, 1 - (1 - Math.min(edge / 24, 1)) ** 2),
        );
        c.lineTo(x, 10 - (this.height(x) + 10) * round);
      }
      c.quadraticCurveTo(z + 0.6, 13, z - 5, 10);
      for (let i = 159; i >= 1; i--) {
        const u = i / 160;
        c.lineTo(
          a + w * u,
          5 +
            Math.sin(u * 19) +
            0.7 * Math.cos(u * 46) +
            5 * mound(Math.min(u, 1 - u), 0.044),
        );
      }
      c.quadraticCurveTo(a - 0.5, 13, a, 11);
      c.closePath();
      const grad = c.createLinearGradient(0, -14, 0, 12);
      grad.addColorStop(0, "#f8fbff");
      grad.addColorStop(1, "#c6ddfa");
      c.fillStyle = grad;
      c.fill();
      c.fillStyle = this.grain;
      c.fill();
    }
    drawBalls(dt) {
      for (let i = this.balls.length - 1; i >= 0; i--) {
        const b = this.balls[i];
        if (b !== this.grab) {
          b.x += b.vx * dt;
          b.vy += 990 * dt;
          b.y += b.vy * dt;
          const ground = -this.height(b.x) - b.r + 2;
          if (b.x >= 0 && b.x <= this.width && b.y >= ground) {
            b.y = ground;
            if (b.vy > 490) {
              this.spray(b.x, b.y, 22);
              sound.play("splat");
              this.balls.splice(i, 1);
              continue;
            }
            if (b.vy > 115) {
              this.spray(b.x, b.y, 5, 0.48);
              sound.play("crunch");
            }
            b.vy = b.vy > 75 ? -b.vy * 0.21 : 0;
            b.vx *= Math.exp(-dt * 4.7);
            b.spin += (b.vx * dt) / b.r;
          }
          if (b.y > 74) {
            this.balls.splice(i, 1);
            continue;
          }
        }
        const c = this.ctx;
        snowball(c, this.grain, b.x, b.y, b.r, b.spin);
        if (b.picture) {
          c.save();
          c.translate(b.x, b.y);
          c.rotate(b.spin);
          c.beginPath();
          c.arc(0, 0, b.r * 0.87, 0, TAU);
          c.clip();
          c.drawImage(b.picture, -b.r, -b.r, b.r * 2, b.r * 2);
          c.restore();
        }
      }
    }
    tick = (stamp) => {
      const dt = this.last ? clamp((stamp - this.last) / 1000, 0, 0.05) : 0;
      this.last = stamp;
      this.time += dt;
      const c = this.ctx;
      this.snow.render(this.time, this.media.matches);
      c.clearRect(-pad, -sky, this.width + 2 * pad, sky + 80);
      const fresh = clamp(this.packingUntil - this.time);
      for (let i = 0; i <= cells; i++) {
        const h = this.target[i] * (1 + fresh * 0.87);
        const rate = fresh ? 6 : this.drift[i] > h ? 0.08 : 0.045;
        this.drift[i] += (h - this.drift[i]) * Math.min(1, dt * rate);
      }
      this.drawSandbox(dt);
      for (let i = this.pieces.length - 1; i >= 0; i--) {
        const f = this.pieces[i];
        f.life -= dt;
        f.vy += dt * 655;
        f.x += dt * f.vx;
        f.y += dt * f.vy;
        if (f.life < 0 || f.y > 7) {
          this.pieces.splice(i, 1);
          continue;
        }
        c.globalAlpha = clamp(f.life * 3);
        dot(c, f.x, f.y, f.r);
      }
      c.globalAlpha = 1;
      requestAnimationFrame(this.tick);
    };
  }
  const field = new SnowField();
  const form = document.querySelector("form");
  const picker = document.querySelector("#file");
  const preview = document.querySelector("#preview");
  const send = document.querySelector("#send");
  let image;
  let revision = 0;

  function clearImage() {
    revision++;
    image = undefined;
    preview.hidden = true;
    picker.value = "";
    send.disabled = false;
    preview.querySelector("canvas").getContext("2d").clearRect(0, 0, 96, 96);
  }
  async function attach(file) {
    if (!file) return;
    clearImage();
    if (
      !/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type) ||
      file.size > 12 * 1024 * 1024
    ) {
      field.say("Choose a JPG, PNG, GIF, WebP or AVIF under 12 MB.");
      return;
    }
    const ticket = revision;
    send.disabled = true;
    let bitmap;
    try {
      bitmap = await createImageBitmap(file);
      if (ticket !== revision) return;
      const size = Math.min(bitmap.width, bitmap.height);
      const thumb = document.createElement("canvas");
      thumb.width = thumb.height = 192;
      thumb
        .getContext("2d")
        .drawImage(
          bitmap,
          (bitmap.width - size) / 2,
          (bitmap.height - size) / 2,
          size,
          size,
          0,
          0,
          192,
          192,
        );
      preview
        .querySelector("canvas")
        .getContext("2d")
        .drawImage(thumb, 0, 0, 96, 96);
      image = thumb;
      preview.hidden = false;
    } catch {
      if (ticket === revision)
        field.say("Couldn’t open that image. Try another.");
    } finally {
      bitmap?.close();
      if (ticket === revision) send.disabled = false;
    }
  }
  document.querySelector("#attach").onclick = () => picker.click();
  picker.onchange = () => attach(picker.files[0]);
  preview.onclick = clearImage;
  form.ondragover = (e) => {
    e.preventDefault();
    form.classList.add("over");
  };
  form.ondragleave = () => form.classList.remove("over");
  form.ondrop = (e) => {
    e.preventDefault();
    form.classList.remove("over");
    attach(e.dataTransfer.files[0]);
  };
  form.onpaste = (e) => {
    if (!e.clipboardData?.files.length) return;
    e.preventDefault();
    attach(e.clipboardData.files[0]);
  };

  document.querySelector("#snow").onclick = () => field.flurry();
  const soundButton = document.querySelector("#sound");
  soundButton.onclick = () => {
    sound.muted = !sound.muted;
    soundButton.setAttribute("aria-pressed", sound.muted);
  };
  document.querySelector("#add").onclick = () => field.addBall();
  form.onsubmit = (e) => {
    e.preventDefault();
    if (send.disabled) return;
    const command = input.value.trim().toLowerCase();
    input.value = "";
    if (image) {
      field.addBall(image);
      clearImage();
    } else if (/\b(reset|clear)\b/.test(command)) field.reset();
    else if (/\b(throw|attack)\b/.test(command)) field.throwAll();
    else if (/\b(build|snowman|snowmen)\b|☃|⛄/.test(command)) field.build();
    else if (/\b(snow|blizzard|snowfall|snowstorm)\b|❄/.test(command))
      field.flurry();
    else field.addBall();
  };
})();
