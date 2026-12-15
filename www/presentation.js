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
  'Drag the left stick to move.',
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
  const panel = scene.options = scene.add.container().setDepth(3070).setVisible(false);
  panel.add([scene.add.rectangle(0, 0, 4000, 4000, 0x060515, .82).setInteractive(),
    scene.add.rectangle(0, 0, 480, 350, 0x151326).setStrokeStyle(2, 0xffbc68)]);
  frame(scene, panel, 480, 350);
  panel.add(caption(scene, 0, -140, 'SETTINGS', 21));
  command(scene, panel, -103, -89, 192, saveData.muted ? 'SFX OFF' : 'SFX ON', label => {
    saveData.muted = !saveData.muted;
    label.setText(saveData.muted ? 'SFX OFF' : 'SFX ON');
    writeSave();
    playCue(scene, 'spark');
  });
  command(scene, panel, 103, -89, 192, saveData.noShake ? 'SHAKE OFF' : 'SHAKE ON', label => {
    saveData.noShake = !saveData.noShake;
    label.setText(saveData.noShake ? 'SHAKE OFF' : 'SHAKE ON');
    writeSave();
  });
  const testing = !document.querySelector('meta[name=version]');
  panel.add(caption(scene, 0, -34, testing ? 'PLAYTEST OPTIONS' : 'PROGRESS', 12, '#c1acc9'));
  unlockAllBtn.setVisible(testing);
  unlockAllLbl.setVisible(testing);
  unlockAllBtn.setPosition(0, 1).setSize(196, 32);
  unlockAllBtn.input.hitArea.setTo(0, 0, 196, 32);
  unlockAllLbl.setPosition(0, 1).setFontSize(12);
  resetSaveBtn.setY(testing ? 58 : 12);
  resetSaveLbl.setY(testing ? 58 : 12);
  panel.add([unlockAllBtn, unlockAllLbl, resetSaveBtn, resetSaveLbl]);
  command(scene, panel, 0, 122, 194, 'BACK', () => {
    resetConfirmButtonVisual();
    panel.setVisible(false);
    reveal(scene, menuLayer);
  }, true);
}
