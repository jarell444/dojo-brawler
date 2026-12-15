function releaseControls() {
  isSlashHeld = false;
  joyPointerId = null;
  joyVector = { x: 0, y: 0 };
  joyThumb.setPosition(joyOrigin.x, joyOrigin.y);
  for (const button of [slashBtn, dashBtn, ultBtn]) {
    if (button.isSprite) button.setScale(button.baseScale);
  }
}

// The scene keeps rendering while the combat clock is stopped. Both the natural
// finish and tap-to-skip remove the same overlay and resume exactly once.
function duelCurtain(scene, won, done) {
  isPaused = true;
  releaseControls();
  const layer = scene.cinematic = scene.add.container().setDepth(5000);
  const blocker = scene.add.rectangle(0, 0, 1, 1, 0x060613, .42).setOrigin(0).setInteractive();
  const art = scene.add.image(0, 0, won ? 'eclipse' : 'ren').setOrigin(0).setVisible(false);
  const veil = scene.add.rectangle(0, 0, 1, 1, 0x09071b, won ? .64 : 0).setOrigin(0);
  const title = scene.add.container().setAlpha(0);
  const ink = scene.add.graphics();
  const particles = scene.add.graphics();
  const number = won ? pendingRestWaveNum : wave;
  const skip = caption(scene, 0, 0, 'TAP TO SKIP  »', 12, '#ffe8b4').setStroke('#090812', 4);
  const heading = caption(scene, 0, -77, '—  WAVE ' + number + '  —', 16, '#77f5e9');
  const name = caption(scene, 0, -12, won ? 'VICTORY' : 'REN', won ? 56 : 85, '#fff2ca');
  name.setShadow(4, 5, '#7a2322', 0, false, true);
  const line = scene.add.rectangle(0, 42, 214, 2, 0xd79249);
  const seal = scene.add.rectangle(0, 42, 12, 12, 0xf05436).setAngle(45);
  const subtitle = caption(scene, 0, 73, won ? 'ECLIPSE TERRACE  •  +' + number * 5 + ' YEN' : 'THE ECLIPSE MASTER', 17);
  title.add([heading, name, line, seal, subtitle]);
  layer.add([blocker, art, veil, particles, title, skip, ink]);
  const end = won ? 2100 : 2850;
  let elapsed = 0;
  function finish() {
    if (scene.cinematic !== layer) return;
    scene.events.off('update', paint);
    layer.destroy();
    scene.cinematic = null;
    if (won) scene.setEclipse(false);
    else {
      scene.masterLife.width = 0;
      scene.fillClock = 0;
    }
    isPaused = false;
    done();
    if (scene.pauseAfterCurtain && !isPaused) openMenu(scene, 'PAUSED', 'pause');
    scene.pauseAfterCurtain = false;
  }
  function paint(time, dt) {
    elapsed += dt;
    if (elapsed >= end) return finish();
    const {width:w, height:h} = scene.scale;
    const k = Math.min(w / 720, h / 355);
    blocker.setDisplaySize(w,h);
    art.setDisplaySize(w,h).setVisible(elapsed > 360);
    veil.setDisplaySize(w,h);
    const a = Phaser.Math.Clamp((elapsed - 460) / 340, 0, 1);
    title.setPosition(w * (won ? .5 : .255) - (1-a) * 42, h * .49).setScale(k).setAlpha(a);
    skip.setPosition(w - 92 * k, h - 25 * k).setScale(k).setAlpha(a);
    particles.clear();
    for (let i = 1; i < 55; i++) {
      const t = elapsed * (.03 + i % 6 * .013);
      particles.fillStyle(i % 3 ? 0xff7138 : 0xffd28a, a * .8)
        .fillRect((w + i * 167 - t) % w, h - (i * 71 + t) % h, 4 * k, 1.6 * k);
    }
    ink.clear();
    const sweep = elapsed < 750 ? elapsed / 360 : (elapsed - end + 320) / 320;
    if (elapsed < 750 || sweep > 0) {
      for (let i = 0; i < 65; i++) {
        const edge = w * (1.3 * sweep - .16 + Math.sin(i * 78) * .06 + i * .001);
        const reveal = elapsed > 360 && elapsed < 750;
        ink.fillStyle(0x080715).fillRect(reveal ? edge - 1.3*w : 0, i*h/65,
          reveal ? 2.5*w : Math.max(0, edge), h/65+1);
      }
    }
  }
  scene.sting?.(won);
  blocker.on('pointerdown', (pointer, x, y, event) => {
    event.stopPropagation();
    finish();
  });
  scene.events.on('update', paint);
  paint(0, 0);
}

function setupRun(scene) {
  scene.run = { ms:0, damage:0, combo:0, best:0, lastHit:-2000, bosses:0, yen:0, previous:saveData.highWave };
  scene.cinematic = null;
  scene.pauseAfterCurtain = false;
  scene.fillClock = 500;
  scene.comboText = caption(scene, 0, 0, '', 15).setStroke('#180d1c',4).setVisible(false);
  uiLayer.add(scene.comboText);
  scene.feedback = scene.add.graphics();
  uiLayer.add(scene.feedback);
  soundscape(scene);
  function suspend() {
    if (isGameOver || showOpening || gameMode !== 'arena') return;
    if (scene.cinematic) scene.pauseAfterCurtain = true;
    else if (!isPaused) openMenu(scene, 'PAUSED', 'pause');
  }
  const hide = () => { if (document.hidden) suspend(); };
  window.addEventListener('blur', suspend);
  document.addEventListener('visibilitychange', hide);
  scene.events.once('shutdown', () => {
    window.removeEventListener('blur', suspend);
    document.removeEventListener('visibilitychange', hide);
  });
}

function updateFeedback(scene, time, delta) {
  const g = scene.feedback.clear();
  const streak = scene.run.combo;
  const live = streak >= 3 && scene.run.ms - scene.run.lastHit < 1500 && !waveClearPending;
  scene.comboText.setVisible(live);
  if (live) {
    scene.comboText.setPosition(scene.tally.x + 51*scene.tally.scaleX, scene.tally.y + 47*scene.tally.scaleX)
      .setScale(scene.tally.scaleX).setText(streak + ' HITS');
  }
  if (scene.fillClock < 500 && scene.masterBar.visible) {
    scene.fillClock += delta;
    const ren = enemies.find(e => e.type === 'boss');
    if (ren) scene.masterLife.width = 236 * Math.min(1,scene.fillClock/500) * ren.hp / ren.maxHp;
  }
  const pulse = (1 + Math.sin(time * .007)) / 2;
  if (player.dashCooldown > 0) {
    g.lineStyle(4, 0x83eaff, .95).beginPath()
      .arc(dashBtn.x, dashBtn.y, dashBtn.displayWidth/2 + 2, -Math.PI/2,
        Math.PI * (1.5 - player.dashCooldown/300)).strokePath();
  }
  if (gameMode === 'arena' && player.ki >= player.maxKi) {
    g.lineStyle(3, 0xffdd67, .95 - pulse*.7).strokeCircle(ultBtn.x, ultBtn.y, ultBtn.displayWidth/2 + 3 + pulse*7);
  }
  if (player.hp < player.maxHp * .25) {
    g.lineStyle(12, 0xff3131, .25 + .3 * pulse).strokeRect(0,0,scene.scale.width,scene.scale.height);
  }
}

function showResults(scene) {
  const run = scene.run;
  const panel = scene.results;
  const points = wave + run.bosses * 2 + Math.floor(run.best / 15);
  const rank = points >= 25 ? 'S' : points >= 15 ? 'A' : points >= 9 ? 'B' : points >= 5 ? 'C' : 'D';
  const seconds = Math.floor(run.ms/1000);
  const duration = Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0');
  panel.add([caption(scene,0,-141,'RUN COMPLETE',22),
    caption(scene,-156,-25,rank,94,'#ffbc60'), caption(scene,-156,37,'RANK',14),
    caption(scene,0,80, wave > run.previous ? 'NEW BEST  •  WAVE ' + wave : 'BEST WAVE  ' + saveData.highWave,15,'#72e6da')]);
  const rows = [['Wave',wave], ['Defeated',score], ['Masters',run.bosses], ['Best combo',run.best],
    ['Damage',run.damage], ['Yen earned',run.yen], ['Time', duration]];
  rows.forEach(([label,value],i) => {
    const y = -98 + i * 23;
    const counter = caption(scene,192,y,String(value),14).setOrigin(1,.5);
    panel.add([caption(scene,-54,y,label,14,'#ddd8ed').setOrigin(0,.5),counter]);
    if (typeof value === 'number') scene.tweens.addCounter({from:0,to:value,duration:660,
      onUpdate: t => counter.setText(Math.round(t.getValue()))});
  });
  for (const [x,mode,label] of [[-106,'arena','TRY AGAIN'],[106,'hub','DOJO QUARTERS']]) {
    command(scene,panel,x,129,196,label,() => {
      nextSceneMode = mode;
      scene.scene.restart();
    },x < 0);
  }
  reveal(scene,panel);
}

function overlayPanel(scene, depth) {
  const panel = scene.add.container().setDepth(depth).setVisible(false);
  panel.add([scene.add.rectangle(0,0,4000,4000,0x050617,.8).setInteractive(),
    scene.add.rectangle(0,0,510,350,0x151326).setStrokeStyle(2,0xffbc68)]);
  frame(scene,panel,510,350);
  return panel;
}
