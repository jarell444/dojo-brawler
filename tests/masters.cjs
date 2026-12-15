// Run from the repo root with Playwright and Chromium installed: node tests/masters.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 591 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('http://localhost/**', route =>
      route.fulfill({ path: 'www' + new URL(route.request().url()).pathname }));
    if (process.env.PHASER_JS) {
      await page.route('https://cdn.jsdelivr.net/**', route => route.fulfill({ path: process.env.PHASER_JS }));
    }
    await page.goto('http://localhost/index.html');
    await page.waitForFunction(() => player?.gfx?.sprite);
    await page.touchscreen.tap(326, 413);
    await page.waitForFunction(() => !isPaused);
    await page.evaluate(() => interactWithStation(game.scene.scenes[0], 'gate'));
    await page.waitForFunction(() => gameMode === 'arena');
    const result = await page.evaluate(() => {
      const scene = game.scene.scenes[0];
      for (const e of enemies) e.gfx.destroy();
      enemies = [];
      setLesson(scene, -1);
      const weapons = Object.keys(WEAPONS).map(key => {
        saveData.weapon = key;
        updateLevelHUD();
        return player.gfx.sprite.texture.key;
      });
      saveData.weapon = 'katana';
      updateLevelHUD();
      for (const pair of bonds) {
        activePerks = { [pair.ids[0]]: 1 };
        if (scrollChoices()[0].id !== pair.ids[1]) throw Error('Missing partner');
        activePerks[pair.ids[1]] = 1;
        if (!hasBond(pair.ids[0])) throw Error('Inactive pair');
      }
      activePerks = { flame: 1 };
      startWave(scene, wave = 10);
      const boss = enemies[0];
      boss.x = 185;
      boss.y = 0;
      player.invulnTimer = 15000;
      return [new Set(weapons).size, boss.type, waveSpawnQueue.length, scene.masterBar.visible];
    });
    assert.deepEqual(result, [6, 'boss', 0, true]);
    await page.waitForFunction(() => enemies[0].pattern === 'rush');
    await page.waitForFunction(() => enemies[0].pattern === 'slam');
    await page.evaluate(() => {
      const boss = enemies[0];
      damageEnemy(game.scene.scenes[0], boss, boss.maxHp * .55, 0, true, false);
    });
    await page.waitForFunction(() => enemies[0].enraged && enemies[0].pattern === 'storm');
    await page.waitForTimeout(400);
    if (process.env.SHOTS) await page.screenshot({path: '/tmp/master.png'});
    await page.evaluate(() => damageEnemy(game.scene.scenes[0], enemies[0], 9999, 0, false, false));
    await page.waitForFunction(() => perkLayer.visible);
    assert.deepEqual(await page.evaluate(() => [
      saveData.yen, perkCards[0].card.perkId, game.scene.scenes[0].masterBar.visible
    ]), [50, 'vamp', false]);
    await page.waitForTimeout(240);
    if (process.env.SHOTS) await page.screenshot({path: '/tmp/choice.png'});
    await page.touchscreen.tap(335, 315);
    await page.waitForFunction(() => menuLayer.visible);
    await page.touchscreen.tap(470, 426);
    await page.waitForFunction(() => !isPaused && wave === 11);
    assert.equal(await page.evaluate(() => hasBond('vamp')), true);
    assert.deepEqual(errors, []);
    console.log('Weapon poses, scroll pairs, both boss phases, reward and next wave passed');
  } finally {
    await browser.close();
  }
})();
