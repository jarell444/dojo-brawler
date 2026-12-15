// The terrace and quarters share a horizon at roughly one third of the frame.
function createScenery(scene, hub, layer, rx, ry) {
  const art = scene.add.image(0, 0, hub ? 'quarters' : 'terrace').setOrigin(0).setDepth(-3);
  const shade = scene.add.rectangle(0, 0, 1, 1, 0x130d20, hub ? .16 : .1).setOrigin(0).setDepth(-2);
  const lights = hub ? [.12, .365, .638, .88] : [.127, .875];
  if (!scene.textures.exists('softLight')) {
    const texture = scene.textures.createCanvas('softLight', 128, 128);
    const ctx = texture.context;
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, '#ffb74f');
    gradient.addColorStop(1, 'rgba(249,85,18,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    texture.refresh();
  }
  const glow = lights.map((x, i) => {
    const lamp = scene.add.image(0, 0, 'softLight').setDepth(-1).setBlendMode('ADD');
    scene.tweens.add({ targets: lamp, alpha: { from: .22, to: .62 },
      duration: 570 + i * 137, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return lamp;
  });

  // Twin lines of brass inlay follow the movement limits at foot level.
  const floor = scene.add.graphics();
  layer.add(floor);
  for (const inset of [0, 6]) {
    const x = rx - 24 - inset * 2, y = ry - 13 - inset;
    floor.lineStyle(inset ? 1 : 3, hub ? 0xffbf64 : 0xf6c49a, inset ? .35 : .48);
    floor.strokePoints([{x:0,y:-y},{x,y:0},{x:0,y},{x:-x,y:0}], true);
  }
  floor.y = 16;
  for (const radius of [48, 55]) {
    floor.lineStyle(2, 0xffd89f, .35).strokeEllipse(0, 0, radius * 2, radius);
  }

  let eclipse = false;
  scene.setEclipse = active => {
    if (eclipse === active) return;
    eclipse = active;
    art.setTexture(active ? 'eclipse' : 'terrace');
    glow.forEach(light => light.setVisible(!active));
    scene.layoutScenery(scene.scale.width, scene.scale.height);
    scene.cameras.main.fadeIn(330, 6, 16, 34);
  };

  const dust = scene.add.graphics().setDepth(10);
  const flecks = Array.from({length: hub ? 30 : 42}, () => ({
    x: Math.random(), y: Math.random(), speed: 9 + Math.random() * 19
  }));
  function animate(time) {
    const {width, height} = scene.scale;
    dust.clear();
    for (const p of flecks) {
      const phase = time * .002 + p.x * 100;
      const x = p.x * width + Math.sin(phase * .5) * 21;
      const y = (p.y * height + time * .001 * p.speed) % height;
      dust.fillStyle(hub ? 0xffda79 : eclipse ? 0x72ffff : 0xffafcf, .55 + .33 * Math.sin(phase));
      dust.fillRect(Math.round(x), Math.round(hub ? height - y : y),
        hub ? 2 : 2 + Math.round(3 * Math.abs(Math.cos(phase))), 2);
    }
  }
  scene.events.on('update', animate);
  scene.events.once('shutdown', () => scene.events.off('update', animate));
  return (w, h) => {
    const width = Math.max(w, h * 1.48);
    const left = (w - width) / 2;
    // Crop the upper sky to align the eclipse railing with the arena floor.
    const top = eclipse ? -.16 * h : 0;
    art.setPosition(left, top).setDisplaySize(width, h - top);
    shade.setDisplaySize(w, h);
    glow.forEach((lamp, i) => lamp.setPosition(left + width * lights[i], h * (hub ? .1 : .146))
      .setDisplaySize(h * .38, h * .38));
  };
}
