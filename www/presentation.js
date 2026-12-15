// Session-only state. Scene restarts happen on every trip through the gate.
let showOpening = true;
let lesson = -1;

function caption(scene, x, y, text, size, color = '#ffe3a2') {
  return scene.add.text(x, y, text, {
    fontFamily: 'monospace', fontSize: size + 'px', fontStyle: 'bold', color, align: 'center'
  }).setOrigin(.5);
}

function command(scene, parent, x, y, width, text, activate, primary = false) {
  const button = scene.add.rectangle(x, y, width, 36, primary ? 0xb53625 : 0x212038)
    .setStrokeStyle(2, primary ? 0xffcb70 : 0xa77851).setInteractive();
  const label = caption(scene, x, y, text, 14, primary ? '#fff4d4' : '#ffdc9a');
  parent.add([button, label]);
  button.on('pointerup', () => activate(label));
  return label;
}

function frame(scene, layer, width, height) {
  const g = scene.add.graphics();
  const x = width / 2 - 7, y = height / 2 - 7;
  g.lineStyle(1, 0xb98453).strokeRect(-x, -y, x * 2, y * 2);
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
    g.fillStyle(0xffd47f).fillRect(dx * x - 3, dy * y - 3, 6, 6);
    g.fillRect(dx * (x - 7) - 2, dy * (y - 7) - 2, 4, 4);
  }
  layer.add(g);
}

function reveal(scene, layer) {
  scene.tweens.killTweensOf(layer);
  layer.setAlpha(0).setVisible(true);
  scene.tweens.add({ targets: layer, alpha: 1, duration: 155 });
}

// Hand-lettered five-column arcade capitals.
function wordmark(scene, parent, word, y, unit, color, shine) {
  const letters = {
    D:[30,27,27,27,27,27,30], O:[14,27,27,27,27,27,14],
    J:[31,6,6,6,6,22,12], B:[30,27,27,30,27,27,30],
    R:[30,27,27,30,28,30,27], A:[14,27,27,31,27,27,27],
    W:[17,17,17,21,21,31,10], L:[24,24,24,24,24,24,31],
    E:[31,24,24,30,24,24,31]
  };
  const g = scene.add.graphics();
  for (const shadow of [true, false]) {
    [...word].forEach((letter, i) => letters[letter].forEach((row, j) => {
      for (let bit = 0; bit < 5; bit++) {
        if (!(row & (16 >> bit))) continue;
        const x = (i * 6 + bit - (word.length * 6 - 1) / 2) * unit + (3 - j);
        g.fillStyle(shadow ? 0x661e23 : j < 3 ? shine : color)
          .fillRect(x, y + j * unit + (shadow ? 5 : 0), unit + 1, unit + 1);
      }
    }));
  }
  parent.add(g);
}

function opening(scene) {
  isPaused = true;
  const layer = scene.add.container(0, 0).setDepth(4000);
  const art = scene.add.image(0, 0, 'title').setOrigin(0).setInteractive();
  const logo = scene.add.container();
  layer.add([art, logo]);
  wordmark(scene, logo, 'DOJO', -126, 10, 0xffd88c, 0xfff5d0);
  wordmark(scene, logo, 'BRAWLER', -43, 7, 0xff5530, 0xff9e48);
  const version = document.querySelector('meta[name=version]')?.content;
  if (version) logo.add(caption(scene, 0, 154, 'v' + version, 10));
  const rule = scene.add.graphics();
  rule.fillStyle(0xffc15f).fillRect(-109, 30, 95, 2).fillRect(14, 30, 95, 2);
  logo.add([rule, scene.add.rectangle(0, 31, 9, 9, 0xffbf63).setAngle(45)]);
  const petals = scene.add.graphics();
  layer.addAt(petals, 1);
  function drift(time) {
    petals.clear();
    const {width, height} = scene.scale;
    for (let i = 0; i < 27; i++) {
      const t = i * 107 + time * (.019 + i % 5 * .004);
      petals.fillStyle(i % 2 ? 0xffaba3 : 0xff645e, .8)
        .fillRect(width - (t * 1.8 + Math.sin(t * .04) * 18) % width,
          (t + 71 * i) % height, 4 + Math.sin(t * .1) * 2, 2);
    }
  }
  scene.events.on('update', drift);
  const stop = () => scene.events.off('update', drift);
  scene.events.once('shutdown', stop);
  const enter = guide => {
    if (!showOpening) return;
    showOpening = false;
    playCue(scene, 'spark');
    scene.tweens.add({ targets: layer, alpha: 0, duration: 300, onComplete: () => {
      stop();
      layer.destroy();
      scene.layoutOpening = null;
      isPaused = false;
      if (guide) {
        saveData.kiTip = false;
        setLesson(scene, 0);
      }
    }});
  };
  const firstVisit = !saveData.trained && saveData.highWave === 1 && saveData.level === 1;
  command(scene, logo, 0, 72, 220, firstVisit ? 'START TRAINING' : 'ENTER DOJO', () => enter(firstVisit), true);
  command(scene, logo, 0, 120, 220, firstVisit ? 'SKIP TRAINING' : 'PRACTICE', () => {
    if (firstVisit) {
      saveData.kiTip = true;
      setLesson(scene, -1);
    }
    enter(!firstVisit);
  });
  scene.layoutOpening = (w, h) => {
    const portrait = w < h;
    const width = portrait ? h * 1.55 : w;
    art.setDisplaySize(width, h).setX(portrait ? w - width : 0);
    logo.setPosition(w * (portrait ? .5 : .255), h * .49)
      .setScale(Math.min(w / (portrait ? 350 : 740), h / 346));
  };
}

const lessons = [
  'Drag the stick to move.',
  'Tap the blue swirl to dash.',
  'Tap the sword to strike.',
  'Walk to the red gate and tap ENTER.',
  'Hold the sword to combo. Hits build Ki.',
  'Tap the glowing orb to use your ultimate.'
];

function setLesson(scene, step) {
  lesson = step;
  scene.tip.setVisible(step >= 0);
  if (step >= 0) scene.tipLabel.setText(lessons[step]);
  else {
    saveData.trained = true;
    writeSave();
  }
}

function createPresentation(scene) {
  scene.layoutOpening = null;
  const tip = scene.tip = scene.add.container().setDepth(2100).setVisible(false);
  const strip = scene.add.rectangle(0, 0, 414, 32, 0x100e20, .96).setStrokeStyle(1, 0xffc174);
  scene.tipLabel = caption(scene, -30, 0, '', 13);
  const skip = caption(scene, 171, 0, 'SKIP', 12, '#ff9770').setPadding(9).setInteractive();
  skip.on('pointerup', () => {
    saveData.kiTip = true;
    setLesson(scene, -1);
  });
  tip.add([strip, scene.tipLabel, skip]);
  if (showOpening) opening(scene);
  else if (lesson >= 0) setLesson(scene, gameMode === 'arena' ? 4 : -1);
  scene.cameras.main.fadeIn(240, 9, 6, 18);
}

function createSettings(scene) {
  const panel = scene.options = overlayPanel(scene,3070);
  scene.results = overlayPanel(scene,3100);
  scene.scrolls = overlayPanel(scene,3100);
  const heading = caption(scene,0,-142,'SETTINGS',21);
  panel.add(heading);
  function preference(x,y,title,key,values,initial,format) {
    const display = () => title + '  ' + format(saveData[key] ?? initial);
    command(scene,panel,x,y,211,display(),label => {
      const index = values.indexOf(saveData[key] ?? initial);
      saveData[key] = values[(index+1) % values.length];
      if (key === 'effects') saveData.muted = false;
      label.setText(display());
      writeSave();
      layoutUI(scene);
      playCue(scene,'spark');
      if (key === 'haptics') buzz(24);
    });
  }
  if (saveData.muted) saveData.effects = 0;
  const percent = v => Math.round(v*100) + '%';
  const bool = v => v ? 'ON' : 'OFF';
  preference(-112,-98,'MUSIC','music',[0,.2,.4,.6,.8,1],.6,percent);
  preference(112,-98,'SFX','effects',[0,.2,.4,.6,.8,1],1,percent);
  preference(-112,-55,'SHAKE','noShake',[false,true],false,v => bool(!v));
  preference(112,-55,'HAPTICS','haptics',[false,true],false,bool);
  preference(-112,-12,'BUTTONS','size',[.85,1,1.15],1,percent);
  preference(112,-12,'OPACITY','opacity',[.5,.75,1],1,percent);
  preference(-112,31,'STICK','leftHand',[false,true],false,v => v ? 'RIGHT' : 'LEFT');
  command(scene,panel,112,31,211,gameMode === 'hub' ? 'SAVE BACKUP' : 'MY SCROLLS',() => {
    if (gameMode === 'hub') return backupDialog();
    showScrolls(scene);
  });
  resetSaveBtn.setY(78);
  resetSaveLbl.setY(78);
  panel.add([resetSaveBtn,resetSaveLbl]);
  command(scene,panel,0,129,194,'BACK',() => {
    resetConfirmButtonVisual();
    panel.setVisible(false);
    reveal(scene,menuLayer);
  },true);
}

function showScrolls(scene) {
  const panel = scene.scrolls;
  panel.removeAll(true);
  panel.add([scene.add.rectangle(0,0,4000,4000,0x050617,.85).setInteractive(),
    scene.add.rectangle(0,0,520,350,0x151326).setStrokeStyle(2,0xffbc68),
    caption(scene,0,-143,'SCROLL PAIRS',20)]);
  frame(scene,panel,520,350);
  bonds.forEach((bond,i) => {
    const y = -107+i*46;
    const active = hasBond(bond.ids[0]);
    bond.ids.forEach((key,j) => {
      const name = PERK_POOL.find(p => p.id === key).name;
      panel.add(caption(scene,j ? 115 : -115,y,name + ' ×' + (activePerks[key] || 0),13,
        activePerks[key] ? '#ffdf89' : '#aaa3ba'));
    });
    panel.add(caption(scene,0,y+18,bond.name + '  •  ' + bond.bonus,12,active ? '#71ecdc' : '#b8b4ca'));
  });
  command(scene,panel,0,132,160,'BACK',() => panel.setVisible(false));
  reveal(scene,panel);
}

function buzz(ms) {
  if (saveData.haptics && navigator.vibrate) navigator.vibrate(ms);
}

// Copyable, versioned save codes work offline without filesystem permissions.
function backupDialog() {
  const dialog = document.createElement('dialog');
  dialog.style.cssText = 'margin:auto;background:#151326;color:#ffe3a2;border:2px solid #eeaf64;padding:15px;width:min(460px,92vw);font:14px monospace';
  dialog.innerHTML = '<b>DOJO SAVE</b><p style="margin:10px 0">Copy this code somewhere safe. To restore, replace it with a saved code.</p><textarea aria-label="Save code" style="width:100%;height:65px;user-select:text;-webkit-user-select:text"></textarea><p role="status" style="min-height:32px"></p><button>Copy</button> <button>Restore</button> <button>Close</button>';
  document.body.appendChild(dialog);
  const area = dialog.querySelector('textarea');
  const status = dialog.querySelector('[role=status]');
  const [copy,restore,close] = dialog.querySelectorAll('button');
  for (const b of [copy,restore,close]) b.style.cssText = 'background:#372d45;color:white;border:1px solid #eeaf64;padding:9px';
  area.value = 'DB1-' + btoa(JSON.stringify(saveData));
  copy.onclick = async () => {
    area.select();
    try {
      await navigator.clipboard.writeText(area.value);
      status.textContent = 'Copied. Paste into a private note.';
    } catch { status.textContent = 'Use the system Copy option on the selected code.'; }
  };
  let armed;
  area.oninput = () => { armed = null; restore.textContent = 'Restore'; };
  restore.onclick = () => {
    try {
      const code = area.value.trim();
      if (!code.startsWith('DB1-') || code.length > 8192) throw Error();
      const raw = JSON.parse(atob(code.slice(4)));
      const clean = getDefaultSave();
      for (const key of ['level','xp','yen','highWave','rebirths']) {
        if (!Number.isSafeInteger(raw[key]) || raw[key] < clean[key]) throw Error();
        clean[key] = raw[key];
      }
      if (clean.level > 300 || clean.rebirths > MAX_REBIRTHS || clean.xp >= xpForNextLevel(clean.level)) throw Error();
      for (const {id,max} of UPGRADES) {
        const n = raw.upgrades[id] ?? 0;
        if (!Number.isInteger(n) || n < 0 || n > max) throw Error();
        clean.upgrades[id] = n;
      }
      if (!Object.keys(WEAPONS).includes(raw.weapon) || !Object.keys(SKINS).includes(raw.skin)) throw Error();
      clean.weapon = raw.weapon;
      clean.unlockedSkins = Object.keys(SKINS).filter(k => k === 'cobalt' || raw.unlockedSkins.includes(k));
      clean.skin = clean.unlockedSkins.includes(raw.skin) ? raw.skin : 'cobalt';
      if (armed !== code) {
        armed = code;
        status.textContent = 'Replace progress with level ' + clean.level + ', ¥' + clean.yen + '?';
        restore.textContent = 'Confirm';
        return;
      }
      const next = {...saveData,...clean};
      localStorage.setItem(SAVE_KEY,JSON.stringify(next));
      saveData = next;
      dialog.close();
      nextSceneMode = 'hub';
      game.scene.scenes[0].scene.restart();
    } catch { status.textContent = 'Restore failed. Check the save code and storage.'; }
  };
  close.onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
  close.focus();
}
