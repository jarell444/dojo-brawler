// Run from the repo root with Playwright and Chromium installed: node tests/afterglow.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ args: ["--disable-webgl"], executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 591 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.stack));
    await page.route('http://localhost/**', route =>
      route.fulfill({ path: 'www' + new URL(route.request().url()).pathname }));
    if (process.env.PHASER_JS) {
      await page.route('https://cdn.jsdelivr.net/**', route => route.fulfill({ path: process.env.PHASER_JS }));
    }
    await page.goto('http://localhost/index.html');
    await page.waitForFunction(() => player?.gfx?.sprite);
    await page.touchscreen.tap(326, 413);
    await page.waitForFunction(() => !isPaused);
    const tap = async (x,y) => {
      await page.touchscreen.tap(x,y);
      await page.waitForTimeout(220);
    };
    const shot = async name => {
      if (process.env.SHOTS) await page.screenshot({path:'/tmp/' + name + '.png'});
    };
    await tap(1250,29);
    await tap(471,505);
    await shot('prefs5');
    await tap(815,344);
    const code = await page.locator('textarea').inputValue();
    await page.locator('textarea').fill('DB1-bad');
    await page.getByText('Restore',{exact:true}).click();
    assert.match(await page.locator('[role=status]').innerText(),/failed/);
    await page.locator('textarea').fill(code);
    await page.getByText('Restore',{exact:true}).click();
    await page.getByText('Confirm',{exact:true}).click();
    await page.waitForFunction(() => !isPaused);
    await page.evaluate(() => interactWithStation(game.scene.scenes[0],'gate'));
    await page.waitForFunction(() => gameMode === 'arena');
    await page.evaluate(() => {
      const s=game.scene.scenes[0];
      for (const e of enemies) e.gfx.destroy();
      enemies=[];
      isSlashHeld=true;
      startWave(s,wave=10);
      if (isSlashHeld) throw Error('Held input survived introduction');
    });
    await page.waitForTimeout(1250);
    await shot('intro5');
    assert.equal(await page.evaluate(()=>isPaused && enemies[0].attackTimer===1150),true);
    await tap(160,511);
    assert.equal(await page.evaluate(()=>joyPointerId),null);
    await page.evaluate(()=>damageEnemy(game.scene.scenes[0],enemies[0],10000,0,false,false));
    await page.waitForFunction(()=>!!game.scene.scenes[0].cinematic);
    await page.waitForTimeout(1150);
    await shot('win5');
    await tap(1180,535);
    await page.waitForFunction(()=>perkLayer.visible);
    await tap(640,319);
    await tap(471,426);
    await page.waitForFunction(()=>wave===11 && !isPaused);
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    await page.waitForFunction(()=>menuLayer.visible);
    await tap(471,505);
    await tap(815,344);
    await shot('pairs5');
    await tap(640,501);
    await tap(465,344);
    await tap(640,497);
    await tap(809,426);
    assert.equal(await page.evaluate(()=>isPaused && gameMode==='arena' && joyOrigin.x>640),true);
    await tap(471,426);
    await page.evaluate(()=>{
      player.invulnTimer=0;
      hurtPlayer(game.scene.scenes[0],10000);
    });
    await page.waitForFunction(()=>game.scene.scenes[0].results.visible);
    await page.waitForTimeout(930);
    await shot('results5');
    await tap(475,497);
    await page.waitForFunction(()=>!isGameOver && wave===1);
    await page.evaluate(() => {
      for (const e of enemies) e.gfx.destroy();
      wave=3;
      enemies=[];
      waveSpawnQueue=[];
    });
    await page.waitForFunction(()=>waveClearPending);
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    await page.waitForTimeout(550);
    assert.deepEqual(await page.evaluate(()=>[menuLayer.visible,perkLayer.visible]),[true,false]);
    await tap(471,426);
    assert.deepEqual(await page.evaluate(()=>[menuLayer.visible,perkLayer.visible]),[false,true]);
    assert.deepEqual(errors,[]);
    console.log('Backup, skip, focus loss, settings, scrolls, results, retry passed');
  } finally { await browser.close(); }
})();
