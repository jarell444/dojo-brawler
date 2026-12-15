// Render jointed poses once per texture. All poses share the same foot anchor.
// Each row is [body lean, lift, stride, blade angle, forward displacement].
const poses = [
  [0,0,0,0,0], [0,1,0,-4,0],
  [7,0,5,-15,0], [9,2,2,-22,0], [8,3,-2,-28,0], [7,1,-5,-22,0],
  [6,0,-5,-14,0], [8,2,-2,-8,0], [9,3,2,-11,0], [8,1,5,-13,0],
  [-12,1,0,-105,-3], [4,1,0,-58,2], [16,0,0,-12,7], [11,-2,0,25,5],
  [4,-1,0,12,2], [-17,2,0,21,-4], [23,-2,6,-24,6]
];

function preparePoses(scene, key) {
  const name = key + '_poses' + (key === 'player' ? saveData.weapon : '');
  if (scene.textures.exists(name)) return name;
  const src = scene.textures.get(key).getSourceImage();
  const size = 96;
  const atlas = scene.textures.createCanvas(name, size * poses.length, size);
  const ctx = atlas.context;
  ctx.imageSmoothingEnabled = false;
  const body = document.createElement('canvas');
  body.width = body.height = 64;
  const paint = body.getContext('2d');
  paint.drawImage(src, 0, 0);
  const hero = key === 'player';
  if (hero) {
    // Separate the blade at the guard, preserving the hand and sleeve.
    paint.clearRect(30, 50, 34, 14);
    paint.clearRect(44, 46, 20, 4);
  }
  poses.forEach(([lean, lift, stride, blade, push], i) => {
    ctx.save();
    ctx.translate(i * size + 16, 16);
    const pivot = hero ? 47 : 51;
    // Keep the hips attached as weight shifts from the planted foot to the lifted foot.
    for (const side of [-1, 1]) {
      const x = side < 0 ? 0 : 27;
      const width = side < 0 ? 27 : 37;
      const toeLift = Math.max(0, side * stride * .65);
      const length = 64 - pivot + lift - toeLift;
      for (let row = 0; row < length; row++) {
        const t = row / length;
        const dx = Math.round(push * (1 - t) + side * stride * t);
        const sourceY = pivot + Math.floor(t * (64 - pivot));
        ctx.drawImage(body, x, sourceY, width, 1, x + dx, pivot - lift + row, width, 1);
      }
    }
    ctx.translate(26 + push, pivot - lift);
    ctx.rotate(lean * Math.PI / 180);
    ctx.translate(-26, -pivot);
    ctx.drawImage(body, 0, 0, 64, pivot + 3, 0, 0, 64, pivot + 3);
    if (hero) {
      ctx.translate(28, 50);
      ctx.rotate(blade * Math.PI / 180);
      drawEquipped(ctx, src, saveData.weapon);
    }
    ctx.restore();
    atlas.add(i, 0, i * size, 0, size, size);
  });
  atlas.refresh();
  return name;
}

function animateFighter(unit, moving, time) {
  const sprite = unit.gfx.sprite;
  if (!sprite) return;
  const clock = time + (unit.bobPhase || 0) * 100;
  let frame = moving ? 2 + Math.floor(clock / 48) % 8 : Math.floor(clock / 520) % 2;
  if (unit.aimTimer > 0 || unit.telegraphTimer > 0) frame = 10;
  if (unit.swingEnd > time) {
    const step = Math.min(4, Math.floor((time - unit.swingStart) * 5 / (unit.swingEnd - unit.swingStart)));
    frame = (unit.comboStep === 2 ? [13,12,11,10,11] : [10,11,12,13,14])[step];
  }
  if (unit.hitStun > 0 || unit.recoilEnd > time) frame = 15;
  if (unit.dashTimer > 0) frame = 16;
  if (sprite.frame.name !== frame) sprite.setFrame(frame);
}

function swing(unit, duration) {
  unit.swingStart = unit.gfx.scene.time.now;
  unit.swingEnd = unit.swingStart + duration;
  animateFighter(unit, false, unit.swingStart);
}

// Short pitched transients and filtered noise, routed through Phaser's mute bus.
const sounds = {
  slash: [1400, 350, .11, .12, 'noise'], dash: [800, 100, .2, .17, 'noise'],
  hit: [210, 58, .09, .21], heavy: [170, 32, .17, .31],
  spark: [1560, 810, .13, .06], hurt: [122, 40, .19, .17, 'sawtooth'],
  ultimate: [110, 880, .42, .16], step: [240, 80, .055, .06, 'noise'],
  bow: [600, 160, .16, .08], fall: [380, 70, .25, .09, 'noise']
};

function playCue(scene, cue) {
  const audio = scene.sound;
  const ctx = audio.context;
  if (saveData.effects === 0 || saveData.muted || !ctx || ctx.state !== 'running' || audio.mute) return;
  const t = ctx.currentTime;
  scene.lastCue ??= {};
  if (t - scene.lastCue[cue] < .045) return;
  scene.lastCue[cue] = t;
  const [from, to, length, volume, type] = sounds[cue];
  const level = volume * (saveData.effects ?? 1);
  const gain = ctx.createGain();
  let source, pitch;
  if (type === 'noise') {
    if (!audio.combatNoise) {
      audio.combatNoise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .3), ctx.sampleRate);
      const samples = audio.combatNoise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    source = ctx.createBufferSource();
    source.buffer = audio.combatNoise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    source.connect(filter).connect(gain);
    pitch = filter.frequency;
  } else {
    source = ctx.createOscillator();
    source.type = type || 'triangle';
    source.connect(gain);
    pitch = source.frequency;
  }
  pitch.setValueAtTime(from * (.94 + Math.random() * .12), t);
  pitch.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(level, t + .005);
  gain.gain.exponentialRampToValueAtTime(.0001, t + length);
  gain.connect(audio.destination);
  source.start(t);
  source.stop(t + length);
}

function fadeFx(scene, obj, duration, props = {}) {
  worldLayer.add(obj);
  scene.tweens.add({ targets: obj, duration, alpha: 0, ...props, onComplete: () => obj.destroy() });
}

function slashTrail(scene, unit, color, radius, angle, circular, heavy) {
  const trail = scene.add.graphics().setPosition(unit.x, unit.y - 9);
  const sign = unit.comboStep === 2 ? -1 : 1;
  const span = circular ? Math.PI * 2 : 2.35;
  for (let i = 0; i < 22; i++) {
    const t = i / 22;
    const a = sign * span * (t - .5);
    const b = sign * span * (t + 1 / 22 - .5);
    for (const r of [radius, radius - 9]) {
      const outer = r === radius;
      trail.lineStyle(outer ? 2 + t * (heavy ? 11 : 6) : 2, outer ? color : 0xfff6dc, .16 + .82 * t);
      trail.lineBetween(Math.cos(a) * r, Math.sin(a) * r * .78,
        Math.cos(b) * r, Math.sin(b) * r * .78);
    }
  }
  trail.setRotation(angle - sign * .5).setScale(.78);
  fadeFx(scene, trail, heavy ? 210 : 155, { rotation: angle + sign * .5, scale: 1.1 });
}

function impact(scene, unit, amount, critical, hurt = false) {
  const color = hurt ? 0xff6159 : critical ? 0xffd348 : 0xfff4cc;
  const direction = Math.atan2(unit.y - player.y, unit.x - player.x);
  const burst = scene.add.graphics().setPosition(unit.x, unit.y - 9);
  for (let i = 0; i < 11; i++) {
    const a = direction + i * 2.4;
    const length = (i % 3 + 2) * 6 * (1 + Math.cos(a - direction) * .45);
    const x = length * Math.cos(a), y = length * Math.sin(a);
    burst.lineStyle(i % 3 + 1, i % 2 ? color : 0xff9933);
    burst.lineBetween(x * .36, y * .36, x, y);
  }
  burst.setScale(.45);
  fadeFx(scene, burst, 175, { scale: critical ? 2.1 : 1.45 });
  const label = scene.add.text(unit.x, unit.y - 55, (hurt ? '-' : '') + amount + (critical ? '!' : ''), {
    fontFamily: 'monospace', fontStyle: 'bold', fontSize: critical ? '28px' : '20px',
    color: '#' + color.toString(16), stroke: '#23162c', strokeThickness: 4
  }).setOrigin(.5);
  fadeFx(scene, label, 490, { y: label.y - 48, x: label.x + Math.cos(direction) * 25, ease: 'Quad.easeOut' });
  playCue(scene, hurt ? 'hurt' : critical ? 'spark' : 'hit');
}

function footfall(scene, unit, time) {
  const dash = unit.dashTimer > 0;
  if (time < unit.nextStep && !dash) return;
  if (dash && time < unit.nextEcho) return;
  if (dash && unit.gfx.sprite) {
    const sprite = unit.gfx.sprite;
    const echo = scene.add.image(unit.x, unit.y - 10, sprite.texture.key, sprite.frame.name)
      .setScale(unit.gfx.scaleX * sprite.scaleX, sprite.scaleY).setAlpha(.46).setTint(0x7adfff);
    fadeFx(scene, echo, 145);
    worldLayer.moveBelow(echo, unit.gfx);
    unit.nextEcho = time + 30;
  } else {
    playCue(scene, 'step');
  }
  unit.nextStep = time + 192;
  const dust = scene.add.ellipse(unit.x, unit.y + 21, 14, 5, 0xffdbad, .4);
  fadeFx(scene, dust, 200, { scale: 2, y: dust.y - 8 });
}

// Pixel-scale silhouettes drawn relative to the hand in each cached pose.
function drawEquipped(ctx, src, key) {
  const accent = '#' + WEAPONS[key].color.toString(16).padStart(6, '0');
  const block = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const ink = '#140f23', edge = '#fff6d2';
  if (['katana', 'wakizashi', 'odachi'].includes(key)) {
    const scale = key === 'odachi' ? 1.32 : key === 'wakizashi' ? .63 : 1;
    ctx.scale(scale, scale);
    ctx.drawImage(src, 30, 50, 34, 6, 2, 0, 34, 6);
    ctx.drawImage(src, 44, 46, 20, 4, 16, -4, 20, 4);
    if (key !== 'katana') block(5, 1, 16, 1, accent);
    return;
  }
  block(-5, -2, 37, 5, ink);
  block(-5, -1, 37, 2, '#bd733d');
  if (key === 'kanabo') {
    block(9, -6, 22, 12, ink);
    block(10, -5, 20, 9, '#573047');
    for (let i = 12; i < 31; i += 5) {
      block(i, -7, 2, 14, accent);
      block(i, -3, 2, 2, edge);
    }
  } else if (key === 'kusarigama') {
    block(12, -14, 4, 15, ink);
    block(13, -13, 2, 14, accent);
    block(1, -16, 16, 5, ink);
    block(2, -15, 13, 2, edge);
    for (let i = 0; i < 7; i++) block(17 + i * 2, 2 + i, 2, 2, accent);
    block(29, 7, 5, 5, ink);
    block(30, 8, 3, 3, accent);
  } else {
    block(-16, -1, 16, 3, '#c57c4d');
    block(23, -4, 16, 7, ink);
    block(24, -3, 14, 3, accent);
    block(25, 0, 13, 2, edge);
    block(38, -4, 4, 3, edge);
  }
}
