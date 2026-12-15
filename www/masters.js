// A pair activates once, regardless of the levels of its two scrolls.
const bonds = [
  { ids: ['flame','vamp'], name: 'Ember Heart', bonus: 'Burning kills heal 5 more HP' },
  { ids: ['zap','kiFlow'], name: 'Storm Well', bonus: 'Dash hits grant 8 Ki each' },
  { ids: ['haste','spin'], name: 'Whirlwind', bonus: 'Finishers refresh dash' },
  { ids: ['crit','execute'], name: 'Death Mark', bonus: 'Guaranteed crit below 40% HP' },
  { ids: ['iron','thorns'], name: 'Mirror Guard', bonus: 'Reflect twice the damage' }
];
function hasBond(id) {
  return bonds.some(b => b.ids.includes(id) && b.ids.every(key => activePerks[key]));
}
function scrollChoices() {
  const pool = Phaser.Utils.Array.Shuffle(PERK_POOL.filter(p =>
    !(p.id === 'spin' && activePerks.spin) && !(p.id === 'crit' && activePerks.crit >= 5)
    && !(p.id === 'iron' && activePerks.iron >= 5)));
  const partner = pool.find(p => bondOffer(p.id));
  return partner ? [partner, ...pool.filter(p => p !== partner).slice(0, 2)] : pool.slice(0, 3);
}
function bondOffer(id) {
  return !activePerks[id] && bonds.find(b => b.ids.includes(id) && b.ids.some(k => activePerks[k]));
}

function createMasterBar(scene) {
  const bar = scene.masterBar = scene.add.container().setVisible(false);
  scene.masterName = caption(scene, 0, -9, '', 12);
  scene.masterLife = scene.add.rectangle(-118, 5, 236, 6, 0xe44a39).setOrigin(0);
  bar.add([scene.add.rectangle(0, 0, 248, 35, 0x130d21, .95).setStrokeStyle(1, 0xe9a856),
    scene.masterName, scene.masterLife, scene.add.rectangle(0, 8, 2, 8, 0xffdf93)]);
  uiLayer.add(bar);
}

function refreshMaster(scene, e) {
  const ratio = Math.max(0, e.hp / e.maxHp);
  scene.masterBar.setVisible(ratio > 0);
  scene.masterLife.width = 236 * ratio;
  if (ratio <= .5 && !e.enraged && ratio > 0) {
    e.enraged = true;
    e.aimLine.clear();
    e.telegraphTimer = 0;
    e.attackTimer = 340;
    e.turn = 0;
    playCue(scene, 'ultimate');
  }
  scene.masterName.setText(e.enraged ? 'REN  /  SPIRIT FORM' : 'REN  /  DOJO MASTER');
  scene.masterLife.setFillStyle(e.enraged ? 0xb486ff : 0xe44a39);
}

// Warnings and collision use the same locked coordinates and simulation clock.
function beginPattern(e) {
  const boss = e.type === 'boss';
  const order = e.enraged ? ['storm','rush','slam'] : ['rush','slam'];
  e.pattern = boss ? order[e.turn++ % order.length] : e.type === 'brute' ? 'slam' : 'rush';
  e.duration = e.pattern === 'storm' ? 850 : boss ? (e.enraged ? 500 : 700) : e.type === 'brute' ? 820 : 440;
  e.telegraphTimer = e.duration;
  e.radius = e.pattern === 'rush' ? (boss ? 38 : 24) : e.pattern === 'storm' ? 62 : boss ? 132 : 99;
  e.target = { x: player.x, y: player.y };
  if (e.pattern === 'rush') {
    const dx = player.x - e.x, dy = player.y - e.y;
    const len = Math.hypot(dx, dy) || 1;
    e.target.x += dx * 45 / len;
    e.target.y += dy * 45 / len;
    clampToDiamond(e.target);
  }
  e.zones = e.pattern === 'storm' ? [e.target, { x: player.x - 137, y: player.y },
    { x: player.x + 137, y: player.y }] : [e];
}

function lineDistance(e) {
  const dx = e.target.x - e.x, dy = e.target.y - e.y;
  const t = Phaser.Math.Clamp(((player.x - e.x) * dx + (player.y - e.y) * dy) /
    (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(player.x - e.x - dx * t, player.y - e.y - dy * t);
}

function resolvePattern(scene, e, delta) {
  e.telegraphTimer = Math.max(0, e.telegraphTimer - delta);
  const g = e.aimLine.clear();
  const progress = 1 - e.telegraphTimer / e.duration;
  const color = e.enraged ? 0xe193ff : 0xff684c;
  const rush = e.pattern === 'rush';
  const r = e.radius;
  const angle = Math.atan2(e.target.y - e.y, e.target.x - e.x);
  if (rush) {
    g.lineStyle(r * 2, color, .2 + .2 * progress).lineBetween(e.x,e.y,e.target.x,e.target.y);
    g.lineStyle(3, 0xffdeb4).lineBetween(e.x,e.y,
      e.x + (e.target.x - e.x) * progress, e.y + (e.target.y - e.y) * progress);
    g.lineStyle(2, color).strokeCircle(e.target.x, e.target.y, r);
  } else {
    for (const zone of e.zones) {
      g.fillStyle(color, .28).fillCircle(zone.x, zone.y, r * progress);
      g.lineStyle(3, color).strokeCircle(zone.x, zone.y, r);
      g.lineStyle(2, 0xffdf9a).strokeCircle(zone.x, zone.y, r * progress);
    }
  }
  if (e.telegraphTimer > 0) return;
  const hit = rush ? lineDistance(e) <= r :
    e.zones.some(z => Math.hypot(player.x - z.x, player.y - z.y) <= r);
  const flash = scene.add.graphics().lineStyle(5, 0xffedbc);
  if (rush) {
    flash.lineBetween(e.x, e.y, e.target.x, e.target.y);
    e.x = e.target.x;
    e.y = e.target.y;
  } else {
    for (const z of e.zones) flash.strokeCircle(z.x, z.y, r);
  }
  fadeFx(scene, flash, 210);
  g.clear();
  playCue(scene, rush ? 'slash' : 'heavy');
  swing(e, 225);
  slashTrail(scene, e, color, 59, angle, !rush, true);
  e.attackTimer = e.enraged ? 520 : 810;
  if (hit) hurtPlayer(scene, e.dmg, e);
}

function updateSpecial(scene, e, time, delta, scale) {
  const dx = player.x - e.x, dy = player.y - e.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ninja = e.type === 'shinobi';
  const boss = e.type === 'boss';
  const range = ninja ? 155 : boss && (e.enraged ? e.turn % 3 !== 2 : e.turn % 2 === 0) ? 330 : 85;
  let moved = false;
  if (e.telegraphTimer > 0) {
    resolvePattern(scene, e, delta);
  } else {
    e.attackTimer -= delta;
    e.gfx.setScale(dx < 0 ? -scale : scale, scale);
    if (dist <= range && e.attackTimer <= 0) {
      beginPattern(e);
    } else if (dist > 48 || ninja) {
      const side = ninja && dist < 220 ? e.orbit * .88 : 0;
      const forward = side ? (dist > 110 ? .55 : -.15) : 1;
      const step = e.speed * delta / 1000 / dist;
      e.x += (dx * forward - dy * side) * step;
      e.y += (dy * forward + dx * side) * step * .65;
      clampToDiamond(e);
      moved = true;
    }
  }
  animateFighter(e, moved, time);
  e.gfx.setPosition(e.x, e.y);
}
