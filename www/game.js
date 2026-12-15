const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#16110e',
  pixelArt: true,
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER
  },
  input: {
    activePointers: 3
  },
  scene: { preload, create, update }
};

const game = new Phaser.Game(config);

function preload() {
  this.load.image('ren', 'assets/ren.png');
  this.load.image('title', 'assets/title.png');
  this.load.image('eclipse', 'assets/eclipse.png');
  this.load.image('quarters', 'assets/quarters.png');
  this.load.image('terrace', 'assets/terrace.png');
  // Fighters
  this.load.image('player', 'assets/player.png');
  this.load.image('enemy_ronin', 'assets/enemy_ronin.png');
  this.load.image('enemy_shinobi', 'assets/enemy_shinobi.png');
  this.load.image('enemy_archer', 'assets/enemy_archer.png');
  this.load.image('enemy_brute', 'assets/enemy_brute.png');
  this.load.image('enemy_boss', 'assets/enemy_boss.png');

  // Hub & Arena Props
  this.load.image('prop_wardrobe', 'assets/prop_wardrobe.png');
  this.load.image('prop_weapons', 'assets/prop_weapons.png');
  this.load.image('prop_workbench', 'assets/prop_workbench.png');
  this.load.image('prop_gate', 'assets/prop_gate.png');
  this.load.image('prop_lantern', 'assets/prop_lantern.png');

  // UI Controls
  this.load.image('btn_slash', 'assets/btn_slash.png');
  this.load.image('btn_dash', 'assets/btn_dash.png');
  this.load.image('btn_ult', 'assets/btn_ult.png');
  this.load.image('joy_thumb', 'assets/joy_thumb.png');
  this.load.image('btn_pause', 'assets/btn_pause.png');
}

function hasTex(scene, key) {
  return scene.textures.exists(key) && scene.textures.get(key).key !== '__MISSING';
}

// --- WEAPON DEFINITIONS (6 weapons, 1 every 10 levels) ---
const WEAPONS = {
  katana:     { name: 'Katana',     ultName: 'Iaido Flash',      unlockLv: 1,  dmg: 20, finisherDmg: 36, cd: 190, reach: 68,  arcR: 38, color: 0x38bdf8, kb: 22, breaksArmor: false, isCircular: false },
  wakizashi:  { name: 'Wakizashi',  ultName: 'Shadow Flurry',    unlockLv: 10, dmg: 15, finisherDmg: 28, cd: 118, reach: 56,  arcR: 30, color: 0x34d399, kb: 12, breaksArmor: false, isCircular: false },
  naginata:   { name: 'Naginata',   ultName: 'Dragon Whirlwind', unlockLv: 20, dmg: 24, finisherDmg: 42, cd: 245, reach: 102, arcR: 56, color: 0xf472b6, kb: 32, breaksArmor: false, isCircular: false },
  odachi:     { name: 'Odachi',     ultName: 'Earthshaker',      unlockLv: 30, dmg: 38, finisherDmg: 64, cd: 325, reach: 94,  arcR: 52, color: 0xfb923c, kb: 48, breaksArmor: true,  isCircular: false },
  kanabo:     { name: 'Kanabo',     ultName: 'Oni Cyclone',      unlockLv: 40, dmg: 28, finisherDmg: 48, cd: 280, reach: 82,  arcR: 62, color: 0xef4444, kb: 44, breaksArmor: true,  isCircular: true  },
  kusarigama: { name: 'Kusarigama', ultName: "Reaper's Web",     unlockLv: 50, dmg: 23, finisherDmg: 40, cd: 165, reach: 128, arcR: 34, color: 0xc084fc, kb: 18, breaksArmor: false, isCircular: false }
};

// --- WARDROBE SKINS ---
const SKINS = {
  cobalt:   { name: 'Cobalt Ronin',     robe: 0x3b82f6, accent: 0xfef08a, tint: null,     cost: 0 },
  crimson:  { name: 'Crimson Demon',    robe: 0x991b1b, accent: 0xfca5a5, tint: 0xff8a8a, cost: 50 },
  jade:     { name: 'Jade Shadow',      robe: 0x047857, accent: 0x6ee7b7, tint: 0x86efac, cost: 75 },
  shogun:   { name: 'Golden Shogun',    robe: 0xd97706, accent: 0xfef9c3, tint: 0xfde047, cost: 120 },
  phantom:  { name: 'Midnight Phantom', robe: 0x312e81, accent: 0xc084fc, tint: 0xc4b5fd, cost: 150 }
};

// --- WORKBENCH PERMANENT UPGRADES ---
const UPGRADES = [
  { id: 'hp',     name: 'Iron Body',        desc: '+15 Max HP',        max: 5, baseCost: 30, stepCost: 25 },
  { id: 'dmg',    name: 'Sharpened Steel',  desc: '+6% Base Damage',   max: 5, baseCost: 35, stepCost: 30 },
  { id: 'spd',    name: 'Swift Sandals',    desc: '+5% Move Speed',    max: 5, baseCost: 25, stepCost: 25 },
  { id: 'ki',     name: 'Spirit Vessel',    desc: '+15% Ki Gain',      max: 5, baseCost: 30, stepCost: 25 },
  { id: 'xp',     name: "Scholar's Scroll", desc: '+15% XP Gain',      max: 5, baseCost: 35, stepCost: 30 },
  { id: 'revive', name: 'Second Wind',      desc: '1 Revive per Run',  max: 1, baseCost: 150, stepCost: 0 }
];

// --- PER-RUN PERK POOL ---
const PERK_POOL = [
  { id: 'flame',   name: 'Flame Edge',     desc: 'Slashes ignite enemies\nfor 4 burn dmg/tick',      color: 0xf97316 },
  { id: 'vamp',    name: 'Bloodthirst',    desc: 'Restore +3 HP\non every enemy kill',               color: 0xef4444 },
  { id: 'zap',     name: 'Lightning Dash', desc: 'Dashing zaps nearby\nenemies for 14 damage',       color: 0x38bdf8 },
  { id: 'spin',    name: '360° Finisher',  desc: 'Your 3rd combo hit\nstrikes all around you',       color: 0xfacc15 },
  { id: 'haste',   name: 'Wind Step',      desc: '+10% Move Speed &\n-8% Attack Cooldown',           color: 0x34d399 },
  { id: 'kiFlow',  name: 'Ki Surge',       desc: '+25% faster Ki gain &\n+15% Ultimate damage',      color: 0xa855f7 },
  { id: 'crit',    name: 'Focused Eye',    desc: '+18% chance to land\n1.6x Critical Strikes',       color: 0xfde047 },
  { id: 'iron',    name: 'Iron Hakama',    desc: 'Reduce all incoming\ndamage by 12%',               color: 0x94a3b8 },
  { id: 'thorns',  name: 'Spiked Armor',   desc: 'Reflect 20 damage to\nmelee attackers on hit',     color: 0xe11d48 },
  { id: 'execute', name: 'Merciless',      desc: '+25% bonus damage to\nenemies below 40% HP',       color: 0xd946ef }
];

// --- PERSISTENT SAVE DATA ---
const SAVE_KEY = 'dojo_brawler_save_v1';
const MAX_REBIRTHS = 10;
const REBIRTH_REQ_LV = 30;
let saveData = loadSave();
let nextSceneMode = 'hub';

function getDefaultSave() {
  return {
    level: 1,
    xp: 0,
    yen: 0,
    weapon: 'katana',
    skin: 'cobalt',
    unlockedSkins: ['cobalt'],
    upgrades: { hp: 0, dmg: 0, spd: 0, ki: 0, xp: 0, revive: 0 },
    highWave: 1,
    rebirths: 0,
    unlockAll: false
  };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const def = getDefaultSave();
      const merged = Object.assign(def, parsed);
      merged.upgrades = Object.assign(def.upgrades, parsed.upgrades || {});
      if (!Array.isArray(merged.unlockedSkins)) merged.unlockedSkins = ['cobalt'];
      return merged;
    }
  } catch (e) {}
  return getDefaultSave();
}

function writeSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)); } catch (e) {}
}

function xpForNextLevel(lv) {
  return Math.round(130 * Math.pow(1.25, lv - 1));
}

function getRebirthMult() {
  return 1 + saveData.rebirths * 0.05;
}

function getUpgradeDmgMult() {
  return 1 + (saveData.upgrades.dmg || 0) * 0.06;
}

function getPlayerMaxHp() {
  const base = 100 + (saveData.level - 1) * 10 + (saveData.upgrades.hp || 0) * 15;
  return Math.round(base * getRebirthMult());
}

// --- GAME STATE ---
let gameMode = 'hub';
let player, enemies, projectiles, hubStations, nearestStation;
let uiLayer, worldLayer, menuLayer, aboutLayer, perkLayer, hubModalLayer, unlockToast;
let wave = 1;
let score = 0;
let revivesLeft = 0;
let isGameOver = false;
let isPaused = false;
let isSlashHeld = false;
let waveSpawnQueue = [];
let spawnTimer = 0;
let waveClearPending = false;
let pendingRestAfterPerk = false;
let pendingRestWaveNum = 0;
let activePerks = {};

// --- VIRTUAL CONTROLS ---
let joyBase, joyThumb, slashBtn, slashLbl, dashBtn, dashLbl, ultBtn, ultLbl, pauseBtn, pauseLbl;
let joyVector = { x: 0, y: 0 };
let joyPointerId = null;
let joyOrigin = { x: 130, y: 400 };
const JOY_RADIUS = 60;

// --- ISOMETRIC ARENA / HUB BOUNDS ---
let currentBoundsRX = 420;
let currentBoundsRY = 210;

function create() {
  this.freeze = 0;
  this.onResume = null;
  gameMode = nextSceneMode;
  joyPointerId = null;
  joyVector = { x: 0, y: 0 };
  isGameOver = false;
  isPaused = false;
  isSlashHeld = false;
  wave = 1;
  score = 0;
  revivesLeft = saveData.upgrades.revive || 0;
  waveSpawnQueue = [];
  spawnTimer = 0;
  waveClearPending = false;
  pendingRestAfterPerk = false;
  activePerks = {};
  projectiles = [];
  enemies = [];
  hubStations = [];
  nearestStation = null;

  if (!WEAPONS[saveData.weapon] || (!saveData.unlockAll && saveData.level < WEAPONS[saveData.weapon].unlockLv)) {
    saveData.weapon = 'katana';
    writeSave();
  }
  if (!SKINS[saveData.skin]) {
    saveData.skin = 'cobalt';
    writeSave();
  }

  worldLayer = this.add.container(0, 0);

  const hub = gameMode === 'hub';
  currentBoundsRX = hub ? 265 : 420;
  currentBoundsRY = hub ? 132 : 210;
  this.layoutScenery = createScenery(this, hub, worldLayer, currentBoundsRX, currentBoundsRY);
  if (hub) buildHubStations(this);

  const maxHp = getPlayerMaxHp();
  const skin = SKINS[saveData.skin];
  player = {
    x: 0,
    y: 0,
    hp: maxHp,
    maxHp: maxHp,
    ki: 0,
    maxKi: 100,
    speed: 315,
    facingX: 1,
    facingY: 0,
    comboStep: 0,
    attackCooldown: 0,
    dashCooldown: 0,
    dashTimer: 0,
    invulnTimer: 0,
    gfx: this.add.container(0, 0)
  };
  buildFighterVisuals(this, player.gfx, 'player', skin.robe, skin.accent, false);
  applyPlayerSkinVisuals();
  worldLayer.add(player.gfx);
  if (!hub) {
    // Keep a visible point of reference when a crowd surrounds the player.
    player.marker = this.add.triangle(0, -68, 0, 0, 18, 0, 9, 10, 0xffdb70)
      .setStrokeStyle(2, 0x251320);
    worldLayer.add(player.marker);
  }

  createTouchControls(this);
  createHUD(this);
  createMasterBar(this);
  createUnlockToast(this);
  createPerkOverlay(this);
  createMenuOverlay(this);
  createAboutOverlay(this);
  createHubModalOverlay(this);
  createPresentation(this);
  setupRun(this);
  layoutUI(this);

  if (gameMode === 'hub') {
    ultBtn.setVisible(false);
    ultLbl.setVisible(false);
    waveText.setText('DOJO QUARTERS');
    scoreText.setText(`¥ ${saveData.yen}`);
    bannerText.setText('DOJO QUARTERS');
    this.tweens.add({ targets: bannerText, alpha: { from: 1, to: 0 }, duration: 1200 });
  } else {
    startWave(this, wave);
  }

  const resize = () => layoutUI(this);
  this.scale.on('resize', resize);
  this.events.once('shutdown', () => this.scale.off('resize', resize));
}

function buildHubStations(scene) {
  const specs = [
    { id: 'wardrobe',  spriteKey: 'prop_wardrobe',  label: 'WARDROBE\n(Skins)',      x: -115, y: -55, color: 0x7c2d12, accent: 0xfdba74 },
    { id: 'weapons',   spriteKey: 'prop_weapons',   label: 'WEAPON RACK\n(Armory)',  x: 115,  y: -55, color: 0x334155, accent: 0x93c5fd },
    { id: 'workbench', spriteKey: 'prop_workbench', label: 'WORKBENCH\n(Upgrades)',  x: -115, y: 55,  color: 0x713f12, accent: 0xfde047 },
    { id: 'gate',      spriteKey: 'prop_gate',      label: 'DOJO GATE\n(Start Run)', x: 115,  y: 55,  color: 0x991b1b, accent: 0xfef08a }
  ];

  specs.forEach((s) => {
    const c = scene.add.container(s.x, s.y).setDepth(s.y);
    const ring = scene.add.ellipse(0, 14, 66, 30, s.accent, 0.12).setStrokeStyle(2, s.accent, 0.5);
    const shadow = scene.add.ellipse(0, 14, 52, 22, 0x000000, 0.45);
    c.add([ring, shadow]);

    if (hasTex(scene, s.spriteKey)) {
      const sprite = scene.add.image(0, -14, s.spriteKey).setScale(1.25);
      c.add(sprite);
    } else {
      const box = scene.add.rectangle(0, -4, 42, 34, s.color).setStrokeStyle(2, s.accent);
      const top = scene.add.rectangle(0, -18, 46, 8, s.accent);
      c.add([box, top]);
    }

    const [name, action] = s.label.split('\n');
    const lbl = scene.add.text(0, 32, name, {
      backgroundColor: '#251320', padding: { x: 6, y: 3 },
      fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#ffffff',
      stroke: '#000000', strokeThickness: 3, align: 'center'
    }).setOrigin(0.5);
    lbl.setColor('#ffe0a0');
    c.add(lbl);

    worldLayer.add(c);
    hubStations.push({ id: s.id, name, action: action.slice(1, -1).toUpperCase(), x: s.x, y: s.y, container: c, ring, lbl, accent: s.accent });
  });
}

// --- SPRITE-ENABLED FIGHTER BUILDER ---
function buildFighterVisuals(scene, container, spriteKey, robeColor, accentColor, isArcher) {
  const shadow = scene.add.ellipse(0, 14, 34, 15, 0x000000, 0.45);
  container.add(shadow);

  if (hasTex(scene, spriteKey)) {
    const sprite = scene.add.image(0, -10, preparePoses(scene, spriteKey), 0).setOrigin(0.5, 0.5).setScale(gameMode === 'hub' ? 1.16 : 1.36);
    container.add(sprite);
    container.sprite = sprite;
    container.baseColor = robeColor;
  } else {
    const body = scene.add.rectangle(0, -4, 24, 32, robeColor).setStrokeStyle(2, 0x111111);
    const head = scene.add.circle(0, -25, 10, 0xf3d2b3).setStrokeStyle(2, 0x111111);
    const band = scene.add.rectangle(0, -28, 22, 5, accentColor);
    let weaponGfx = isArcher
      ? scene.add.arc(13, -6, 12, -75, 75, false, 0x000000, 0).setStrokeStyle(3, 0xd97706)
      : scene.add.rectangle(15, -6, 20, 3, 0xe2e8f0).setStrokeStyle(1, 0x0f172a).setAngle(-25);

    container.add([body, head, band, weaponGfx]);
    container.bodyRect = body;
    container.bandRect = band;
    container.baseColor = robeColor;
  }
}

function setFighterFlash(container, colorHex, solidFill = false) {
  if (container.sprite) {
    if (solidFill) container.sprite.setTintFill(colorHex);
    else container.sprite.setTint(colorHex);
  } else if (container.bodyRect) {
    container.bodyRect.setFillStyle(colorHex);
  }
}

function clearFighterFlash(container, isPlayer = false) {
  if (isPlayer) {
    applyPlayerSkinVisuals();
    return;
  }
  if (container.sprite) {
    container.sprite.clearTint();
  } else if (container.bodyRect) {
    container.bodyRect.setFillStyle(container.baseColor);
  }
}

function applyPlayerSkinVisuals() {
  const skin = SKINS[saveData.skin] || SKINS.cobalt;
  if (player.gfx.sprite) {
    if (skin.tint) player.gfx.sprite.setTint(skin.tint);
    else player.gfx.sprite.clearTint();
  } else if (player.gfx.bodyRect) {
    player.gfx.bodyRect.setFillStyle(skin.robe);
    if (player.gfx.bandRect) player.gfx.bandRect.setFillStyle(skin.accent);
  }
  player.gfx.baseColor = skin.robe;
}

// --- PIXEL-ART TOUCH CONTROLS ---
function createTouchControls(scene) {
  uiLayer = scene.add.container(0, 0).setDepth(2000);

  // Joystick Base & Medallion Thumb
  joyBase = scene.add.circle(0, 0, JOY_RADIUS, 0x1e1815, 0.35).setStrokeStyle(2, 0xd97706, 0.65);
  if (hasTex(scene, 'joy_thumb')) {
    joyThumb = scene.add.image(0, 0, 'joy_thumb').setScale(0.95).setAlpha(0.92);
  } else {
    joyThumb = scene.add.circle(0, 0, 26, 0xffffff, 0.45);
  }
  uiLayer.add([joyBase, joyThumb]);

  scene.input.on('pointerdown', (p) => {
    if (isGameOver || isPaused) return;
    if ((saveData.leftHand ? p.x > scene.scale.width / 2 : p.x < scene.scale.width / 2) && joyPointerId === null) {
      joyPointerId = p.id;
      updateJoystick(p.x, p.y);
    }
  });

  scene.input.on('pointermove', (p) => {
    if (!isPaused && !isGameOver && p.id === joyPointerId) updateJoystick(p.x, p.y);
  });

  const resetJoy = (p) => {
    if (p.id === joyPointerId) {
      joyPointerId = null;
      joyVector = { x: 0, y: 0 };
      joyThumb.setPosition(joyOrigin.x, joyOrigin.y);
    }
  };
  scene.input.on('pointerup', resetJoy);
  scene.input.on('pointercancel', resetJoy);

  // SLASH Button
  if (hasTex(scene, 'btn_slash')) {
    slashBtn = scene.add.image(0, 0, 'btn_slash').setScale(1.65).setInteractive();
    slashBtn.isSprite = true;
    slashBtn.baseScale = 1.65;
  } else {
    slashBtn = scene.add.circle(0, 0, 52, 0xef4444, 0.38).setStrokeStyle(3, 0xfca5a5, 0.9).setInteractive();
    slashBtn.isSprite = false;
  }
  slashLbl = scene.add.text(0, 0, 'SLASH', {
    fontFamily: 'monospace', fontSize: '18px', fontStyle: 'bold', color: '#ffffff',
    stroke: '#000000', strokeThickness: 4
  }).setOrigin(0.5);
  if (slashBtn.isSprite) slashLbl.setVisible(false);

  slashBtn.on('pointerdown', () => {
    if (slashBtn.isSprite) slashBtn.setScale(slashBtn.baseScale * 0.9);
    if (gameMode === 'hub' && nearestStation) {
      interactWithStation(scene, nearestStation.id);
      return;
    }
    isSlashHeld = true;
    triggerSlash(scene, false);
  });
  const releaseSlash = () => {
    isSlashHeld = false;
    if (slashBtn.isSprite) slashBtn.setScale(slashBtn.baseScale);
  };
  slashBtn.on('pointerup', releaseSlash);
  slashBtn.on('pointerout', releaseSlash);

  // DASH Button
  if (hasTex(scene, 'btn_dash')) {
    dashBtn = scene.add.image(0, 0, 'btn_dash').setScale(1.22).setInteractive();
    dashBtn.isSprite = true;
    dashBtn.baseScale = 1.22;
  } else {
    dashBtn = scene.add.circle(0, 0, 38, 0x38bdf8, 0.38).setStrokeStyle(3, 0xbae6fd, 0.9).setInteractive();
    dashBtn.isSprite = false;
  }
  dashLbl = scene.add.text(0, 0, 'DASH', { fontFamily: 'monospace', fontSize: '14px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
  if (dashBtn.isSprite) dashLbl.setVisible(false);

  dashBtn.on('pointerdown', () => {
    if (dashBtn.isSprite) dashBtn.setScale(dashBtn.baseScale * 0.9);
    triggerDash(scene);
  });
  const releaseDash = () => { if (dashBtn.isSprite) dashBtn.setScale(dashBtn.baseScale); };
  dashBtn.on('pointerup', releaseDash);
  dashBtn.on('pointerout', releaseDash);

  // ULTIMATE Button
  if (hasTex(scene, 'btn_ult')) {
    ultBtn = scene.add.image(0, 0, 'btn_ult').setScale(1.18).setInteractive();
    ultBtn.isSprite = true;
    ultBtn.baseScale = 1.18;
  } else {
    ultBtn = scene.add.circle(0, 0, 36, 0x334155, 0.35).setStrokeStyle(2, 0x64748b, 0.7).setInteractive();
    ultBtn.isSprite = false;
  }
  ultLbl = scene.add.text(0, 0, 'ULT', { fontFamily: 'monospace', fontSize: '14px', fontStyle: 'bold', color: '#94a3b8' }).setOrigin(0.5);
  if (ultBtn.isSprite) ultLbl.setVisible(false);

  ultBtn.on('pointerdown', () => {
    if (ultBtn.isSprite && player.ki >= player.maxKi) ultBtn.setScale(ultBtn.baseScale * 0.9);
    triggerUltimate(scene);
  });
  const releaseUlt = () => { if (ultBtn.isSprite) ultBtn.setScale(ultBtn.baseScale); };
  ultBtn.on('pointerup', releaseUlt);
  ultBtn.on('pointerout', releaseUlt);

  // PAUSE Button
  if (hasTex(scene, 'btn_pause')) {
    pauseBtn = scene.add.image(0, 0, 'btn_pause').setScale(0.72).setInteractive();
    pauseBtn.isSprite = true;
  } else {
    pauseBtn = scene.add.rectangle(0, 0, 42, 34, 0x1f2937, 0.85).setStrokeStyle(2, 0xe2e8f0).setInteractive();
    pauseBtn.isSprite = false;
  }
  pauseLbl = scene.add.text(0, 0, '||', { fontFamily: 'monospace', fontSize: '18px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
  if (pauseBtn.isSprite) pauseLbl.setVisible(false);

  pauseBtn.on('pointerdown', () => {
    if (!isPaused && !isGameOver && !waveClearPending) {
      openMenu(scene, 'PAUSED', 'pause');
    }
  });

  uiLayer.add([slashBtn, slashLbl, dashBtn, dashLbl, ultBtn, ultLbl, pauseBtn, pauseLbl]);
}

function updateJoystick(px, py) {
  const dx = px - joyOrigin.x;
  const dy = py - joyOrigin.y;
  const dist = Math.hypot(dx, dy);
  const radius = JOY_RADIUS * joyBase.scaleX;
  const clamped = Math.min(dist, radius);
  const angle = Math.atan2(dy, dx);

  joyThumb.setPosition(joyOrigin.x + Math.cos(angle) * clamped, joyOrigin.y + Math.sin(angle) * clamped);

  if (dist > 8) {
    joyVector.x = Math.cos(angle) * (clamped / radius);
    joyVector.y = Math.sin(angle) * (clamped / radius);
  } else {
    joyVector = { x: 0, y: 0 };
  }
}

let hpBg, hpBarFill, kiBg, kiBarFill, lvText, waveText, scoreText, bannerText;

function createHUD(scene) {
  const plate = (width, height) => {
    const g = scene.add.graphics();
    g.fillStyle(0x150f1c, .94).fillRect(0, 0, width, height);
    g.lineStyle(1, 0xb67a42).strokeRect(2, 2, width - 4, height - 4);
    for (const x of [2, width - 6]) for (const y of [2, height - 6]) {
      g.fillStyle(0xffd587).fillRect(x, y, 4, 4);
    }
    return g;
  };
  const label = (size, text, color = '#ffe1a1') => scene.add.text(0, 0, text, {
    fontFamily: 'monospace', fontStyle: 'bold', fontSize: size + 'px', color
  });
  const bar = (x, y, w, h, color) => scene.add.rectangle(x, y, w, h, color).setOrigin(0);
  hpBg = bar(37, 9, 150, 10, 0x4e2633);
  scene.damageTrail = bar(37, 9, 150, 10, 0xffcb8a);
  hpBarFill = bar(37, 9, 150, 10, 0xe45142);
  kiBg = bar(37, 24, 150, 6, 0x283452);
  kiBarFill = bar(37, 24, 0, 6, 0x58dbe9);
  lvText = label(11, '').setPosition(11, 35);
  waveText = label(15, 'WAVE 1').setOrigin(.5).setPosition(80, 16);
  scoreText = label(14, 'KILLS: 0').setOrigin(.5).setPosition(51, 16);
  scene.vitals = scene.add.container(0, 0, [plate(200, 56), hpBg, scene.damageTrail, hpBarFill, kiBg, kiBarFill,
    bar(37, 9, 150, 2, 0xffe7aa).setAlpha(.35), label(11, 'HP').setPosition(12, 8),
    label(11, 'KI').setPosition(12, 21), lvText]);
  scene.heading = scene.add.container(0, 0, [plate(160, 32), waveText]);
  scene.tally = scene.add.container(0, 0, [plate(102, 32), scoreText]);

  bannerText = scene.add.text(0, 0, '', {
    fontFamily: 'monospace', fontSize: '34px', fontStyle: 'bold', color: '#ffffff',
    stroke: '#000000', strokeThickness: 6, align: 'center'
  }).setOrigin(0.5).setDepth(2500);

  uiLayer.add([scene.vitals, scene.heading, scene.tally]);
  updateLevelHUD();
  updateKiBar();
}

function updateLevelHUD() {
  const needed = xpForNextLevel(saveData.level);
  const wName = WEAPONS[saveData.weapon].name.toUpperCase();
  const rTag = saveData.rebirths > 0 ? ` [R${saveData.rebirths}]` : '';
  lvText.setText(`LV ${saveData.level}${rTag}  ${wName}  ${saveData.xp}/${needed} XP`);
  lvText.setScale(Math.min(1, 178 / lvText.width));
  const sprite = player.gfx.sprite;
  if (sprite) {
    const texture = preparePoses(sprite.scene, 'player');
    if (sprite.texture.key !== texture) sprite.setTexture(texture, 0);
  }
  if (gameMode === 'hub') {
    scoreText.setText(`¥ ${saveData.yen}`);
  }
}

function updateKiBar() {
  const ratio = Math.min(1, player.ki / player.maxKi);
  kiBarFill.width = 150 * ratio;
  const ready = ratio >= 1;
  kiBarFill.setFillStyle(ready ? 0xfacc15 : 0x38bdf8);

  if (ultBtn.isSprite) {
    if (ready) {
      ultBtn.clearTint().setAlpha(saveData.opacity ?? 1);
    } else {
      ultBtn.setTint(0x555555).setAlpha(.52 * (saveData.opacity ?? 1));
    }
  } else {
    if (ready) {
      ultBtn.setFillStyle(0xf59e0b, 0.65).setStrokeStyle(3, 0xfef08a, 1);
      ultLbl.setColor('#ffffff');
    } else {
      ultBtn.setFillStyle(0x334155, 0.35).setStrokeStyle(2, 0x64748b, 0.7);
      ultLbl.setColor('#94a3b8');
    }
  }
}

function addKi(scene, amount) {
  const perkMult = activePerks.kiFlow ? (1 + 0.25 * activePerks.kiFlow) : 1;
  const upgMult = 1 + (saveData.upgrades.ki || 0) * 0.15;
  player.ki = Math.min(player.maxKi, player.ki + amount * perkMult * upgMult);
  if (player.ki >= player.maxKi && !saveData.kiTip && gameMode === 'arena') {
    saveData.kiTip = true;
    setLesson(scene, 5);
    writeSave();
  }
  updateKiBar();
}

// --- HUB INTERACTION MODAL ---
let hubModalTitle, hubModalSub, hubModalContent;

function createHubModalOverlay(scene) {
  hubModalLayer = scene.add.container(0, 0).setDepth(3050).setVisible(false);

  const bg = scene.add.rectangle(0, 0, 2000, 2000, 0x000000, 0.76).setInteractive();
  const panel = scene.add.rectangle(0, 0, 560, 340, 0x151326, 0.98).setStrokeStyle(3, 0xd97706);
  hubModalTitle = scene.add.text(0, -142, '', { fontFamily: 'monospace', fontSize: '21px', fontStyle: 'bold', color: '#fde047' }).setOrigin(0.5);
  hubModalSub = scene.add.text(0, -114, '', { fontFamily: 'monospace', fontSize: '13px', color: '#cbd5e1' }).setOrigin(0.5);
  hubModalContent = scene.add.container(0, 0);

  const closeBtn = scene.add.rectangle(0, 134, 180, 36, 0x29263e).setStrokeStyle(2, 0xb98453).setInteractive();
  const closeLbl = scene.add.text(0, 134, 'CLOSE', { fontFamily: 'monospace', fontSize: '15px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
  closeBtn.on('pointerdown', () => {
    isPaused = false;
    hubModalLayer.setVisible(false);
  });

  hubModalLayer.add([bg, panel, hubModalTitle, hubModalSub, hubModalContent, closeBtn, closeLbl]);
}

function interactWithStation(scene, stationId) {
  if (stationId === 'gate') {
    nextSceneMode = 'arena';
    scene.scene.restart();
    return;
  }

  isPaused = true;
  isSlashHeld = false;
  joyPointerId = null;
  joyVector = { x: 0, y: 0 };
  joyThumb.setPosition(joyOrigin.x, joyOrigin.y);

  if (stationId === 'wardrobe') renderWardrobeModal(scene);
  else if (stationId === 'weapons') renderWeaponRackModal(scene);
  else if (stationId === 'workbench') renderWorkbenchModal(scene);

  reveal(scene, hubModalLayer);
}

function renderWardrobeModal(scene) {
  hubModalContent.removeAll(true);
  hubModalTitle.setText('WARDROBE - SAMURAI SKINS');
  hubModalSub.setText(`Silver Coins: ¥ ${saveData.yen}`);

  const keys = Object.keys(SKINS);
  keys.forEach((key, idx) => {
    const s = SKINS[key];
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const bx = (col - 1) * 172;
    const by = -48 + row * 82;

    const owned = saveData.unlockAll || saveData.unlockedSkins.includes(key);
    const equipped = saveData.skin === key;

    const btn = scene.add.rectangle(bx, by, 160, 68, equipped ? 0x78350f : 0x292524)
      .setStrokeStyle(2, equipped ? 0xfbbf24 : (owned ? 0xa8a29e : 0x57534e))
      .setInteractive();

    const swatch = scene.add.rectangle(bx - 56, by, 22, 34, s.robe).setStrokeStyle(2, s.accent);
    const status = equipped ? '[EQUIPPED]' : (owned ? '[EQUIP]' : `BUY ¥${s.cost}`);
    const lbl = scene.add.text(bx + 14, by, `${s.name}\n${status}`, {
      fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold',
      color: equipped ? '#fef08a' : (owned ? '#ffffff' : '#fcd34d'), align: 'center'
    }).setOrigin(0.5);

    btn.on('pointerdown', () => {
      if (owned) {
        saveData.skin = key;
        writeSave();
        applyPlayerSkinVisuals();
        renderWardrobeModal(scene);
      } else if (saveData.yen >= s.cost) {
        saveData.yen -= s.cost;
        saveData.unlockedSkins.push(key);
        saveData.skin = key;
        writeSave();
        applyPlayerSkinVisuals();
        updateLevelHUD();
        renderWardrobeModal(scene);
      }
    });

    hubModalContent.add([btn, swatch, lbl]);
  });
}

function renderWeaponRackModal(scene) {
  hubModalContent.removeAll(true);
  hubModalTitle.setText('WEAPON RACK - ARMORY');
  hubModalSub.setText(`Level ${saveData.level}  •  Select your weapon for the Dojo`);

  const keys = Object.keys(WEAPONS);
  keys.forEach((key, idx) => {
    const w = WEAPONS[key];
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const bx = (col - 1) * 172;
    const by = -48 + row * 82;

    const unlocked = saveData.unlockAll || saveData.level >= w.unlockLv;
    const equipped = saveData.weapon === key;

    const btn = scene.add.rectangle(bx, by, 160, 68, equipped ? 0x78350f : (unlocked ? 0x292524 : 0x1c1917))
      .setStrokeStyle(2, equipped ? 0xfbbf24 : (unlocked ? 0xa8a29e : 0x44403c))
      .setInteractive();

    const status = !unlocked ? `LOCKED (LV ${w.unlockLv})` : (equipped ? '[EQUIPPED]' : '[TAP TO EQUIP]');
    const lbl = scene.add.text(bx, by, `${w.name}\nUlt: ${w.ultName}\n${status}`, {
      fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold',
      color: !unlocked ? '#78716c' : (equipped ? '#fef08a' : '#ffffff'), align: 'center'
    }).setOrigin(0.5);

    btn.on('pointerdown', () => {
      if (unlocked) {
        saveData.weapon = key;
        writeSave();
        updateLevelHUD();
        renderWeaponRackModal(scene);
      }
    });

    hubModalContent.add([btn, lbl]);
  });
}

function renderWorkbenchModal(scene) {
  hubModalContent.removeAll(true);
  hubModalTitle.setText('WORKBENCH - PERMANENT UPGRADES');
  hubModalSub.setText(`Silver Coins: ¥ ${saveData.yen}  •  Earned every 10 Waves`);

  UPGRADES.forEach((u, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const bx = (col - 1) * 172;
    const by = -48 + row * 82;

    const rank = saveData.upgrades[u.id] || 0;
    const isMax = rank >= u.max;
    const cost = u.baseCost + rank * u.stepCost;
    const canAfford = !isMax && saveData.yen >= cost;

    const btn = scene.add.rectangle(bx, by, 160, 68, isMax ? 0x1c1917 : (canAfford ? 0x14532d : 0x292524))
      .setStrokeStyle(2, isMax ? 0x57534e : (canAfford ? 0x4ade80 : 0x78716c))
      .setInteractive();

    const priceLine = isMax ? '[MAXED]' : `UPGRADE: ¥${cost}`;
    const lbl = scene.add.text(bx, by, `${u.name} (${rank}/${u.max})\n${u.desc}\n${priceLine}`, {
      fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold',
      color: isMax ? '#a8a29e' : (canAfford ? '#dcfce7' : '#cbd5e1'), align: 'center'
    }).setOrigin(0.5);

    btn.on('pointerdown', () => {
      if (canAfford) {
        saveData.yen -= cost;
        saveData.upgrades[u.id] = rank + 1;
        writeSave();
        player.maxHp = getPlayerMaxHp();
        player.hp = player.maxHp;
        updateHPBar();
        updateLevelHUD();
        renderWorkbenchModal(scene);
      }
    });

    hubModalContent.add([btn, lbl]);
  });
}

// --- WEAPON UNLOCK NOTIFICATION TOAST ---
let unlockToastTitle, unlockToastSub;

function createUnlockToast(scene) {
  unlockToast = scene.add.container(0, 0).setDepth(2600).setAlpha(0);
  const bg = scene.add.rectangle(0, 0, 360, 52, 0x1e1815, 0.95).setStrokeStyle(2, 0xfbbf24);
  unlockToastTitle = scene.add.text(0, -10, '', { fontFamily: 'monospace', fontSize: '15px', fontStyle: 'bold', color: '#fde047' }).setOrigin(0.5);
  unlockToastSub = scene.add.text(0, 11, 'Equip anytime in the Pause Menu', { fontFamily: 'monospace', fontSize: '11px', color: '#e2e8f0' }).setOrigin(0.5);
  unlockToast.add([bg, unlockToastTitle, unlockToastSub]);
}

function showUnlockToast(scene, weaponName) {
  unlockToastTitle.setText(`NEW WEAPON UNLOCKED: ${weaponName.toUpperCase()}!`);
  scene.tweens.killTweensOf(unlockToast);
  unlockToast.setPosition(scene.scale.width / 2, 74);
  unlockToast.setAlpha(0);

  scene.tweens.chain({
    targets: unlockToast,
    tweens: [
      { alpha: 1, y: 84, duration: 250, ease: 'Back.easeOut' },
      { alpha: 1, duration: 2600 },
      { alpha: 0, y: 68, duration: 350 }
    ]
  });
}

// --- PER-RUN PERK SELECTION OVERLAY ---
let perkCards = [];

function createPerkOverlay(scene) {
  perkLayer = scene.add.container(0, 0).setDepth(2900).setVisible(false);
  const bg = scene.add.rectangle(0, 0, 2000, 2000, 0x000000, 0.78).setInteractive();
  const title = scene.add.text(0, -118, 'CHOOSE A DOJO SCROLL', {
    fontFamily: 'monospace', fontSize: '24px', fontStyle: 'bold', color: '#fde047'
  }).setOrigin(0.5);
  const sub = scene.add.text(0, -90, 'Active for this run only', {
    fontFamily: 'monospace', fontSize: '13px', color: '#cbd5e1'
  }).setOrigin(0.5);

  perkLayer.add([bg, title, sub]);
  scene.perkTitle = title;
  scene.perkSub = sub;

  perkCards = [];
  for (let i = 0; i < 3; i++) {
    const cx = (i - 1) * 195;
    const card = scene.add.rectangle(cx, 15, 180, 155, 0x151326, 0.98).setStrokeStyle(3, 0xd97706).setInteractive();
    const nameTxt = scene.add.text(cx, -40, '', {
      fontFamily: 'monospace', fontSize: '14px', fontStyle: 'bold', color: '#fef08a', align: 'center'
    }).setOrigin(0.5);
    const descTxt = scene.add.text(cx, 6, '', {
      fontFamily: 'monospace', fontSize: '11px', color: '#e2e8f0', align: 'center'
    }).setOrigin(0.5);

    card.on('pointerdown', () => {
      if (!card.perkId) return;
      activePerks[card.perkId] = (activePerks[card.perkId] || 0) + 1;
      perkLayer.setVisible(false);

      if (pendingRestAfterPerk) {
        pendingRestAfterPerk = false;
        const yenEarned = (pendingRestWaveNum / 10) * 50;
        openMenu(scene, `WAVE ${pendingRestWaveNum} CLEARED   +¥${yenEarned}`, 'rest');
      } else {
        isPaused = false;
        startWave(scene, wave);
      }
    });

    const bond = caption(scene, cx, 58, '', 11).setWordWrapWidth(164);
    perkCards.push({ card, nameTxt, descTxt, bond });
    perkLayer.add([card, nameTxt, descTxt, bond]);
  }
}

function openPerkChoice(scene) {
  isPaused = true;
  isSlashHeld = false;
  joyPointerId = null;
  joyVector = { x: 0, y: 0 };
  joyThumb.setPosition(joyOrigin.x, joyOrigin.y);

  scene.perkTitle.setText(pendingRestAfterPerk ? 'DOJO MASTER DEFEATED' : 'CHOOSE A DOJO SCROLL');
  scene.perkSub.setText(pendingRestAfterPerk ? 'Choose a scroll before resting' : 'Active for this run only');
  const shuffled = scrollChoices();
  shuffled.forEach((p, idx) => {
    const slot = perkCards[idx];
    const offer = bondOffer(p.id);
    slot.bond.setText(offer ? offer.name.toUpperCase() + '\n' + offer.bonus : '');
    slot.card.setFillStyle(offer ? 0x392536 : 0x151326);
    slot.card.perkId = p.id;
    slot.card.setStrokeStyle(3, p.color);
    const owned = activePerks[p.id] ? ` (x${activePerks[p.id] + 1})` : '';
    slot.nameTxt.setText(p.name + owned);
    slot.nameTxt.setScale(Math.min(1, 168 / slot.nameTxt.width));
    slot.descTxt.setWordWrapWidth(160).setText(p.desc);
  });

  if (pendingRestAfterPerk) playCue(scene, 'ultimate');
  reveal(scene, perkLayer);
}

// --- PAUSE, REST & GAME OVER MENU ---
let menuBg, menuPanel, menuTitle, menuStats, weaponBtns = [];
let resumeBtn, resumeLbl, hubBtn, hubLbl, resetSaveBtn, resetSaveLbl;
let aboutBtn, aboutLbl, rebirthBtn, rebirthLbl;
let currentMenuMode = 'pause';
let confirmResetArmed = false;

function createMenuOverlay(scene) {
  menuLayer = scene.add.container(0, 0).setDepth(3000).setVisible(false);

  menuBg = scene.add.rectangle(0, 0, 2000, 2000, 0x000000, 0.72).setInteractive();
  menuPanel = scene.add.rectangle(0, 0, 548, 355, 0x151326, 0.98).setStrokeStyle(3, 0xd97706);
  menuTitle = scene.add.text(0, -152, 'PAUSED', { fontFamily: 'monospace', fontSize: '20px', fontStyle: 'bold', color: '#fde047' }).setOrigin(0.5);
  menuStats = scene.add.text(0, -122, '', { fontFamily: 'monospace', fontSize: '12px', color: '#e2e8f0' }).setOrigin(0.5);

  aboutBtn = scene.add.rectangle(108, 134, 200, 36, 0x212038).setStrokeStyle(2, 0xa77851).setInteractive();
  aboutLbl = scene.add.text(108, 134, 'ABOUT', { fontFamily: 'monospace', fontSize: '14px', fontStyle: 'bold', color: '#ffdc9a' }).setOrigin(0.5);
  aboutBtn.on('pointerdown', () => {
    menuLayer.setVisible(false);
    aboutLayer.setVisible(true);
  });

  menuLayer.add([menuBg, menuPanel, menuTitle, menuStats, aboutBtn, aboutLbl]);
  frame(scene, menuLayer, 548, 355);
  command(scene, menuLayer, -108, 134, 200, 'SETTINGS', () => {
    menuLayer.setVisible(false);
    reveal(scene, scene.options);
  });

  const keys = Object.keys(WEAPONS);
  weaponBtns = [];
  keys.forEach((key, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const bx = (col - 1) * 168;
    const by = -72 + row * 50;

    const btn = scene.add.rectangle(bx, by, 158, 40, 0x292524).setStrokeStyle(2, 0x78716c).setInteractive();
    const lbl = scene.add.text(bx, by, '', { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#ffffff', align: 'center' }).setOrigin(0.5);

    btn.on('pointerdown', () => {
      if (saveData.unlockAll || saveData.level >= WEAPONS[key].unlockLv) {
        saveData.weapon = key;
        writeSave();
        updateLevelHUD();
        refreshWeaponButtons();
      }
    });

    weaponBtns.push({ key, btn, lbl });
    menuLayer.add([btn, lbl]);
  });

  rebirthBtn = scene.add.rectangle(0, 34, 415, 34, 0x2e1065).setStrokeStyle(2, 0x6b21a8).setInteractive();
  rebirthLbl = scene.add.text(0, 34, '', { fontFamily: 'monospace', fontSize: '12px', fontStyle: 'bold', color: '#a8a29e' }).setOrigin(0.5);
  rebirthBtn.on('pointerdown', () => {
    if (saveData.level >= REBIRTH_REQ_LV && saveData.rebirths < MAX_REBIRTHS) {
      saveData.rebirths++;
      saveData.level = 1;
      saveData.xp = 0;
      if (!saveData.unlockAll) saveData.weapon = 'katana';
      writeSave();
      nextSceneMode = 'hub';
      scene.scene.restart();
    }
  });

  resumeBtn = scene.add.rectangle(-108, 84, 200, 36, 0xb53625).setStrokeStyle(2, 0xffcb70).setInteractive();
  resumeLbl = scene.add.text(-108, 84, 'RESUME', { fontFamily: 'monospace', fontSize: '14px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);

  hubBtn = scene.add.rectangle(108, 84, 200, 36, 0x29263e).setStrokeStyle(2, 0xb98453).setInteractive();
  hubLbl = scene.add.text(108, 84, 'DOJO QUARTERS', { fontFamily: 'monospace', fontSize: '14px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);

  resetSaveBtn = scene.add.rectangle(0, 134, 415, 32, 0x450a0a).setStrokeStyle(2, 0xef4444).setInteractive();
  resetSaveLbl = scene.add.text(0, 134, 'RESET ALL PROGRESS', { fontFamily: 'monospace', fontSize: '12px', fontStyle: 'bold', color: '#fca5a5' }).setOrigin(0.5);

  resumeBtn.on('pointerdown', () => closeMenu(scene));
  hubBtn.on('pointerdown', () => {
    if (gameMode === 'arena' && !isGameOver && !scene.abandonArmed) {
      scene.abandonArmed = true;
      hubLbl.setText('TAP TO END RUN');
      return;
    }
    nextSceneMode = 'hub';
    scene.scene.restart();
  });
  resetSaveBtn.on('pointerdown', () => {
    if (!confirmResetArmed) {
      confirmResetArmed = true;
      resetSaveBtn.setFillStyle(0xdc2626).setStrokeStyle(2, 0xfef08a);
      resetSaveLbl.setText('TAP AGAIN TO CONFIRM FULL WIPE').setColor('#ffffff');
    } else {
      try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
      saveData = getDefaultSave();
      confirmResetArmed = false;
      nextSceneMode = 'hub';
      scene.scene.restart();
    }
  });

  menuLayer.add([rebirthBtn, rebirthLbl, resumeBtn, resumeLbl, hubBtn, hubLbl]);
  createSettings(scene);
}

function refreshRebirthButton() {
  const bonusPct = saveData.rebirths * 5;
  if (saveData.rebirths >= MAX_REBIRTHS) {
    rebirthBtn.setFillStyle(0x1c1917).setStrokeStyle(2, 0x57534e);
    rebirthLbl.setText(`MAX REBIRTHS (${MAX_REBIRTHS}/${MAX_REBIRTHS}) • +${bonusPct}% HP & DMG`).setColor('#a8a29e');
  } else if (saveData.level >= REBIRTH_REQ_LV) {
    rebirthBtn.setFillStyle(0x7e22ce).setStrokeStyle(2, 0xe879f9);
    rebirthLbl.setText(`REBIRTH NOW (${saveData.rebirths}/${MAX_REBIRTHS}) -> +5% HP & DMG`).setColor('#ffffff');
  } else {
    rebirthBtn.setFillStyle(0x1c1917).setStrokeStyle(2, 0x44403c);
    rebirthLbl.setText(`REBIRTH (${saveData.rebirths}/${MAX_REBIRTHS}) • REQ LV ${REBIRTH_REQ_LV} (+${bonusPct}% ACTIVE)`).setColor('#78716c');
  }
}

// --- ABOUT OVERLAY ---
function createAboutOverlay(scene) {
  aboutLayer = scene.add.container(0, 0).setDepth(3100).setVisible(false);

  const bg = scene.add.rectangle(0, 0, 2000, 2000, 0x000000, 0.78).setInteractive();
  const panel = scene.add.rectangle(0, 0, 400, 255, 0x151326, 0.98).setStrokeStyle(3, 0xd97706);
  const title = scene.add.text(0, -95, 'ABOUT', { fontFamily: 'monospace', fontSize: '22px', fontStyle: 'bold', color: '#fde047' }).setOrigin(0.5);
  const subtitle = scene.add.text(0, -64, 'Dojo Brawler  •  jarell444', { fontFamily: 'monospace', fontSize: '13px', color: '#cbd5e1' }).setOrigin(0.5);

  const ghBtn = scene.add.rectangle(0, -15, 310, 40, 0x1f2937).setStrokeStyle(2, 0x94a3b8).setInteractive();
  const ghLbl = scene.add.text(0, -15, 'GitHub: github.com/jarell444', { fontFamily: 'monospace', fontSize: '13px', fontStyle: 'bold', color: '#93c5fd' }).setOrigin(0.5);
  ghBtn.on('pointerdown', () => {
    window.open('https://github.com/jarell444', '_blank');
  });

  const dcBtn = scene.add.rectangle(0, 38, 310, 40, 0x312e81).setStrokeStyle(2, 0x818cf8).setInteractive();
  const dcLbl = scene.add.text(0, 38, 'Discord: nobweb  (Tap to copy)', { fontFamily: 'monospace', fontSize: '13px', fontStyle: 'bold', color: '#e0e7ff' }).setOrigin(0.5);
  dcBtn.on('pointerdown', () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText('nobweb').catch(() => {});
    }
    dcLbl.setText('Copied: nobweb!');
    scene.time.delayedCall(1200, () => dcLbl.setText('Discord: nobweb  (Tap to copy)'));
  });

  const backBtn = scene.add.rectangle(0, 94, 150, 36, 0x29263e).setStrokeStyle(2, 0xb98453).setInteractive();
  const backLbl = scene.add.text(0, 94, 'BACK', { fontFamily: 'monospace', fontSize: '15px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
  backBtn.on('pointerdown', () => {
    aboutLayer.setVisible(false);
    menuLayer.setVisible(true);
  });

  aboutLayer.add([bg, panel, title, subtitle, ghBtn, ghLbl, dcBtn, dcLbl, backBtn, backLbl]);
}

function resetConfirmButtonVisual() {
  confirmResetArmed = false;
  resetSaveBtn.setFillStyle(0x450a0a).setStrokeStyle(2, 0xef4444);
  resetSaveLbl.setText('RESET ALL PROGRESS').setColor('#fca5a5');
}

function refreshWeaponButtons() {
  for (const item of weaponBtns) {
    const w = WEAPONS[item.key];
    const unlocked = saveData.unlockAll || saveData.level >= w.unlockLv;
    const equipped = saveData.weapon === item.key;

    if (!unlocked) {
      item.btn.setFillStyle(0x1c1917).setStrokeStyle(2, 0x44403c);
      item.lbl.setText(`${w.name}\n[LOCKED - LV ${w.unlockLv}]`).setColor('#78716c');
    } else if (equipped) {
      item.btn.setFillStyle(0x78350f).setStrokeStyle(2, 0xfbbf24);
      item.lbl.setText(`${w.name}\n[EQUIPPED]`).setColor('#fef08a');
    } else {
      item.btn.setFillStyle(0x292524).setStrokeStyle(2, 0xa8a29e);
      item.lbl.setText(`${w.name}\n[TAP TO EQUIP]`).setColor('#ffffff');
    }
  }
}

function openMenu(scene, title, mode) {
  currentMenuMode = mode;
  scene.abandonArmed = false;
  hubLbl.setText('DOJO QUARTERS');
  isPaused = true;
  isSlashHeld = false;
  joyPointerId = null;
  joyVector = { x: 0, y: 0 };
  joyThumb.setPosition(joyOrigin.x, joyOrigin.y);

  resetConfirmButtonVisual();

  refreshRebirthButton();
  menuTitle.setText(title);
  menuTitle.setScale(Math.min(1, 495 / menuTitle.width));

  const needed = xpForNextLevel(saveData.level);

  menuTitle.setColor(mode === 'rest' ? '#ffdc81' : '#ffe5b5');
  menuStats.setText(`LV ${saveData.level} (${saveData.xp}/${needed} XP)  |  ¥${saveData.yen}  |  BEST: W${saveData.highWave}`);
  const hub = gameMode === 'hub';
  resumeBtn.setPosition(hub ? 0 : -108, 84).setSize(hub ? 415 : 200, 36);
  resumeLbl.setPosition(hub ? 0 : -108, 84).setText(mode === 'rest' ? 'NEXT WAVE' : 'RESUME');
  hubBtn.setVisible(!hub);
  hubLbl.setVisible(!hub);
  menuStats.setScale(Math.min(1, 495 / menuStats.width));
  resumeBtn.input.hitArea.setTo(0, 0, resumeBtn.width, resumeBtn.height);
  refreshWeaponButtons();
  reveal(scene, menuLayer);
}

function closeMenu(scene) {
  isPaused = false;
  resetConfirmButtonVisual();
  menuLayer.setVisible(false);
  const next = scene.onResume;
  scene.onResume = null;
  if (next) next();
  else if (currentMenuMode === 'rest') {
    currentMenuMode = 'pause';
    startWave(scene, wave);
  }
}

function layoutUI(scene) {
  const w = scene.scale.width;
  const h = scene.scale.height;

  scene.layoutScenery(w, h);
  scene.layoutOpening?.(w, h);
  scene.tip.setPosition(w / 2, w < 560 ? 151 : h * .245).setScale(Math.min(w / 480, h / 360, 1.6));
  const css = getComputedStyle(document.getElementById('game-container'));
  const left = parseFloat(css.getPropertyValue('--left')) || 0;
  const right = parseFloat(css.getPropertyValue('--right')) || 0;
  const usable = w - left - right;
  const zoom = Math.min((w - 40) / (2 * currentBoundsRX), h * .315 / currentBoundsRY);
  worldLayer.setScale(zoom).setPosition(w / 2, h * (h > w ? .54 : .64));
  const compact = usable < 560;
  const scale = Math.min(1.25, compact ? (usable - 80) / 302 : usable / 610, h / 340);
  scene.vitals.setScale(scale).setPosition(left + 9, 9);
  scene.heading.setScale(scale).setPosition(left + usable / 2 - 80 * scale, compact ? 16 + 56 * scale : 9);
  scene.masterBar.setPosition(w / 2, compact ? 65 + 56 * scale : 10 + 54 * scale)
    .setScale(scale * .9);
  scene.tally.setScale(scale).setPosition(w - right - 58 - 102 * scale, 9);
  pauseBtn.setPosition(w - right - 29, 9 + 16 * scale);
  pauseLbl.setPosition(pauseBtn.x, pauseBtn.y);
  bannerText.setPosition(w / 2, h * 0.4);
  unlockToast.setPosition(w / 2, 84);

  for (const overlay of [menuLayer, aboutLayer, perkLayer, hubModalLayer, scene.options, scene.results, scene.scrolls]) {
    overlay.setPosition(left + usable / 2, h / 2).setScale(Math.min(usable / 590, h / 378));
  }

  const gap = Math.min(saveData.size ?? 1, usable / (w > h ? 670 : 460), h / 310);
  const opacity = saveData.opacity ?? 1;
  for (const item of [slashBtn,dashBtn,joyThumb,joyBase]) item.setAlpha(opacity);
  updateKiBar();
  const fromEdge = d => saveData.leftHand ? left + d : w - right - d;
  for (const button of [slashBtn, dashBtn, ultBtn]) {
    if (!button.isSprite) continue;
    button.designScale ??= button.baseScale;
    button.baseScale = button.designScale * gap;
    button.setScale(button.baseScale);
  }
  const stickScale = Math.min(1.15, Math.max(.8, gap));
  joyBase.setScale(stickScale);
  joyThumb.setScale(.95 * stickScale);
  joyOrigin = { x: saveData.leftHand ? w - right - Math.max(64,78 * gap) : left + Math.max(64,78 * gap), y: h - Math.max(64, 78 * gap) };
  joyBase.setPosition(joyOrigin.x, joyOrigin.y);
  joyThumb.setPosition(joyOrigin.x, joyOrigin.y);
  slashBtn.setPosition(fromEdge(70 * gap), h - 70 * gap);
  slashLbl.setPosition(slashBtn.x, slashBtn.y);
  if (gameMode === "hub" && w > h && usable < 790) {
    dashBtn.setPosition(fromEdge(58 * gap), h - 168 * gap);
  } else {
    dashBtn.setPosition(fromEdge(170 * gap), h - 54 * gap);
  }
  dashLbl.setPosition(dashBtn.x, dashBtn.y);
  ultBtn.setPosition(fromEdge(128 * gap), h - 151 * gap);
  ultLbl.setPosition(ultBtn.x, ultBtn.y);
}

// --- WAVE BUILDER ---
function startWave(scene, waveNum) {
  waveClearPending = false;
  if (waveNum > saveData.highWave) {
    saveData.highWave = waveNum;
    writeSave();
  }

  const isBossWave = waveNum % 10 === 0;
  if (!isBossWave) scene.setEclipse(false);
  waveText.setText(isBossWave ? `WAVE ${waveNum} - BOSS` : `WAVE ${waveNum}`);
  bannerText.setText(isBossWave ? `WAVE ${waveNum}\nDOJO MASTER` : `WAVE ${waveNum}`);
  scene.tweens.add({ targets: bannerText, alpha: { from: 1, to: 0 }, duration: 1200 });

  waveSpawnQueue = [];
  const totalCount = isBossWave ? 0 : waveNum <= 10
    ? 3 + Math.ceil(waveNum * 0.8)
    : 11 + Math.ceil((waveNum - 10) * 0.95);

  for (let i = 0; i < totalCount; i++) {
    let type = 'ronin';
    if (waveNum >= 7 && i > 0 && i % 5 === 0) {
      type = 'brute';
    } else if (waveNum >= 4 && i % 4 === 2) {
      type = 'archer';
    } else if (waveNum >= 3 && i % 3 === 1) {
      type = 'shinobi';
    }
    waveSpawnQueue.push(type);
  }

  if (isBossWave) {
    waveSpawnQueue = ['boss'];
    playCue(scene, 'heavy');
  }

  const initialBatch = Math.min(waveNum === 1 ? 2 : 3, waveSpawnQueue.length);
  for (let i = 0; i < initialBatch; i++) {
    spawnSingleEnemy(scene, waveSpawnQueue.shift(), waveNum);
  }
  spawnTimer = Math.max(450, 950 - waveNum * 35);
  if (isBossWave) duelCurtain(scene, false, () => scene.setEclipse(true));
}

function spawnSingleEnemy(scene, type, waveNum) {
  const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
  const sx = Math.cos(angle) * 295;
  const sy = Math.sin(angle) * 148;

  const isBoss = type === 'boss';
  const isBrute = type === 'brute';
  const isShinobi = type === 'shinobi';
  const isArcher = type === 'archer';

  const maxHp = isBoss ? 540 + waveNum * 42 : (isBrute ? 108 + waveNum * 10 : (isArcher ? 30 + waveNum * 4 : (isShinobi ? 34 + waveNum * 4 : 46 + waveNum * 5)));
  const baseXp = isBoss ? 255 : (isBrute ? 30 : (isArcher ? 22 : (isShinobi ? 18 : 13)));
  const waveXpMult = 1 + (waveNum - 1) * 0.15;

  const e = {
    type,
    x: sx,
    y: sy,
    hp: maxHp,
    maxHp: maxHp,
    speed: isBoss ? 128 : (isBrute ? 108 : (isArcher ? 120 : (isShinobi ? 198 + Math.min(waveNum * 3, 42) : 148 + Math.min(waveNum * 4, 52)))),
    dmg: isBoss ? 38 : (isBrute ? 30 : (isArcher ? 19 : (isShinobi ? 15 : 21))),
    xpValue: Math.round(baseXp * waveXpMult),
    hasArmor: isBrute || isBoss,
    attackTimer: Phaser.Math.Between(240, 480),
    telegraphTimer: 0,
    aimTimer: 0,
    aimX: 0,
    aimY: 0,
    turn: 0,
    orbit: Phaser.Math.RND.pick([-1, 1]),
    aimLine: type !== 'ronin' ? scene.add.graphics().setDepth(1500) : null,
    hitStun: 0,
    burnTimer: 0,
    burnTick: 0,
    bobPhase: Phaser.Math.FloatBetween(0, 6.28),
    gfx: scene.add.container(sx, sy)
  };

  if (isBoss) {
    e.attackTimer = 1150;
    refreshMaster(scene, e);
  }
  if (e.aimLine) worldLayer.add(e.aimLine);

  const spriteKey = `enemy_${type}`;
  const color = isBoss ? 0xb45309 : (isBrute ? 0x7e22ce : (isArcher ? 0x15803d : (isShinobi ? 0x0f766e : 0xdc2626)));
  const accent = isBoss ? 0xfef08a : (isBrute ? 0xfacc15 : (isArcher ? 0x86efac : 0x111827));
  buildFighterVisuals(scene, e.gfx, spriteKey, color, accent, isArcher);

  if (isBoss) e.gfx.setScale(1.4);
  else if (isBrute) e.gfx.setScale(1.22);
  else if (isShinobi || isArcher) e.gfx.setScale(0.95);

  worldLayer.add(e.gfx);
  worldLayer.bringToTop(player.gfx);
  worldLayer.bringToTop(player.marker);
  enemies.push(e);
}

function fireArrow(scene, fromX, fromY, toX, toY, dmg) {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const len = Math.hypot(dx, dy) || 1;
  const vx = (dx / len) * 435;
  const vy = (dy / len) * 435;

  const arrowGfx = scene.add.rectangle(fromX, fromY - 10, 18, 4, 0xfef08a).setStrokeStyle(1, 0x991b1b);
  arrowGfx.setRotation(Math.atan2(dy, dx));
  arrowGfx.setDepth(fromY + 10);
  worldLayer.add(arrowGfx);

  projectiles.push({ x: fromX, y: fromY - 10, vx, vy, dmg, life: 1600, gfx: arrowGfx });
}

function damageEnemy(scene, e, baseDmg, knockback, canStagger, ignite, allowCrit = true, customStun = 135) {
  let finalDmg = baseDmg;

  if (activePerks.execute && (e.hp / e.maxHp) < 0.4) {
    finalDmg *= (1 + 0.25 * activePerks.execute);
  }

  let isCrit = false;
  const marked = hasBond('crit') && e.hp < e.maxHp * .4;
  if (allowCrit && activePerks.crit && (marked || Math.random() < Math.min(0.75, 0.18 * activePerks.crit))) {
    finalDmg *= 1.6;
    isCrit = true;
  }

  const run = scene.run;
  run.damage += Math.min(e.hp, Math.round(finalDmg));
  if (allowCrit) {
    run.combo = run.ms - run.lastHit <= 1500 ? run.combo + 1 : 1;
    run.lastHit = run.ms;
    run.best = Math.max(run.combo,run.best);
  }
  e.hp -= Math.round(finalDmg);
  if (e.type === 'boss') refreshMaster(scene, e);
  impact(scene, e, Math.round(finalDmg), isCrit);

  if (ignite) {
    e.burnTimer = 2200;
    e.burnTick = 450;
  }

  if (canStagger && e.type !== 'boss' && !(e.type === 'brute' && e.telegraphTimer > 0)) {
    e.hitStun = Math.max(e.hitStun, customStun);
    e.telegraphTimer = 0;
    e.aimTimer = 0;
    if (e.aimLine) e.aimLine.clear();
    if (knockback > 0) {
      const kdx = e.x - player.x;
      const kdy = e.y - player.y;
      const klen = Math.hypot(kdx, kdy) || 1;
      e.x += (kdx / klen) * knockback;
      e.y += (kdy / klen) * (knockback * 0.5);
      clampToDiamond(e);
    }
  }

  setFighterFlash(e.gfx, isCrit ? 0xfde047 : 0xffffff, true);
  scene.time.delayedCall(75, () => {
    if (e.gfx && e.gfx.active) clearFighterFlash(e.gfx, false);
  });

  if (e.hp <= 0) {
    killEnemy(scene, e);
    return true;
  }
  return false;
}

function killEnemy(scene, e) {
  const idx = enemies.indexOf(e);
  if (idx === -1) return;

  awardXP(scene, e.xpValue, e.x, e.y);
  if (e.aimLine) e.aimLine.destroy();
  playCue(scene, 'fall');
  for (let i=0; i<6; i++) {
    const ember = scene.add.rectangle(e.x,e.y,4,4,i % 2 ? 0xffab66 : 0xffedba);
    fadeFx(scene,ember,350 + i*35,{ x:e.x + (i-3)*11, y:e.y - 30 - (i%3)*18, angle:120 });
  }
  const fallen = e.gfx;
  scene.tweens.add({ targets: fallen, angle: fallen.scaleX > 0 ? -42 : 42,
    y: fallen.y + 12, alpha: 0, duration: 215, onComplete: () => fallen.destroy() });
  enemies.splice(idx, 1);
  score++;
  scoreText.setText(`KILLS: ${score}`);

  if (activePerks.vamp) {
    player.hp = Math.min(player.maxHp, player.hp + 3 * activePerks.vamp + (hasBond('vamp') && e.burnTimer > 0 ? 5 : 0));
    updateHPBar();
  }
}

function awardXP(scene, baseAmount, x, y) {
  const xpMult = 1 + (saveData.upgrades.xp || 0) * 0.15;
  const amount = Math.round(baseAmount * xpMult);

  const oldLevel = saveData.level;
  saveData.xp += amount;
  let leveledUp = false;
  while (saveData.xp >= xpForNextLevel(saveData.level)) {
    saveData.xp -= xpForNextLevel(saveData.level);
    saveData.level++;
    leveledUp = true;
  }
  writeSave();
  updateLevelHUD();

  const pop = scene.add.text(x, y - 35, leveledUp ? `LEVEL UP! LV ${saveData.level}` : `+${amount} XP`, {
    fontFamily: 'monospace',
    fontSize: leveledUp ? '18px' : '13px',
    fontStyle: 'bold',
    color: leveledUp ? '#fde047' : '#93c5fd',
    stroke: '#000000',
    strokeThickness: 3
  }).setOrigin(0.5).setDepth(2400);
  worldLayer.add(pop);

  scene.tweens.add({
    targets: pop,
    y: y - 75,
    alpha: 0,
    duration: leveledUp ? 1200 : 700,
    onComplete: () => pop.destroy()
  });

  if (leveledUp) {
    player.maxHp = getPlayerMaxHp();
    player.hp = Math.min(player.maxHp, player.hp + 25);
    updateHPBar();

    for (const w of Object.values(WEAPONS)) {
      if (w.unlockLv > oldLevel && w.unlockLv <= saveData.level) {
        showUnlockToast(scene, w.name);
      }
    }
  }
}

function triggerDash(scene) {
  if (isGameOver || isPaused || player.dashCooldown > 0) return;
  if (lesson === 1) setLesson(scene, 2);
  playCue(scene, 'dash');
  const length = Math.hypot(joyVector.x, joyVector.y);
  player.dashX = length ? joyVector.x / length : player.facingX;
  player.dashY = length ? joyVector.y / length : player.facingY;
  player.dashTimer = 175;
  player.invulnTimer = 300;
  player.dashCooldown = 600;
  player.gfx.setAlpha(0.5);

  if (gameMode === 'arena' && activePerks.zap) {
    const ring = scene.add.circle(player.x, player.y, 70, 0x38bdf8, 0.35).setStrokeStyle(3, 0xbae6fd).setDepth(player.y + 5);
    worldLayer.add(ring);
    scene.tweens.add({ targets: ring, alpha: 0, scale: 1.3, duration: 220, onComplete: () => ring.destroy() });

    const zapDmg = Math.round(14 * activePerks.zap * getRebirthMult() * getUpgradeDmgMult());
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.hypot(e.x - player.x, e.y - player.y) <= 85) {
        if (hasBond('zap')) addKi(scene, 8);
        damageEnemy(scene, e, zapDmg, 12, true, false, false);
      }
    }
  }
}

function triggerUltimate(scene) {
  if (gameMode !== 'arena' || isGameOver || isPaused || player.ki < player.maxKi) return;

  player.ki = 0;
  if (lesson === 5) setLesson(scene, -1);
  updateKiBar();
  player.invulnTimer = 650;
  swing(player, 340);
  playCue(scene, 'ultimate');
  buzz(45);

  const wKey = saveData.weapon;
  const wpn = WEAPONS[wKey];
  const lvMult = (1 + (saveData.level - 1) * 0.04) * getRebirthMult() * getUpgradeDmgMult() * (activePerks.kiFlow ? (1 + 0.15 * activePerks.kiFlow) : 1);

  bannerText.setText(wpn.ultName.toUpperCase() + '!');
  scene.tweens.add({ targets: bannerText, alpha: { from: 1, to: 0 }, duration: 900 });
  if (!saveData.noShake) scene.cameras.main.shake(220, 0.015);

  if (wKey === 'katana') {
    const startX = player.x, startY = player.y;
    player.x += player.facingX * 190;
    player.y += player.facingY * 95;
    clampToDiamond(player);

    const beam = scene.add.graphics().setDepth(2200);
    beam.lineStyle(18, 0x38bdf8, 0.85);
    beam.lineBetween(startX, startY - 10, player.x, player.y - 10);
    worldLayer.add(beam);
    scene.tweens.add({ targets: beam, alpha: 0, duration: 280, onComplete: () => beam.destroy() });

    const dmg = Math.round(95 * lvMult);
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      const midX = (startX + player.x) / 2, midY = (startY + player.y) / 2;
      if (Math.hypot(e.x - midX, e.y - midY) <= 135) {
        damageEnemy(scene, e, dmg, 40, true, !!activePerks.flame);
      }
    }
  } else if (wKey === 'wakizashi') {
    const ring = scene.add.circle(player.x, player.y - 8, 125, 0x34d399, 0.4).setStrokeStyle(4, 0xa7f3d0).setDepth(2200);
    worldLayer.add(ring);
    scene.tweens.add({ targets: ring, alpha: 0, scale: 1.35, duration: 300, onComplete: () => ring.destroy() });

    const dmg = Math.round(85 * lvMult);
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.hypot(e.x - player.x, e.y - player.y) <= 145) {
        damageEnemy(scene, e, dmg, 25, true, !!activePerks.flame);
      }
    }
  } else if (wKey === 'naginata') {
    const ring = scene.add.circle(player.x, player.y - 8, 175, 0xf472b6, 0.35).setStrokeStyle(5, 0xfbcfe8).setDepth(2200);
    worldLayer.add(ring);
    scene.tweens.add({ targets: ring, alpha: 0, scale: 1.25, duration: 360, onComplete: () => ring.destroy() });

    const dmg = Math.round(100 * lvMult);
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.hypot(e.x - player.x, e.y - player.y) <= 190) {
        damageEnemy(scene, e, dmg, 75, true, !!activePerks.flame);
      }
    }
  } else if (wKey === 'odachi') {
    const ring = scene.add.circle(player.x, player.y, 210, 0xfb923c, 0.45).setStrokeStyle(6, 0xfef08a).setDepth(2200);
    worldLayer.add(ring);
    scene.tweens.add({ targets: ring, alpha: 0, scale: 1.2, duration: 400, onComplete: () => ring.destroy() });

    const dmg = Math.round(140 * lvMult);
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.hypot(e.x - player.x, e.y - player.y) <= 225) {
        damageEnemy(scene, e, dmg, 85, true, !!activePerks.flame);
      }
    }
  } else if (wKey === 'kanabo') {
    const pulseDmg = Math.round(52 * lvMult);
    [0, 220, 440].forEach((delay) => {
      scene.time.delayedCall(delay, () => {
        if (isGameOver || isPaused) return;
        const spinRing = scene.add.circle(player.x, player.y - 6, 130, 0xef4444, 0.35).setStrokeStyle(6, 0xfca5a5).setDepth(2200);
        worldLayer.add(spinRing);
        scene.tweens.add({ targets: spinRing, alpha: 0, scale: 1.3, duration: 240, onComplete: () => spinRing.destroy() });
        if (!saveData.noShake) scene.cameras.main.shake(90, 0.01);

        for (let i = enemies.length - 1; i >= 0; i--) {
          const e = enemies[i];
          if (Math.hypot(e.x - player.x, e.y - player.y) <= 155) {
            damageEnemy(scene, e, pulseDmg, 48, true, !!activePerks.flame);
          }
        }
      });
    });
  } else if (wKey === 'kusarigama') {
    const webGfx = scene.add.graphics().setDepth(2200);
    webGfx.lineStyle(4, 0xc084fc, 0.95);
    const dmg = Math.round(105 * lvMult);

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.hypot(e.x - player.x, e.y - player.y) <= 285) {
        webGfx.lineBetween(player.x, player.y - 10, e.x, e.y - 10);
        damageEnemy(scene, e, dmg, 0, true, !!activePerks.flame, true, 1200);
      }
    }
    worldLayer.add(webGfx);
    scene.tweens.add({ targets: webGfx, alpha: 0, duration: 420, onComplete: () => webGfx.destroy() });
  }
}

function findNearestEnemy(maxRange) {
  let nearest = null;
  let bestDist = maxRange;
  for (const e of enemies) {
    const dist = Math.hypot(e.x - player.x, e.y - player.y);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = e;
    }
  }
  return nearest;
}

function triggerSlash(scene, isAutoRepeat = false) {
  if (isGameOver || isPaused || player.attackCooldown > 0) return;

  const wKey = saveData.weapon;
  const wpn = WEAPONS[wKey];
  const target = gameMode === 'arena' ? findNearestEnemy(235) : null;
  if (target) {
    const dx = target.x - player.x;
    const dy = target.y - player.y;
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      player.facingX = dx / len;
      player.facingY = dy / len;
      player.gfx.setScale(player.facingX < -0.05 ? -1 : 1, 1);
    }
  }

  if (lesson === 2) setLesson(scene, 3);
  if (lesson === 4) setLesson(scene, -1);
  player.comboStep = (player.comboStep % 3) + 1;
  const isFinisher = player.comboStep === 3;
  const hasteMult = activePerks.haste ? Math.pow(0.92, activePerks.haste) : 1;
  const holdPenalty = isAutoRepeat ? 1.28 : 1;
  player.attackCooldown = (isFinisher ? wpn.cd + 100 : wpn.cd) * hasteMult * holdPenalty;

  swing(player, Math.min(player.attackCooldown, isFinisher ? 270 : 180));
  playCue(scene, 'slash');
  const lungeDist = wpn.isCircular ? 8 : (target
    ? Math.min(Math.max(0, Math.hypot(target.x - player.x, target.y - player.y) - 34), isFinisher ? 42 : 24)
    : (isFinisher ? 26 : 14));

  player.x += player.facingX * lungeDist;
  player.y += player.facingY * lungeDist;
  clampToDiamond(player);

  const is360Swing = wpn.isCircular || (isFinisher && activePerks.spin);
  const arcX = is360Swing ? player.x : player.x + player.facingX * (wKey === 'kusarigama' ? 74 : wpn.arcR * 0.95);
  const arcY = is360Swing ? player.y - 8 : player.y + player.facingY * (wKey === 'kusarigama' ? 42 : wpn.arcR * 0.6) - 8;

  if (wKey === 'kusarigama' && !is360Swing) {
    const chain = scene.add.graphics().setDepth(player.y + 4);
    chain.lineStyle(3, 0xe9d5ff, 0.9);
    chain.lineBetween(player.x, player.y - 8, arcX, arcY);
    worldLayer.add(chain);
    scene.tweens.add({ targets: chain, alpha: 0, duration: 150, onComplete: () => chain.destroy() });
  }

  const arcColor = isFinisher ? 0xfacc15 : wpn.color;
  slashTrail(scene, player, arcColor, is360Swing ? wpn.reach : wpn.arcR * 1.72,
    Math.atan2(player.facingY, player.facingX), is360Swing, isFinisher);

  if (gameMode !== 'arena') return;

  const reach = is360Swing ? wpn.reach + (isFinisher ? 18 : 6) : (isFinisher ? wpn.reach + 16 : wpn.reach);
  const lvMult = (1 + (saveData.level - 1) * 0.04) * getRebirthMult() * getUpgradeDmgMult();
  const dmg = Math.round((isFinisher ? wpn.finisherDmg : wpn.dmg) * lvMult);

  let hitAny = false;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    const dist = Math.hypot(e.x - arcX, (e.y - arcY) * 1.3);
    if (dist <= reach) {
      hitAny = true;
      const canStagger = isFinisher || wpn.breaksArmor || (!e.hasArmor && e.telegraphTimer <= 0);
      const kb = isFinisher ? wpn.kb * 1.7 : wpn.kb;
      damageEnemy(scene, e, dmg, kb, canStagger, !!activePerks.flame);
    }
  }

  if (hitAny) {
    player.gfx.setPosition(player.x, player.y);
    player.marker.setPosition(player.x, player.y - 68);
    scene.freeze = isFinisher ? 52 : 32;
    if (isFinisher) { playCue(scene, 'heavy'); buzz(14); }
    if (isFinisher && hasBond('spin')) player.dashCooldown = 0;
    addKi(scene, isFinisher ? 6 : 3);
    if (!saveData.noShake) scene.cameras.main.shake(isFinisher ? 95 : 40, isFinisher ? 0.008 : 0.003);
  }
}

function clampToDiamond(entity) {
  const dx = entity.x / (currentBoundsRX - 36);
  const dy = entity.y / (currentBoundsRY - 20);
  const manhattan = Math.abs(dx) + Math.abs(dy);
  if (manhattan > 1) {
    entity.x = (dx / manhattan) * (currentBoundsRX - 36);
    entity.y = (dy / manhattan) * (currentBoundsRY - 20);
  }
}

function updateHPBar() {
  const ratio = Phaser.Math.Clamp(player.hp / player.maxHp, 0, 1);
  const scene = hpBarFill.scene;
  scene.tweens.killTweensOf(scene.damageTrail);
  if (ratio * 150 < hpBarFill.width) {
    scene.tweens.add({ targets:scene.damageTrail, width:150 * ratio, delay:140, duration:350 });
  } else scene.damageTrail.width = 150 * ratio;
  hpBarFill.width = 150 * ratio;
  hpBarFill.setFillStyle(ratio > 0.4 ? 0xe45142 : 0xff3030);
}

function hurtPlayer(scene, rawDmg, meleeAttacker = null) {
  if (player.invulnTimer > 0 || isGameOver) return;

  const reduction = activePerks.iron ? Math.min(0.6, 0.12 * activePerks.iron) : 0;
  const finalDmg = Math.max(1, Math.round(rawDmg * (1 - reduction)));

  player.hp -= finalDmg;
  buzz(26);
  player.recoilEnd = scene.time.now + 125;
  impact(scene, player, finalDmg, false, true);
  player.invulnTimer = 340;
  player.gfx.setAlpha(0.5);
  setFighterFlash(player.gfx, 0xef4444, false);
  scene.time.delayedCall(120, () => {
    if (player.gfx && player.gfx.active) clearFighterFlash(player.gfx, true);
  });

  updateHPBar();
  if (!saveData.noShake) scene.cameras.main.shake(140, 0.014);

  if (meleeAttacker && activePerks.thorns && enemies.includes(meleeAttacker)) {
    damageEnemy(scene, meleeAttacker, (hasBond('iron') ? 40 : 20) * activePerks.thorns, 0, false, false, false);
  }

  if (player.hp <= 0) {
    if (revivesLeft > 0) {
      revivesLeft--;
      player.hp = Math.round(player.maxHp * 0.4);
      player.invulnTimer = 1500;
      updateHPBar();
      bannerText.setText('SECOND WIND!');
      scene.tweens.add({ targets: bannerText, alpha: { from: 1, to: 0 }, duration: 1100 });
      const waveRing = scene.add.circle(player.x, player.y, 160, 0xfde047, 0.4).setStrokeStyle(5, 0xffffff).setDepth(2200);
      worldLayer.add(waveRing);
      scene.tweens.add({ targets: waveRing, alpha: 0, scale: 1.3, duration: 350, onComplete: () => waveRing.destroy() });
      for (const e of enemies) {
        if (Math.hypot(e.x - player.x, e.y - player.y) <= 170) {
          damageEnemy(scene, e, 15, 70, true, false, false);
        }
      }
      return;
    }

    isGameOver = true;
    if (lesson >= 0) setLesson(scene, -1);
    isSlashHeld = false;
    player.gfx.setAlpha(0.35);
    scene.time.delayedCall(420, () => showResults(scene));
  }
}

// A focus loss can open Pause during the short delay after a wave.
function afterClear(scene, delay, next) {
  scene.time.delayedCall(delay, () => {
    if (isPaused) scene.onResume = next;
    else next();
  });
}

function update(time, delta) {
  if (isGameOver || isPaused) return;
  if (gameMode === 'arena' && !waveClearPending) this.run.ms += delta;
  updateFeedback(this, time, delta);
  if (this.freeze > 0) {
    this.freeze -= delta;
    return;
  }
  const dt = delta / 1000;

  player.attackCooldown = Math.max(0, player.attackCooldown - delta);
  player.dashCooldown = Math.max(0, player.dashCooldown - delta);
  player.invulnTimer = Math.max(0, player.invulnTimer - delta);
  if (player.invulnTimer === 0) player.gfx.setAlpha(1);

  const dash = player.dashTimer > 0;
  const moveX = dash ? player.dashX : joyVector.x;
  const moveY = dash ? player.dashY : joyVector.y;
  const isMoving = moveX !== 0 || moveY !== 0;
  if (isMoving) {
    if (lesson === 0) setLesson(this, 1);
    const len = Math.hypot(moveX, moveY);
    player.facingX = moveX / len;
    player.facingY = moveY / len;

    const perkSpd = activePerks.haste ? (1 + 0.1 * activePerks.haste) : 1;
    const upgSpd = 1 + (saveData.upgrades.spd || 0) * 0.05;
    const baseSpeed = player.speed * perkSpd * upgSpd;
    const distance = baseSpeed * (dash ? Math.min(delta, player.dashTimer) * .0025 : dt);
    player.x += moveX * distance;
    player.y += moveY * distance * .65;
    clampToDiamond(player);
    player.gfx.setScale(player.facingX < -0.1 ? -1 : 1, 1);
    footfall(this, player, time);
  }
  animateFighter(player, isMoving, time);
  player.dashTimer = Math.max(0, player.dashTimer - delta);

  player.gfx.setPosition(player.x, player.y);
  player.gfx.setDepth(player.y);

  // --- HUB MODE PROXIMITY CHECK ---
  if (gameMode === 'hub') {
    nearestStation = null;
    let bestD = 76;
    for (const s of hubStations) {
      const d = Math.hypot(player.x - s.x, player.y - s.y);
      const isNear = d < bestD;
      if (isNear) {
        bestD = d;
        nearestStation = s;
      }
      if (s.highlighted !== isNear) {
        s.highlighted = isNear;
        s.lbl.setText(isNear ? s.action : s.name).setColor(isNear ? '#ffffff' : '#ffe0a0');
      }
      s.ring.setFillStyle(s.accent, isNear ? 0.35 : 0.12);
      s.ring.setStrokeStyle(isNear ? 3 : 2, isNear ? 0xffffff : s.accent, isNear ? 0.95 : 0.45);
    }

    if (lesson === 2) {
      this.tipLabel.setText(nearestStation ? 'Step away, then tap the sword.' : lessons[2]);
    }
    if (nearestStation) {
      const isGate = nearestStation.id === 'gate';
      if (slashBtn.isSprite) {
        slashBtn.setTint(isGate ? 0xfde047 : 0x86efac);
        slashLbl.setVisible(true).setText(isGate ? 'ENTER' : 'USE');
      } else {
        slashBtn.setFillStyle(isGate ? 0xd97706 : 0x16a34a, 0.55).setStrokeStyle(3, 0xfef08a, 1);
        slashLbl.setText(isGate ? 'ENTER' : 'USE');
      }
    } else {
      if (slashBtn.isSprite) {
        slashBtn.clearTint();
        slashLbl.setVisible(false);
      } else {
        slashBtn.setFillStyle(0xef4444, 0.38).setStrokeStyle(3, 0xfca5a5, 0.9);
        slashLbl.setText('SLASH');
      }
    }
    return;
  }

  // --- ARENA MODE ---
  player.marker.setPosition(player.x, player.y - 68);
  if (isSlashHeld && player.attackCooldown <= 0) {
    triggerSlash(this, true);
  }

  if (waveSpawnQueue.length > 0) {
    spawnTimer -= delta;
    if (spawnTimer <= 0 && enemies.length < 8) {
      spawnSingleEnemy(this, waveSpawnQueue.shift(), wave);
      spawnTimer = Math.max(450, 950 - wave * 35);
    }
  } else if (enemies.length === 0 && !waveClearPending) {
    waveClearPending = true;
    for (const shot of projectiles) shot.gfx.destroy();
    projectiles.length = 0;
    const clearedWave = wave;
    wave++;

    if (clearedWave % 10 === 0) {
      const yenReward = (clearedWave / 10) * 50;
      this.run.yen += yenReward;
      this.run.bosses++;
      saveData.yen += yenReward;
      writeSave();
      updateLevelHUD();

      player.hp = Math.min(player.maxHp, player.hp + Math.round(player.maxHp * 0.5));
      updateHPBar();
      pendingRestAfterPerk = true;
      pendingRestWaveNum = clearedWave;
      duelCurtain(this, true, () => openPerkChoice(this));
    } else if (clearedWave % 3 === 0) {
      player.hp = Math.min(player.maxHp, player.hp + 15);
      updateHPBar();
      afterClear(this, 420, () => openPerkChoice(this));
    } else {
      player.hp = Math.min(player.maxHp, player.hp + 10);
      updateHPBar();
      afterClear(this, 400, () => startWave(this, wave));
    }
  }

  // Update Arrow Projectiles
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.life -= delta;
    pr.gfx.setPosition(pr.x, pr.y);

    if (Math.hypot(pr.x - player.x, pr.y - (player.y - 8)) < 24) {
      hurtPlayer(this, pr.dmg, null);
      pr.gfx.destroy();
      projectiles.splice(i, 1);
    } else if (pr.life <= 0) {
      pr.gfx.destroy();
      projectiles.splice(i, 1);
    }
  }

  // Update Enemies
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];

    if (e.burnTimer > 0) {
      e.burnTimer -= delta;
      e.burnTick -= delta;
      if (e.burnTick <= 0) {
        e.burnTick = 450;
        const died = damageEnemy(this, e, 4 * (activePerks.flame || 1), 0, false, false, false);
        if (died) continue;
      }
    }

    if (e.hitStun > 0) {
      animateFighter(e, false, time);
      e.hitStun -= delta;
      e.gfx.setPosition(e.x, e.y);
      e.gfx.setDepth(e.y);
      continue;
    }

    const dx = player.x - e.x;
    const dy = player.y - e.y;
    const dist = Math.hypot(dx, dy);
    const scaleMag = e.type === 'boss' ? 1.4 : (e.type === 'brute' ? 1.22 : (e.type === 'shinobi' || e.type === 'archer' ? 0.95 : 1));

    if (e.type === 'archer') {
      e.gfx.setScale(dx < 0 ? -scaleMag : scaleMag, scaleMag);
      let moved = false;

      if (e.aimTimer > 0) {
        e.aimTimer -= delta;
        if (e.aimTimer > 220) {
          e.aimX = player.x;
          e.aimY = player.y;
        }
        e.aimLine.clear();
        e.aimLine.lineStyle(2, 0xef4444, e.aimTimer <= 220 ? 0.95 : 0.45);
        e.aimLine.lineBetween(e.x, e.y - 10, e.aimX, e.aimY - 10);

        if (e.aimTimer <= 0) {
          e.aimLine.clear();
          swing(e, 185);
          playCue(this, 'bow');
          fireArrow(this, e.x, e.y, e.aimX, e.aimY, e.dmg);
          e.attackTimer = 1350;
        }
      } else if (dist < 130) {
        e.x -= (dx / (dist || 1)) * e.speed * dt;
        e.y -= (dy / (dist || 1)) * (e.speed * 0.65) * dt;
        clampToDiamond(e);
        moved = true;
      } else if (dist > 260) {
        e.x += (dx / dist) * e.speed * dt;
        e.y += (dy / dist) * (e.speed * 0.65) * dt;
        clampToDiamond(e);
        moved = true;
      } else {
        e.attackTimer -= delta;
        if (e.attackTimer <= 0) {
          e.aimTimer = 680;
          e.aimX = player.x;
          e.aimY = player.y;
        }
      }

      animateFighter(e, moved, time);
      e.gfx.setPosition(e.x, e.y);
      e.gfx.setDepth(e.y);
      continue;
    }

    if (e.type !== 'ronin') {
      updateSpecial(this, e, time, delta, scaleMag);
      continue;
    }

    // Ronin close in for short, interruptible strikes.
    let sepX = 0, sepY = 0;
    for (let j = 0; j < enemies.length; j++) {
      if (i === j) continue;
      const ox = e.x - enemies[j].x;
      const oy = e.y - enemies[j].y;
      const od = Math.hypot(ox, oy);
      if (od > 0 && od < 42) {
        sepX += (ox / od) * 60;
        sepY += (oy / od) * 35;
      }
    }

    let moved = false;
    if (dist > 36) {
      const chaseMult = e.telegraphTimer > 0 ? 0.55 : 1.0;
      e.x += ((dx / (dist || 1)) * e.speed * chaseMult + sepX) * dt;
      e.y += ((dy / (dist || 1)) * (e.speed * 0.65) * chaseMult + sepY) * dt;
      clampToDiamond(e);
      e.gfx.setScale(dx < 0 ? -scaleMag : scaleMag, scaleMag);
      moved = true;
    }

    animateFighter(e, moved, time);

    if (e.telegraphTimer > 0) {
      e.telegraphTimer -= delta;
      setFighterFlash(e.gfx, 0xfacc15, false);
      if (e.telegraphTimer <= 0) {
        clearFighterFlash(e.gfx, false);
        if (dist > 1) {
          e.x += (dx / dist) * 24;
          e.y += (dy / dist) * 12;
          clampToDiamond(e);
        }
        swing(e, 200);
        playCue(this, 'slash');
        slashTrail(this, e, 0xff664c, 59, Math.atan2(dy, dx), false, false);
        if (Math.hypot(player.x - e.x, player.y - e.y) < 74) {
          hurtPlayer(this, e.dmg, e);
        }
        e.attackTimer = 580;
      }
    } else if (dist <= 78) {
      e.attackTimer -= delta;
      if (e.attackTimer <= 0) {
        e.telegraphTimer = 270;
      }
    }

    e.gfx.setPosition(e.x, e.y);
    e.gfx.setDepth(e.y);
  }
}