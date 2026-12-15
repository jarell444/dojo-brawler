// Original pentatonic phrases. One tick is an eighth note, -1 is a rest.
const suites = {
  home: [78, [12,-1,19,17,-1,15,-1,-1,10,-1,12,-1,7,-1,-1,-1]],
  terrace: [112, [0,7,-1,10,12,-1,15,12,7,-1,5,7,10,7,-1,5]],
  duel: [128, [0,-1,0,7,10,7,-1,5,0,0,-1,12,10,-1,7,5]],
  spirit: [152, [12,7,12,15,17,15,12,7,10,5,10,12,15,10,7,5]]
};

function soundscape(scene) {
  const audio = scene.sound, ctx = audio.context;
  if (!ctx) return;
  const bus = ctx.createGain();
  bus.gain.value = 0;
  bus.connect(audio.destination);
  const wind = ctx.createBufferSource();
  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  wind.buffer = noise;
  wind.loop = true;
  const air = ctx.createBiquadFilter();
  air.frequency.value = 350;
  const breeze = ctx.createGain();
  breeze.gain.value = .12;
  wind.connect(air).connect(breeze).connect(bus);
  wind.start();

  function note(at, hz, length, level, type = 'sine', drum = false) {
    const voice = ctx.createOscillator(), envelope = ctx.createGain();
    voice.type = type;
    voice.frequency.setValueAtTime(hz, at);
    if (drum) voice.frequency.exponentialRampToValueAtTime(40, at + .16);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(level, at + .008);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
    voice.connect(envelope).connect(bus);
    voice.start(at);
    voice.stop(at + length);
  }
  let next = 0, tick = 0, track, volume;
  scene.sting = won => {
    const now = ctx.currentTime;
    note(now, 140, .9, .47, 'sine', true);
    (won ? [7,12,15,19,24] : [0,7,3,-12]).forEach((n, i) =>
      note(now + i * .115, 146.83 * 2 ** (n / 12), 1.9, .19, 'triangle'));
    next = now + 1.1;
  };
  function pulse() {
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const mode = gameMode === 'hub' ? 'home' : !scene.masterBar.visible ? 'terrace'
      : enemies.some(e => e.enraged) ? 'spirit' : 'duel';
    const target = document.hidden ? 0 : (saveData.music ?? .6) * (isPaused && !scene.cinematic && !showOpening ? .22 : .66);
    if (target !== volume) {
      bus.gain.setTargetAtTime(target, now, .09);
      volume = target;
    }
    if (mode !== track) {
      track = mode;
      tick = 0;
      next = Math.max(now, next);
    }
    if (next < now) next = now;
    if (next > now + .13 || !target) return;
    const [tempo, phrase] = suites[mode];
    const step = 30 / tempo, i = tick % 16;
    const tone = 146.83 * 2 ** ((phrase[i] + [0,-5,3,-2][Math.floor(tick / 16) % 4]) / 12);
    if (phrase[i] >= 0) {
      note(next, tone, step * 4, .115, 'triangle');
      note(next + .008, tone * 2.01, .38, .036);
      if (i % 4 === 0) note(next, tone / 2, step * 8, .13);
    }
    if (mode !== 'home' && (i % 4 === 0 || i === 11 || (mode === 'spirit' && i % 2))) {
      note(next, i % 4 ? 185 : 128, .41, i % 4 ? .14 : .32, 'sine', true);
    }
    if (mode === 'home' && i === 14 && tick % 32 === 14) {
      note(next, 1760, .14, .035);
      note(next + .12, 2093, .2, .024);
    }
    air.frequency.setTargetAtTime(370 + 130 * Math.sin(tick / 7), now, .24);
    next += step;
    tick++;
  }
  scene.events.on('update', pulse);
  scene.events.once('shutdown', () => {
    scene.events.off('update', pulse);
    wind.stop();
    bus.disconnect();
  });
}
