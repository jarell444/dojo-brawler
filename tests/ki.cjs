// Run from the repo root with Playwright and Chromium installed: node tests/ki.cjs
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
    for (let cycle = 0; cycle < 3; cycle++) {
      // Only accelerate setup. The arena update loop must land the charging hit.
      await page.evaluate(() => {
        const scene = game.scene.scenes[0];
        player.x = player.y = player.attackCooldown = 0;
        player.ki = player.maxKi - 1;
        updateKiBar();
        if (!enemies.length) spawnSingleEnemy(scene, 'ronin', wave);
        Object.assign(enemies[0], { x: 45, y: 0, hp: 500 });
        isSlashHeld = true;
      });
      await page.waitForFunction(() => player.ki === player.maxKi, null, { timeout: 3000 });
      assert.deepEqual(errors, []);
      const full = await page.evaluate(() => {
        isSlashHeld = false;
        return [lesson === 5, ultBtn.alpha, game.loop.frame, ultBtn.x, ultBtn.y];
      });
      assert.equal(full[0], cycle === 0);
      assert.equal(full[1], 1);
      await page.waitForFunction(frame => game.loop.frame > frame + 3, full[2], { timeout: 3000 });
      await page.touchscreen.tap(full[3], full[4]);
      await page.waitForFunction(() => player.ki === 0 && lesson !== 5, null, { timeout: 3000 });
      assert.deepEqual(errors, []);
      console.log('Full charge and ultimate passed', cycle + 1);
    }
  } finally {
    await browser.close();
  }
})();
